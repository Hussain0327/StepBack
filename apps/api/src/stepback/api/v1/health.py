"""Health check endpoints."""

import asyncio
import inspect
import time
from dataclasses import dataclass
from typing import cast

import structlog
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from sqlalchemy import text

from stepback.core.db import engine
from stepback.core.redis import create_redis_client

router = APIRouter()
logger = structlog.get_logger()
_READY_TTL_SECONDS = 3.0
_ready_cache_lock = asyncio.Lock()


@dataclass(slots=True)
class ReadinessCache:
    expires_at: float
    payload: dict[str, object]
    status_code: int


_ready_cache: ReadinessCache | None = None


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


async def _check_database() -> bool:
    try:
        async with engine.connect() as connection:
            await connection.execute(text("SELECT 1"))
        return True
    except Exception:
        logger.exception("readiness_database_failed")
        return False


async def _check_redis() -> bool:
    redis = create_redis_client()
    try:
        ping_result = redis.ping()
        if inspect.isawaitable(ping_result):
            ping_result = await ping_result
        return bool(ping_result)
    except Exception:
        logger.exception("readiness_redis_failed")
        return False
    finally:
        await redis.aclose()


def _cache_is_valid(now: float) -> bool:
    return _ready_cache is not None and _ready_cache.expires_at > now


def _build_payload(database_ok: bool, redis_ok: bool) -> tuple[int, dict[str, object]]:
    healthy = database_ok and redis_ok
    status_code = 200 if healthy else 503
    checks: dict[str, object] = {
        "database": "ok" if database_ok else "error",
        "redis": "ok" if redis_ok else "error",
    }
    payload = cast(
        dict[str, object],
        {
            "status": "ok" if healthy else "degraded",
            "checks": checks,
        },
    )
    return status_code, payload


@router.get("/ready")
async def ready() -> JSONResponse:
    global _ready_cache

    now = time.monotonic()
    if _cache_is_valid(now):
        assert _ready_cache is not None
        return JSONResponse(content=_ready_cache.payload, status_code=_ready_cache.status_code)

    async with _ready_cache_lock:
        now = time.monotonic()
        if _cache_is_valid(now):
            assert _ready_cache is not None
            return JSONResponse(content=_ready_cache.payload, status_code=_ready_cache.status_code)

        database_ok, redis_ok = await asyncio.gather(_check_database(), _check_redis())
        status_code, payload = _build_payload(database_ok=database_ok, redis_ok=redis_ok)

        _ready_cache = ReadinessCache(
            expires_at=time.monotonic() + _READY_TTL_SECONDS,
            payload=payload,
            status_code=status_code,
        )
        return JSONResponse(content=payload, status_code=status_code)
