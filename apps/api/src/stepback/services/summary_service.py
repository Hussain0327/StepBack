"""Summary generation background task."""

import uuid

import structlog
from openai import AsyncOpenAI
from sqlalchemy import select

from stepback.config import settings
from stepback.core.db import async_session
from stepback.models.transcript import SessionSummary, TranscriptTurn

logger = structlog.get_logger()

SUMMARY_PROMPT = (
    "You are a compassionate coaching assistant. "
    "Summarize the following coaching session conversation.\n"
    "Focus on:\n"
    "- The main themes and emotions discussed\n"
    "- Key insights or breakthroughs\n"
    "- Any action items or commitments made\n\n"
    "Keep the summary concise (2-4 paragraphs). "
    'Write in second person ("you") addressing the user.\n\n'
    "Conversation:\n{transcript}"
)


async def generate_summary(session_id: uuid.UUID) -> None:
    """Background task: generate and persist a session summary."""
    try:
        async with async_session() as db:
            turns = await _load_turns(db, session_id)
            if not turns:
                logger.warning("summary_skipped_no_turns", session_id=str(session_id))
                return

            if await _summary_exists(db, session_id):
                return

            transcript_text = "\n".join(
                f"{'User' if t.speaker == 'user' else 'Coach'}: {t.text}" for t in turns
            )

            summary_text, model_used = await _generate(transcript_text)

            db.add(
                SessionSummary(
                    session_id=session_id,
                    summary_text=summary_text,
                    model=model_used,
                )
            )
            await db.commit()
            logger.info(
                "summary_generated",
                session_id=str(session_id),
                model=model_used,
            )

    except Exception:
        logger.exception("summary_generation_failed", session_id=str(session_id))


async def _load_turns(
    db,
    session_id: uuid.UUID,  # noqa: ANN001
) -> list[TranscriptTurn]:
    result = await db.execute(
        select(TranscriptTurn)
        .where(TranscriptTurn.session_id == session_id)
        .order_by(TranscriptTurn.seq)
    )
    return list(result.scalars().all())


async def _summary_exists(
    db,
    session_id: uuid.UUID,  # noqa: ANN001
) -> bool:
    result = await db.execute(select(SessionSummary).where(SessionSummary.session_id == session_id))
    return result.scalar_one_or_none() is not None


async def _generate(transcript_text: str) -> tuple[str, str]:
    """Return (summary_text, model_used)."""
    if not settings.openai_api_key:
        return _fallback_text(transcript_text), "fallback"

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    prompt = SUMMARY_PROMPT.format(transcript=transcript_text)
    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=500,
        temperature=0.7,
    )
    text = response.choices[0].message.content or ""
    return text or "Summary could not be generated.", "gpt-4o-mini"


def _fallback_text(transcript_text: str) -> str:
    lines = transcript_text.strip().splitlines()
    user_count = sum(1 for line in lines if line.startswith("User:"))
    coach_count = sum(1 for line in lines if line.startswith("Coach:"))
    parts = []
    if user_count:
        parts.append(f"You shared {user_count} messages during this session.")
    if coach_count:
        parts.append(f"Your coach responded with {coach_count} messages of guidance and support.")
    parts.append("Review the full transcript below for details.")
    return " ".join(parts)
