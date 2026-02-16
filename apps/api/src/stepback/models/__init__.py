"""SQLAlchemy model base and model imports."""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Import all models so Alembic sees them
from stepback.models.session import Session  # noqa: E402, F401
from stepback.models.transcript import SessionSummary, TranscriptTurn  # noqa: E402, F401
from stepback.models.user import User  # noqa: E402, F401
