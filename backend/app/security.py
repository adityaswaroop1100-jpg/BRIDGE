"""Security headers, rate limiting, upload validation, and PII log scrubbing."""

from __future__ import annotations

from collections import defaultdict, deque
import io
import logging
import re
import time
from typing import Callable

from fastapi import HTTPException, Request, Response
from PIL import Image, ImageOps, UnidentifiedImageError
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import get_settings

ALLOWED_IMAGE_FORMATS = {"PNG", "JPEG", "WEBP"}


def validate_and_strip_image(image_bytes: bytes, max_bytes: int | None = None) -> tuple[bytes, str]:
    """Validate uploaded image size and magic-byte format, strip EXIF, and return sanitized bytes."""
    settings = get_settings()
    limit = max_bytes if max_bytes is not None else settings.max_upload_bytes
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Empty image upload.")
    if len(image_bytes) > limit:
        raise HTTPException(
            status_code=413,
            detail=f"Image exceeds maximum allowed size ({limit // (1024 * 1024)} MB).",
        )

    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            fmt = (img.format or "").upper()
            if fmt not in ALLOWED_IMAGE_FORMATS:
                raise HTTPException(status_code=415, detail="Unsupported image type. Use PNG, JPEG, or WEBP.")
            img.verify()

        # Re-open cleanly to auto-orient (EXIF), downscale huge phone photos, and strip EXIF/metadata in memory
        with Image.open(io.BytesIO(image_bytes)) as clean_img:
            oriented = ImageOps.exif_transpose(clean_img)
            clean_rgb = oriented.convert("RGB")
            if max(clean_rgb.size) > 1600:
                clean_rgb.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            out = io.BytesIO()
            save_fmt = "JPEG" if fmt == "JPEG" else ("WEBP" if fmt == "WEBP" else "PNG")
            if save_fmt == "JPEG":
                clean_rgb.save(out, format="JPEG", quality=88, optimize=True)
            else:
                clean_rgb.save(out, format=save_fmt)
            mime = f"image/{save_fmt.lower()}"
            return out.getvalue(), mime
    except HTTPException:
        raise
    except (UnidentifiedImageError, Exception) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid or corrupted image file: {exc}") from exc


def scrub_pii(text: str) -> str:
    """Redact emails, phone numbers, and bearer tokens from logs."""
    scrubbed = re.sub(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", "[REDACTED_EMAIL]", text)
    scrubbed = re.sub(r"\b\d{10,13}\b", "[REDACTED_PHONE]", scrubbed)
    scrubbed = re.sub(r"Bearer\s+[A-Za-z0-9._-]+", "Bearer [REDACTED_TOKEN]", scrubbed)
    return scrubbed


class PIIScrubFilter(logging.Filter):
    """Global Python logging filter ensuring personal data never enters server logs."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = scrub_pii(record.msg)
        if record.args:
            if isinstance(record.args, tuple):
                record.args = tuple(scrub_pii(str(a)) if isinstance(a, str) else a for a in record.args)
            elif isinstance(record.args, dict):
                record.args = {k: (scrub_pii(str(v)) if isinstance(v, str) else v) for k, v in record.args.items()}
        return True


def install_pii_log_scrubber() -> None:
    """Attach PIIScrubFilter to root and uvicorn loggers idempotently."""
    flt = PIIScrubFilter()
    for name in ("", "uvicorn", "uvicorn.access", "uvicorn.error", "fastapi"):
        logger = logging.getLogger(name)
        if not any(isinstance(existing, PIIScrubFilter) for existing in logger.filters):
            logger.addFilter(flt)


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach standard security headers and Content Security Policy to every HTTP response."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        settings = get_settings()
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), geolocation=(), payment=()"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' https://apis.google.com https://*.firebaseapp.com; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: blob:; "
            "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com; "
            "frame-src https://*.firebaseapp.com https://accounts.google.com https://www.youtube-nocookie.com https://www.youtube.com; "
            "object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
        )
        if settings.environment != "development":
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Simple sliding-window per-IP rate limiter."""

    def __init__(self, app):
        super().__init__(app)
        self.buckets: dict[str, deque[float]] = defaultdict(deque)

    def reset(self) -> None:
        self.buckets.clear()

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        settings = get_settings()
        if request.url.path in ("/api/health", "/api/ready"):
            return await call_next(request)

        client_ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        window_start = now - 60.0
        bucket = self.buckets[client_ip]
        while bucket and bucket[0] < window_start:
            bucket.popleft()

        if len(bucket) >= settings.rate_limit_per_minute:
            return Response(
                content='{"detail":"Rate limit exceeded. Please wait a minute and retry."}',
                status_code=429,
                media_type="application/json",
            )
        bucket.append(now)
        return await call_next(request)
