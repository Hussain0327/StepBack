"""Auth token exchange tests."""

import pytest
from httpx import AsyncClient
from jose import jwt

from stepback.config import settings


@pytest.fixture
def valid_nextauth_token() -> str:
    """Mint a token the way NextAuth would."""
    return jwt.encode(
        {"sub": "oauth-user-42", "email": "user@test.com", "name": "Jane"},
        settings.auth_secret or "test-secret",
        algorithm="HS256",
    )


@pytest.mark.asyncio
async def test_exchange_happy_path(
    client: AsyncClient,
    valid_nextauth_token: str,
    monkeypatch,
):
    monkeypatch.setattr(settings, "auth_secret", "test-secret")

    resp = await client.post(
        "/api/v1/auth/exchange",
        json={"nextauth_token": valid_nextauth_token},
    )
    assert resp.status_code == 200

    body = resp.json()
    assert "access_token" in body
    assert body["token_type"] == "bearer"

    payload = jwt.decode(
        body["access_token"],
        settings.jwt_secret_key,
        algorithms=[settings.jwt_algorithm],
    )
    assert "sub" in payload


@pytest.mark.asyncio
async def test_exchange_creates_user_then_upserts(
    client: AsyncClient,
    valid_nextauth_token: str,
    monkeypatch,
):
    monkeypatch.setattr(settings, "auth_secret", "test-secret")

    resp1 = await client.post(
        "/api/v1/auth/exchange",
        json={"nextauth_token": valid_nextauth_token},
    )
    assert resp1.status_code == 200
    token1 = resp1.json()["access_token"]
    sub1 = jwt.decode(token1, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])["sub"]

    resp2 = await client.post(
        "/api/v1/auth/exchange",
        json={"nextauth_token": valid_nextauth_token},
    )
    assert resp2.status_code == 200
    token2 = resp2.json()["access_token"]
    sub2 = jwt.decode(token2, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])["sub"]

    assert sub1 == sub2


@pytest.mark.asyncio
async def test_exchange_invalid_token(client: AsyncClient, monkeypatch):
    monkeypatch.setattr(settings, "auth_secret", "test-secret")
    resp = await client.post(
        "/api/v1/auth/exchange",
        json={"nextauth_token": "garbage.token.here"},
    )
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_exchange_no_auth_secret(client: AsyncClient):
    resp = await client.post(
        "/api/v1/auth/exchange",
        json={"nextauth_token": "any"},
    )
    assert resp.status_code == 500
