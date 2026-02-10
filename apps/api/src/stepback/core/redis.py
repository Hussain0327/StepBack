"""Redis client factory."""

from redis.asyncio import Redis

from stepback.config import settings


def create_redis_client() -> Redis:  # type: ignore[type-arg]
    return Redis.from_url(settings.redis_url, decode_responses=True)
