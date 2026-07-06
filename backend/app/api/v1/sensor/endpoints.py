from fastapi import APIRouter, Depends, status, Query
from typing import List
from datetime import datetime, timedelta
from backend.app.schemas.sensor import SensorTelemetryUpload, SensorTelemetryResponse
from backend.app.services.database import BaseDatabase, get_db

router = APIRouter()

@router.post("/upload", response_model=dict, status_code=status.HTTP_201_CREATED)
async def upload_sensor_data(payload: SensorTelemetryUpload, db: BaseDatabase = Depends(get_db)):
    """
    Receives pH, TDS, Temperature, and Turbidity from ESP32.
    """
    record = {
        "ph": payload.ph,
        "tds": payload.tds,
        "temperature": payload.temperature,
        "turbidity": payload.turbidity,
        "sensor_id": payload.sensor_id,
        "timestamp": datetime.utcnow()
    }
    
    # In production, persist telemetry
    # doc_id = await db.insert_one("telemetry", record)
    doc_id = "telemetry_doc_123"
    
    # Check for threshold breaches to generate alerts if necessary
    # Example logic:
    # if record["ph"] < 6.5 or record["ph"] > 8.5 ...
    
    return {"status": "success", "inserted_id": doc_id, "timestamp": record["timestamp"]}

@router.get("/latest", response_model=SensorTelemetryResponse)
async def get_latest_sensor_data(sensor_id: str = "esp32_device_001", db: BaseDatabase = Depends(get_db)):
    """
    Retrieves the most recent telemetry readings.
    """
    # Mocked telemetry response
    return SensorTelemetryResponse(
        id="telemetry_latest_id",
        ph=7.35,
        tds=180.5,
        temperature=23.4,
        turbidity=1.1,
        sensor_id=sensor_id,
        timestamp=datetime.utcnow()
    )

@router.get("/history", response_model=List[SensorTelemetryResponse])
async def get_sensor_history(
    sensor_id: str = "esp32_device_001",
    limit: int = Query(50, ge=1, le=500),
    db: BaseDatabase = Depends(get_db)
):
    """
    Retrieves a list of historical telemetry samples.
    """
    now = datetime.utcnow()
    # Construct mocked list representing history logs
    mock_history = [
        SensorTelemetryResponse(
            id=f"telemetry_hist_{i}",
            ph=7.2 + (i * 0.05),
            tds=170.0 + (i * 5.0),
            temperature=22.0 + (i * 0.2),
            turbidity=0.8 + (i * 0.1),
            sensor_id=sensor_id,
            timestamp=now - timedelta(minutes=15 * i)
        )
        for i in range(limit)
    ]
    return mock_history
