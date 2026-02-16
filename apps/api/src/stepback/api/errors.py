"""Structured error handling."""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class DomainError(Exception):
    def __init__(
        self,
        message: str,
        *,
        code: str = "error",
        status_code: int = 400,
        retryable: bool = False,
    ):
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code
        self.retryable = retryable


class NotFoundError(DomainError):
    def __init__(self, message: str = "Resource not found"):
        super().__init__(message, code="not_found", status_code=404)


class ForbiddenError(DomainError):
    def __init__(self, message: str = "Access denied"):
        super().__init__(message, code="forbidden", status_code=403)


class InvalidStateError(DomainError):
    def __init__(self, message: str = "Invalid state transition"):
        super().__init__(message, code="invalid_state", status_code=409)


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(DomainError)
    async def domain_error_handler(request: Request, exc: DomainError) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "code": exc.code,
                "message": exc.message,
                "retryable": exc.retryable,
                "request_id": request.headers.get("x-request-id", ""),
            },
        )
