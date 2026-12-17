import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.schemas.alert import AlertResponse
from app.schemas.user import UserResponse
from app.security.auth import get_current_user
from app.services.database import BaseDatabase, DatabaseUnavailableError, get_db

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=list[AlertResponse])
async def get_alerts(
    sensor_id: Optional[str] = Query(None, alias="sensorId", min_length=1, max_length=64),
    is_synthetic: bool = Query(False, alias="isSynthetic"),
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    collection = "synthetic_demo" if is_synthetic else "telemetry"
    query = {"isSynthetic": is_synthetic}
    if sensor_id:
        query["sensor_id"] = sensor_id
    try:
        reading = await db.find_one(collection, query, sort=[("timestamp", -1)])
    except DatabaseUnavailableError as exc:
        logger.exception("Could not retrieve telemetry for alert evaluation.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Alert data is unavailable.",
        ) from exc
    if reading is None:
        return []

    checks = [
        ("ph", float(reading["ph"]), "6.5 - 8.5", not 6.5 <= float(reading["ph"]) <= 8.5,
         "pH is outside the configured 6.5-8.5 operating range."),
        ("tds", float(reading["tds"]), "<= 500 ppm", float(reading["tds"]) > 500,
         "TDS exceeds the configured 500 ppm threshold."),
        ("turbidity", float(reading["turbidity"]), "<= 5 NTU", float(reading["turbidity"]) > 5,
         "Turbidity exceeds the configured 5 NTU threshold."),
        ("temperature", float(reading["temperature"]), "<= 30 C", float(reading["temperature"]) > 30,
         "Temperature exceeds the configured 30 C storage threshold."),
    ]
    return [
        AlertResponse(
            id=f"{reading['id']}:{parameter}",
            sensor_id=reading["sensor_id"],
            parameter=parameter,
            value=value,
            threshold_limit=threshold,
            severity="critical" if parameter in {"ph", "tds", "turbidity"} else "warning",
            message=message,
            timestamp=reading["timestamp"],
            is_resolved=False,
            is_synthetic=is_synthetic,
        )
        for parameter, value, threshold, breached, message in checks
        if breached
    ]
