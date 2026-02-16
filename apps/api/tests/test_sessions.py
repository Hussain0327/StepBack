"""Session endpoint tests."""

import pytest
from httpx import AsyncClient

from stepback.models.user import User


def _event(etype: str, ts: float = 1.0, **payload_kw) -> dict:
    """Build an event JSON payload."""
    return {
        "event_id": "x",
        "source": "client",
        "type": etype,
        "payload": payload_kw,
        "client_ts": ts,
    }


@pytest.mark.asyncio
async def test_create_session(client: AsyncClient, auth_headers: dict, test_user: User):
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "anxious", "context": "work stress"},
        headers=auth_headers,
    )
    assert resp.status_code == 201
    body = resp.json()
    assert body["mood"] == "anxious"
    assert body["context"] == "work stress"
    assert body["state"] == "draft"
    assert body["id"]


@pytest.mark.asyncio
async def test_create_session_invalid_mood(
    client: AsyncClient, auth_headers: dict, test_user: User
):
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "ecstatic"},
        headers=auth_headers,
    )
    assert resp.status_code == 422


@pytest.mark.asyncio
async def test_create_session_unauthorized(client: AsyncClient):
    resp = await client.post("/api/v1/sessions", json={"mood": "happy"})
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_list_sessions(client: AsyncClient, auth_headers: dict, test_user: User):
    await client.post(
        "/api/v1/sessions",
        json={"mood": "happy"},
        headers=auth_headers,
    )
    await client.post(
        "/api/v1/sessions",
        json={"mood": "tired"},
        headers=auth_headers,
    )

    resp = await client.get("/api/v1/sessions", headers=auth_headers)
    assert resp.status_code == 200
    items = resp.json()
    assert len(items) >= 2
    assert items[0]["mood"] == "tired"


@pytest.mark.asyncio
async def test_get_session(client: AsyncClient, auth_headers: dict, test_user: User):
    create_resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "hopeful"},
        headers=auth_headers,
    )
    session_id = create_resp.json()["id"]

    resp = await client.get(f"/api/v1/sessions/{session_id}", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["id"] == session_id


@pytest.mark.asyncio
async def test_get_session_not_found(client: AsyncClient, auth_headers: dict, test_user: User):
    resp = await client.get(
        "/api/v1/sessions/00000000-0000-0000-0000-000000000000",
        headers=auth_headers,
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_event_and_complete_flow(client: AsyncClient, auth_headers: dict, test_user: User):
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "sad"},
        headers=auth_headers,
    )
    sid = resp.json()["id"]

    # draft -> connecting
    resp = await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("session.connecting", 1000.0),
        headers=auth_headers,
    )
    assert resp.json()["state"] == "connecting"

    # connecting -> active
    resp = await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("session.connected", 1001.0),
        headers=auth_headers,
    )
    assert resp.json()["state"] == "active"
    assert resp.json()["started_at"] is not None

    # Add transcript turn
    resp = await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("transcript.user_turn", 1002.0, text="I feel overwhelmed"),
        headers=auth_headers,
    )
    assert resp.status_code == 200

    # active -> ending
    resp = await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("session.ending", 1003.0),
        headers=auth_headers,
    )
    assert resp.json()["state"] == "ending"

    # Complete
    resp = await client.post(f"/api/v1/sessions/{sid}/complete", headers=auth_headers)
    assert resp.status_code == 200
    assert resp.json()["state"] == "completed"
    assert resp.json()["ended_at"] is not None


@pytest.mark.asyncio
async def test_transcript_endpoint(client: AsyncClient, auth_headers: dict, test_user: User):
    resp = await client.post(
        "/api/v1/sessions",
        json={"mood": "neutral"},
        headers=auth_headers,
    )
    sid = resp.json()["id"]

    for etype in ["session.connecting", "session.connected"]:
        await client.post(
            f"/api/v1/sessions/{sid}/events",
            json=_event(etype),
            headers=auth_headers,
        )

    await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("transcript.user_turn", 2.0, text="Hello"),
        headers=auth_headers,
    )
    await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("transcript.ai_turn", 3.0, text="Hi there"),
        headers=auth_headers,
    )

    await client.post(
        f"/api/v1/sessions/{sid}/events",
        json=_event("session.ending", 4.0),
        headers=auth_headers,
    )
    await client.post(f"/api/v1/sessions/{sid}/complete", headers=auth_headers)

    resp = await client.get(f"/api/v1/sessions/{sid}/transcript", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["turns"]) == 2
    assert data["turns"][0]["speaker"] == "user"
    assert data["turns"][0]["text"] == "Hello"
    assert data["turns"][1]["speaker"] == "ai"
    assert data["session"]["state"] == "completed"
