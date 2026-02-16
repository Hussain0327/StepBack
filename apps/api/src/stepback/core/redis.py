"""Redis client factory."""

from typing import cast

from redis.asyncio import Redis

from stepback.config import settings


def create_redis_client() -> Redis:
    return cast(Redis, Redis.from_url(settings.redis_url, decode_responses=True))
