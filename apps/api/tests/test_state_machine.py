"""Session state machine transition tests."""

import pytest
from httpx import AsyncClient

from stepback.models.user import User


def _event(etype: str, **payload_kw) -> dict:
    return {
        "event_id": "x",
        "source": "client",
        "type": etype,
        "payload": payload_kw,
        "client_ts": 1.0,
    }


async def _create_and_advance(
    client: AsyncClient,
    auth_headers: dict,
    transitions: list[str],
) -> str:
    """Create a session and apply event types, return session_id."""
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "neutral"},
        headers=auth_headers,
    )
    sid = resp.json()["id"]

    for event_type in transitions:
        resp = await client.post(
            f"/api/v1/sessions/{sid}/events",
            json=_event(event_type),
            headers=auth_headers,
        )
        assert resp.status_code == 200, f"Failed on {event_type}: {resp.json()}"

    return sid


@pytest.mark.asyncio
async def test_valid_full_lifecycle(client: AsyncClient, auth_headers: dict, test_user: User):
    sid = await _create_and_advance(
        client,
        auth_headers,
        ["session.connecting", "session.connected", "session.ending"],
    )
    resp = await client.post(f"/api/v1/sessions/{sid}/complete", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["state"] == "completed"


@pytest.mark.asyncio
async def test_invalid_draft_to_active(client: AsyncClient, auth_headers: dict, test_user: User):
    """Cannot jump from draft straight to active."""
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "happy"},
        headers=auth_headers,
    )
    sid = resp.json()["id"]

    resp = await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("session.connected"),
        headers=auth_headers,
    )
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_invalid_complete_from_draft(
    client: AsyncClient, auth_headers: dict, test_user: User
):
    """Cannot complete a draft session."""
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "happy"},
        headers=auth_headers,
    )
    sid = resp.json()["id"]

    resp = await client.post(f"/api/v1/sessions/{sid}/complete", headers=auth_headers)
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_invalid_complete_from_active(
    client: AsyncClient, auth_headers: dict, test_user: User
):
    """Must go through ending first."""
    sid = await _create_and_advance(
        client,
        auth_headers,
        ["session.connecting", "session.connected"],
    )
    resp = await client.post(f"/api/v1/sessions/{sid}/complete", headers=auth_headers)
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_error_from_any_state(client: AsyncClient, auth_headers: dict, test_user: User):
    """Error event can transition from any state to failed."""
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "angry"},
        headers=auth_headers,
    )
    sid = resp.json()["id"]

    resp = await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("error", reason="connection lost"),
        headers=auth_headers,
    )
    assert resp.status_code == 200
    assert resp.json()["state"] == "failed"
