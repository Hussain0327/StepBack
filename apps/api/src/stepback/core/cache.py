"""Redis cache helpers for namespaced JSON payload caching."""

from __future__ import annotations

import json
from typing import Any

from redis.asyncio import Redis


class RedisCache:
    """Small utility wrapper around Redis for namespaced JSON values."""

    def __init__(self, redis: Redis, prefix: str = "stepback") -> None:
        self.redis = redis
        self.prefix = prefix

    def _format_key(self, namespace: str, key: str) -> str:
        return f"{self.prefix}:{namespace}:{key}"

    async def get_json(self, namespace: str, key: str) -> Any | None:
        cache_key = self._format_key(namespace, key)
        value = await self.redis.get(cache_key)
        if value is None:
            return None
        return json.loads(value)

    async def set_json(
        self,
        namespace: str,
        key: str,
        value: Any,
        ttl_seconds: int | None = None,
    ) -> None:
        cache_key = self._format_key(namespace, key)
        payload = json.dumps(value)
        await self.redis.set(cache_key, payload, ex=ttl_seconds)

    async def delete(self, namespace: str, key: str) -> int:
        cache_key = self._format_key(namespace, key)
        return int(await self.redis.delete(cache_key))

    async def delete_many(self, namespace: str, keys: list[str]) -> int:
        if not keys:
            return 0
        cache_keys = [self._format_key(namespace, key) for key in keys]
        return int(await self.redis.delete(*cache_keys))


def make_versioned_key(resource_id: str, version: int | str) -> str:
    return f"{resource_id}:v{version}"


def session_history_key(user_id: str, page: int, size: int) -> str:
    return f"user:{user_id}:sessions:list:{page}:{size}"


def session_transcript_key(session_id: str, version: int | str) -> str:
    return f"session:{session_id}:transcript:v{version}"


def session_summary_key(session_id: str, version: int | str) -> str:
    return f"session:{session_id}:summary:v{version}"
