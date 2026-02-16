"""Auth request/response schemas."""

import uuid

from stepback.schemas import SchemaBase


class TokenExchangeRequest(SchemaBase):
    nextauth_token: str


class TokenResponse(SchemaBase):
    access_token: str
    token_type: str = "bearer"


class UserInfo(SchemaBase):
    id: uuid.UUID
    email: str | None
    name: str | None
