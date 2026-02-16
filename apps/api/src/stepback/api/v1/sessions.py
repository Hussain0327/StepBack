"""Session CRUD endpoints."""

import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from stepback.api.deps import get_current_user
from stepback.core.db import get_session
from stepback.models.user import User
from stepback.schemas.session import (
    SessionCreate,
    SessionEvent,
    SessionListItem,
    SessionResponse,
    TranscriptResponse,
)
from stepback.services import session_service

router = APIRouter(prefix="/sessions")


@router.post("", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    body: SessionCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> SessionResponse:
    return await session_service.create_session(db, user.id, body.mood, body.context)


@router.get("", response_model=list[SessionListItem])
async def list_sessions(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> list[SessionListItem]:
    return await session_service.list_sessions(db, user.id)


@router.get("/{session_id}", response_model=SessionResponse)
async def get_session_detail(
    session_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> SessionResponse:
    return await session_service.get_session(db, session_id, user.id)


@router.post("/{session_id}/events", response_model=SessionResponse)
async def ingest_event(
    session_id: uuid.UUID,
    body: SessionEvent,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> SessionResponse:
    return await session_service.process_event(db, session_id, user.id, body)


@router.post("/{session_id}/complete", response_model=SessionResponse)
async def complete_session(
    session_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> SessionResponse:
    return await session_service.complete_session(db, session_id, user.id)


@router.get("/{session_id}/transcript", response_model=TranscriptResponse)
async def get_transcript(
    session_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> TranscriptResponse:
    return await session_service.get_transcript(db, session_id, user.id)


@router.post("/{session_id}/voice-token")
async def get_voice_token(
    session_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
) -> dict:
    session = await session_service.get_session(db, session_id, user.id)
    if session.state not in ("connecting", "active"):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Session is in state '{session.state}', cannot issue voice token",
        )
    # TODO: Call OpenAI API to create ephemeral key for real-time voice
    return {"token": "stub-ephemeral-token", "expires_in": 60}
