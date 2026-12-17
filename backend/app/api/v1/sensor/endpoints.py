import hashlib
import logging
from datetime import datetime, timezone
from math import ceil
from typing import Any, Dict, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.schemas.sensor import SensorHistoryItem, SensorHistoryResponse, SensorTelemetryResponse, SensorTelemetryUpload
from app.schemas.user import UserResponse
from app.security.auth import get_current_user
from app.security.device import verify_sensor_api_key
from app.services.database import (
    BaseDatabase,
    DatabaseUnavailableError,
    DuplicateDocumentError,
    get_db,
)
from app.services.prediction.model_loader import ModelUnavailableError
from app.services.prediction.prediction_service import PredictionService

logger = logging.getLogger(__name__)
router = APIRouter()


def _reading_query(
    sensor_id: Optional[str],
    start_date: Optional[datetime],
    end_date: Optional[datetime],
    is_synthetic: bool,
) -> Dict[str, Any]:
    query: Dict[str, Any] = {"isSynthetic": is_synthetic}
    if sensor_id:
        query["sensor_id"] = sensor_id
    timestamp_filter = {}
    if start_date:
        timestamp_filter["$gte"] = _as_utc(start_date)
    if end_date:
        timestamp_filter["$lte"] = _as_utc(end_date)
    if timestamp_filter:
        query["timestamp"] = timestamp_filter
    return query


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def _service_unavailable(exc: DatabaseUnavailableError) -> HTTPException:
    logger.error("Sensor API database operation failed: %s", exc)
    return HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Telemetry storage is unavailable.",
    )


@router.post("/upload", response_model=SensorTelemetryResponse, status_code=status.HTTP_201_CREATED)
async def upload_sensor_data(
    payload: SensorTelemetryUpload,
    db: BaseDatabase = Depends(get_db),
    _: None = Depends(verify_sensor_api_key),
):
    timestamp = _as_utc(payload.timestamp) if payload.timestamp else datetime.now(timezone.utc)
    request_id = payload.request_id
    if request_id is None and payload.timestamp is not None:
        request_hash = hashlib.sha256(
            f"{payload.sensor_id}:{timestamp.isoformat()}".encode("utf-8")
        ).hexdigest()
        request_id = request_hash

    record = {
        "sensor_id": payload.sensor_id,
        "ph": payload.ph,
        "tds": payload.tds,
        "temperature": payload.temperature,
        "turbidity": payload.turbidity,
        "timestamp": timestamp,
        "request_id": request_id,
        "isSynthetic": False,
        "source": "esp32",
    }

    try:
        if request_id:
            existing = await db.find_one(
                "telemetry",
                {"sensor_id": payload.sensor_id, "request_id": request_id},
            )
            if existing:
                return existing
        try:
            record["id"] = await db.insert_one("telemetry", record)
        except DuplicateDocumentError:
            if request_id:
                existing = await db.find_one(
                    "telemetry",
                    {"sensor_id": payload.sensor_id, "request_id": request_id},
                )
                if existing:
                    return existing
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Duplicate telemetry request.")
        return record
    except DatabaseUnavailableError as exc:
        raise _service_unavailable(exc) from exc


@router.get("/latest", response_model=SensorTelemetryResponse)
async def get_latest_sensor_data(
    sensor_id: Optional[str] = Query(None, alias="sensorId", min_length=1, max_length=64),
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    try:
        reading = await db.find_one(
            "telemetry",
            _reading_query(sensor_id, None, None, is_synthetic=False),
            sort=[("timestamp", -1)],
        )
    except DatabaseUnavailableError as exc:
        raise _service_unavailable(exc) from exc
    if reading is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No telemetry readings found.")
    return reading


async def _history(
    collection: str,
    sensor_id: Optional[str],
    page: int,
    limit: int,
    start_date: Optional[datetime],
    end_date: Optional[datetime],
    is_synthetic: bool,
    db: BaseDatabase,
) -> SensorHistoryResponse:
    if start_date and end_date and _as_utc(start_date) > _as_utc(end_date):
        raise HTTPException(status_code=422, detail="startDate must be earlier than or equal to endDate.")
    query = _reading_query(sensor_id, start_date, end_date, is_synthetic)
    offset = (page - 1) * limit
    try:
        total = await db.count_documents(collection, query)
        readings = await db.find_many(
            collection,
            query,
            limit=limit,
            skip=offset,
            sort=[("timestamp", -1)],
        )
    except DatabaseUnavailableError as exc:
        raise _service_unavailable(exc) from exc

    enriched_readings = []
    try:
        for reading in readings:
            prediction = PredictionService.evaluate_water(
                ph=reading["ph"],
                tds=reading["tds"],
                temperature=reading["temperature"],
                turbidity=reading["turbidity"],
            )
            enriched_readings.append({
                **reading,
                "quality_class": prediction["water_quality"],
                "confidence": prediction["confidence"],
                "wqi": prediction["water_quality_index"],
                "status": prediction["status"],
                "reasons": prediction["reasons"],
                "risks": prediction["possible_health_risks"],
                "recommendations": prediction["recommendations"],
            })
    except ModelUnavailableError as exc:
        logger.exception("Could not enrich sensor history because the model is unavailable.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Prediction model is unavailable.",
        ) from exc

    return SensorHistoryResponse(
        items=[SensorHistoryItem.model_validate(reading) for reading in enriched_readings],
        page=page,
        limit=limit,
        total=total,
        total_pages=ceil(total / limit) if total else 0,
    )


@router.get("/history", response_model=SensorHistoryResponse)
async def get_sensor_history(
    sensor_id: Optional[str] = Query(None, alias="sensorId", min_length=1, max_length=64),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    start_date: Optional[datetime] = Query(None, alias="startDate"),
    end_date: Optional[datetime] = Query(None, alias="endDate"),
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    return await _history(
        "telemetry", sensor_id, page, limit, start_date, end_date, False, db
    )


@router.get("/synthetic/history", response_model=SensorHistoryResponse)
async def get_synthetic_sensor_history(
    sensor_id: Optional[str] = Query(None, alias="sensorId", min_length=1, max_length=64),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    start_date: Optional[datetime] = Query(None, alias="startDate"),
    end_date: Optional[datetime] = Query(None, alias="endDate"),
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    return await _history(
        "synthetic_demo", sensor_id, page, limit, start_date, end_date, True, db
    )


@router.get("/synthetic/latest", response_model=SensorTelemetryResponse)
async def get_latest_synthetic_reading(
    sensor_id: Optional[str] = Query(None, alias="sensorId", min_length=1, max_length=64),
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    try:
        reading = await db.find_one(
            "synthetic_demo",
            _reading_query(sensor_id, None, None, is_synthetic=True),
            sort=[("timestamp", -1)],
        )
    except DatabaseUnavailableError as exc:
        raise _service_unavailable(exc) from exc
    if reading is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No synthetic demo readings found.")
    return reading
