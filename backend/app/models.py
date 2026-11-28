"""Application error types and domain models."""


class AppError(Exception):
    """Domain error carrying an HTTP status, a stable code, and optional fields."""

    def __init__(self, status: int, code: str, message: str,
                 fields: dict | None = None, extra: dict | None = None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.fields = fields
        self.extra = extra