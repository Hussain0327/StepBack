"""Summary service tests."""

import uuid
from contextlib import asynccontextmanager

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from stepback.models.session import Session
from stepback.models.transcript import SessionSummary, TranscriptTurn
from stepback.models.user import User
from stepback.services.summary_service import generate_summary


@pytest.fixture
async def session_with_turns(db: AsyncSession, test_user: User) -> uuid.UUID:
    """Create a completed session with transcript turns."""
    session = Session(
        user_id=test_user.id,
        mood="sad",
        context="feeling down",
        state="completed",
    )
    db.add(session)
    await db.flush()

    turns = [
        ("user", "I've been feeling really stressed at work"),
        ("ai", "That sounds difficult. Can you tell me more?"),
        ("user", "My workload has doubled and I can't keep up"),
        ("ai", "It's understandable to feel overwhelmed."),
    ]
    for i, (speaker, text) in enumerate(turns):
        db.add(
            TranscriptTurn(
                session_id=session.id,
                speaker=speaker,
                text=text,
                seq=i,
                timestamp=session.created_at,
            )
        )

    await db.commit()
    return session.id


def _patch_session(db, monkeypatch):
    """Patch async_session to return our test db."""
    from stepback.services import summary_service

    @asynccontextmanager
    async def mock_session():
        yield db

    monkeypatch.setattr(summary_service, "async_session", mock_session)


@pytest.mark.asyncio
async def test_fallback_summary_no_api_key(
    db: AsyncSession,
    session_with_turns: uuid.UUID,
    monkeypatch,
):
    """When no OpenAI key is set, uses fallback summary."""
    from stepback.config import settings

    monkeypatch.setattr(settings, "openai_api_key", "")
    _patch_session(db, monkeypatch)

    await generate_summary(session_with_turns)

    result = await db.execute(
        select(SessionSummary).where(SessionSummary.session_id == session_with_turns)
    )
    summary = result.scalar_one()
    assert summary.model == "fallback"
    assert "2 messages" in summary.summary_text


@pytest.mark.asyncio
async def test_summary_idempotent(
    db: AsyncSession,
    session_with_turns: uuid.UUID,
    monkeypatch,
):
    """Calling generate_summary twice doesn't duplicate."""
    from stepback.config import settings

    monkeypatch.setattr(settings, "openai_api_key", "")
    _patch_session(db, monkeypatch)

    await generate_summary(session_with_turns)
    await generate_summary(session_with_turns)

    result = await db.execute(
        select(SessionSummary).where(SessionSummary.session_id == session_with_turns)
    )
    assert len(result.scalars().all()) == 1


@pytest.mark.asyncio
async def test_summary_skips_no_turns(db: AsyncSession, test_user: User, monkeypatch):
    """No summary generated for empty sessions."""
    session = Session(user_id=test_user.id, mood="neutral", state="completed")
    db.add(session)
    await db.commit()

    _patch_session(db, monkeypatch)

    await generate_summary(session.id)

    result = await db.execute(select(SessionSummary).where(SessionSummary.session_id == session.id))
    assert result.scalar_one_or_none() is None
