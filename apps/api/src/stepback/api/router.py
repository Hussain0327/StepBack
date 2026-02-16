"""Top-level API router aggregation."""

from fastapi import APIRouter

from stepback.api.v1.auth import router as auth_router
from stepback.api.v1.health import router as health_router
from stepback.api.v1.sessions import router as sessions_router

api_router = APIRouter()
api_router.include_router(health_router, prefix="/v1", tags=["health"])
api_router.include_router(auth_router, prefix="/v1", tags=["auth"])
api_router.include_router(sessions_router, prefix="/v1", tags=["sessions"])
