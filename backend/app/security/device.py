import hmac
from typing import Optional

from fastapi import Header, HTTPException, status

from app.config.settings import settings


def verify_sensor_api_key(
    x_sensor_api_key: Optional[str] = Header(None, alias="X-Sensor-API-Key"),
) -> None:
    configured_key = settings.SENSOR_API_KEY
    if configured_key is None:
        if settings.ENV.lower() == "production":
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Sensor upload authentication is not configured.",
            )
        return
    if x_sensor_api_key is None or not hmac.compare_digest(x_sensor_api_key, configured_key):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid sensor API key.",
            headers={"WWW-Authenticate": "Bearer"},
        )
