"""Session request/response schemas."""

import uuid
from datetime import datetime

from pydantic import field_validator

from stepback.schemas import SchemaBase

ALLOWED_MOODS = {
    "happy",
    "sad",
    "anxious",
    "frustrated",
    "overwhelmed",
    "confused",
    "angry",
    "hopeful",
    "tired",
    "neutral",
}


class SessionCreate(SchemaBase):
    mood: str
    context: str = ""

    @field_validator("mood")
    @classmethod
    def validate_mood(cls, v: str) -> str:
        if v not in ALLOWED_MOODS:
            msg = f"Invalid mood. Must be one of: {', '.join(sorted(ALLOWED_MOODS))}"
            raise ValueError(msg)
        return v


class SessionResponse(SchemaBase):
    id: uuid.UUID
    mood: str
    context: str
    state: str
    started_at: datetime | None
    ended_at: datetime | None
    created_at: datetime


class SessionListItem(SchemaBase):
    id: uuid.UUID
    mood: str
    state: str
    started_at: datetime | None
    ended_at: datetime | None
    has_summary: bool


class SessionEvent(SchemaBase):
    event_id: str
    source: str
    type: str
    payload: dict
    client_ts: float


class TranscriptTurnSchema(SchemaBase):
    id: uuid.UUID
    speaker: str
    text: str
    seq: int
    timestamp: datetime


class TranscriptResponse(SchemaBase):
    session: SessionResponse
    turns: list[TranscriptTurnSchema]
    summary: str | None
