import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from app.config.settings import settings
from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.schemas.user import UserResponse
from app.security.auth import get_current_user
from app.services.database import BaseDatabase, DatabaseUnavailableError, get_db
from app.services.prediction.model_loader import ModelUnavailableError
from app.services.prediction.prediction_service import PredictionService

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/", response_model=PredictionResponse)
async def classify_water_safety(
    payload: PredictionRequest,
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    try:
        result = PredictionService.evaluate_water(
            ph=payload.ph,
            tds=payload.tds,
            temperature=payload.temperature,
            turbidity=payload.turbidity,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    except ModelUnavailableError as exc:
        logger.exception("Water-quality prediction model is unavailable.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Prediction model is unavailable.",
        ) from exc

    created_at = datetime.now(timezone.utc)
    record = {
        "sensor_id": payload.sensor_id,
        "input": {
            "ph": payload.ph,
            "tds": payload.tds,
            "temperature": payload.temperature,
            "turbidity": payload.turbidity,
        },
        "quality_class": result["water_quality"],
        "confidence": result["confidence"],
        "wqi": result["water_quality_index"],
        "status": result["status"],
        "reasons": result["reasons"],
        "risks": result["possible_health_risks"],
        "recommendations": result["recommendations"],
        "model_version": settings.MODEL_VERSION,
        "isSynthetic": payload.is_synthetic,
        "createdAt": created_at,
    }

    try:
        prediction_id = await db.insert_one("predictions", record)
    except DatabaseUnavailableError as exc:
        logger.exception("Prediction could not be persisted.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Prediction storage is unavailable.",
        ) from exc

    return PredictionResponse(
        prediction_id=prediction_id,
        sensor_id=payload.sensor_id,
        quality_class=result["water_quality"],
        confidence=result["confidence"],
        wqi=result["water_quality_index"],
        status=result["status"],
        reasons=result["reasons"],
        risks=result["possible_health_risks"],
        recommendations=result["recommendations"],
        model_version=settings.MODEL_VERSION,
        is_synthetic=payload.is_synthetic,
        created_at=created_at,
    )
