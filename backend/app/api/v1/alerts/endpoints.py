from fastapi import APIRouter, Depends
from typing import List
from datetime import datetime, timedelta
from backend.app.schemas.alert import AlertResponse
from backend.app.services.database import BaseDatabase, get_db

router = APIRouter()

@router.get("/", response_model=List[AlertResponse])
async def get_alerts(db: BaseDatabase = Depends(get_db)):
    """
    Returns lists of active and historical thresholds breach warnings.
    """
    now = datetime.utcnow()
    # Mock data for alerts
    return [
        AlertResponse(
            id="alert_001",
            sensor_id="esp32_device_001",
            parameter="ph",
            value=5.4,
            threshold_limit="6.5 - 8.5",
            severity="critical",
            message="Acidic water detected! pH fell below safe limit of 6.5.",
            timestamp=now - timedelta(hours=2),
            is_resolved=False
        ),
        AlertResponse(
            id="alert_002",
            sensor_id="esp32_device_001",
            parameter="turbidity",
            value=6.2,
            threshold_limit="<= 5.0",
            severity="warning",
            message="Elevated turbidity readings observed.",
            timestamp=now - timedelta(hours=5),
            is_resolved=True
        )
    ]
