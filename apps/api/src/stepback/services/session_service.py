"""Session business logic."""

import asyncio
import uuid
from datetime import UTC, datetime

import structlog
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from stepback.api.errors import ForbiddenError, InvalidStateError, NotFoundError
from stepback.models.session import Session
from stepback.models.transcript import SessionSummary, TranscriptTurn
from stepback.schemas.session import (
    SessionEvent,
    SessionListItem,
    SessionResponse,
    TranscriptResponse,
    TranscriptTurnSchema,
)

logger = structlog.get_logger()

# State machine: source_state → set of valid target states
VALID_TRANSITIONS: dict[str, set[str]] = {
    "draft": {"connecting", "failed"},
    "connecting": {"active", "failed"},
    "active": {"ending", "failed"},
    "ending": {"completed", "failed"},
}

# Event type → target state
EVENT_STATE_MAP: dict[str, str] = {
    "session.connecting": "connecting",
    "session.connected": "active",
    "session.ending": "ending",
    "error": "failed",
}


def _to_session_response(session: Session) -> SessionResponse:
    return SessionResponse(
        id=session.id,
        mood=session.mood,
        context=session.context,
        state=session.state,
        started_at=session.started_at,
        ended_at=session.ended_at,
        created_at=session.created_at,
    )


async def create_session(
    db: AsyncSession, user_id: uuid.UUID, mood: str, context: str
) -> SessionResponse:
    session = Session(user_id=user_id, mood=mood, context=context, state="draft")
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return _to_session_response(session)


async def get_session(
    db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID
) -> SessionResponse:
    session = await _load_session(db, session_id, user_id)
    return _to_session_response(session)


async def list_sessions(db: AsyncSession, user_id: uuid.UUID) -> list[SessionListItem]:
    result = await db.execute(
        select(Session).where(Session.user_id == user_id).order_by(Session.created_at.desc())
    )
    sessions = result.scalars().all()

    items = []
    for s in sessions:
        # Check if summary exists
        summary_result = await db.execute(
            select(SessionSummary.id).where(SessionSummary.session_id == s.id)
        )
        has_summary = summary_result.scalar_one_or_none() is not None
        items.append(
            SessionListItem(
                id=s.id,
                mood=s.mood,
                state=s.state,
                started_at=s.started_at,
                ended_at=s.ended_at,
                has_summary=has_summary,
            )
        )
    return items


async def process_event(
    db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID, event: SessionEvent
) -> SessionResponse:
    session = await _load_session(db, session_id, user_id)

    # Handle state transition events
    target_state = EVENT_STATE_MAP.get(event.type)
    if target_state:
        _validate_transition(session.state, target_state)
        session.state = target_state
        if target_state == "active" and session.started_at is None:
            session.started_at = datetime.now(UTC)
        session.version += 1

    # Handle transcript events
    if event.type in ("transcript.user_turn", "transcript.ai_turn"):
        speaker = "user" if event.type == "transcript.user_turn" else "ai"
        text = event.payload.get("text", "")
        if text:
            max_seq_result = await db.execute(
                select(func.coalesce(func.max(TranscriptTurn.seq), 0)).where(
                    TranscriptTurn.session_id == session_id
                )
            )
            next_seq = max_seq_result.scalar_one() + 1

            turn = TranscriptTurn(
                session_id=session_id,
                speaker=speaker,
                text=str(text),
                seq=next_seq,
                timestamp=datetime.fromtimestamp(event.client_ts, tz=UTC),
            )
            db.add(turn)

    await db.commit()
    await db.refresh(session)
    return _to_session_response(session)


async def complete_session(
    db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID
) -> SessionResponse:
    session = await _load_session(db, session_id, user_id)
    _validate_transition(session.state, "completed")
    session.state = "completed"
    session.ended_at = datetime.now(UTC)
    session.version += 1
    await db.commit()
    await db.refresh(session)

    # Kick off background summary generation (import here to avoid circular dep)
    from stepback.services.summary_service import generate_summary  # noqa: E402

    asyncio.create_task(generate_summary(session_id))

    return _to_session_response(session)


async def get_transcript(
    db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID
) -> TranscriptResponse:
    session = await _load_session(db, session_id, user_id)

    turns_result = await db.execute(
        select(TranscriptTurn)
        .where(TranscriptTurn.session_id == session_id)
        .order_by(TranscriptTurn.seq)
    )
    turns = turns_result.scalars().all()

    summary_result = await db.execute(
        select(SessionSummary).where(SessionSummary.session_id == session_id)
    )
    summary_row = summary_result.scalar_one_or_none()

    return TranscriptResponse(
        session=_to_session_response(session),
        turns=[
            TranscriptTurnSchema(
                id=t.id,
                speaker=t.speaker,
                text=t.text,
                seq=t.seq,
                timestamp=t.timestamp,
            )
            for t in turns
        ],
        summary=summary_row.summary_text if summary_row else None,
    )


async def _load_session(db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID) -> Session:
    result = await db.execute(select(Session).where(Session.id == session_id))
    session = result.scalar_one_or_none()
    if session is None:
        raise NotFoundError("Session not found")
    if session.user_id != user_id:
        raise ForbiddenError("Not your session")
    return session


def _validate_transition(current_state: str, target_state: str) -> None:
    valid = VALID_TRANSITIONS.get(current_state, set())
    if target_state not in valid:
        raise InvalidStateError(f"Cannot transition from '{current_state}' to '{target_state}'")
