"""Auth token exchange endpoint."""

import structlog
from fastapi import APIRouter, Depends, HTTPException, status
from jose import JWTError, jwt
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from stepback.config import settings
from stepback.core.db import get_session
from stepback.core.security import create_access_token
from stepback.models.user import User
from stepback.schemas.auth import TokenExchangeRequest, TokenResponse

router = APIRouter()
logger = structlog.get_logger()


@router.post("/auth/exchange", response_model=TokenResponse)
async def exchange_token(
    body: TokenExchangeRequest,
    db: AsyncSession = Depends(get_session),
) -> TokenResponse:
    if not settings.auth_secret:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="AUTH_SECRET not configured on backend",
        )

    try:
        payload = jwt.decode(
            body.nextauth_token,
            settings.auth_secret,
            algorithms=["HS256"],
            options={"verify_aud": False},
        )
    except JWTError as e:
        logger.warning("nextauth_token_decode_failed", error=str(e))
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid NextAuth token",
        ) from None

    sub: str | None = payload.get("sub")
    if not sub:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing sub claim",
        )

    email: str | None = payload.get("email")
    name: str | None = payload.get("name")
    # NextAuth doesn't include provider in JWT by default; infer from sub format
    provider = "oauth"

    # Upsert user
    result = await db.execute(select(User).where(User.external_id == sub))
    user = result.scalar_one_or_none()

    if user is None:
        user = User(external_id=sub, provider=provider, email=email, name=name)
        db.add(user)
        await db.flush()
        logger.info("user_created", user_id=str(user.id), external_id=sub)
    else:
        if email and user.email != email:
            user.email = email
        if name and user.name != name:
            user.name = name
        await db.flush()

    await db.commit()

    access_token = create_access_token(subject=str(user.id))
    return TokenResponse(access_token=access_token)
