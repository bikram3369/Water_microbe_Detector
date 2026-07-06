from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class SensorTelemetryUpload(BaseModel):
    ph: float = Field(..., description="pH level of the water (0-14)", ge=0.0, le=14.0)
    tds: float = Field(..., description="Total Dissolved Solids in ppm", ge=0.0)
    temperature: float = Field(..., description="Water temperature in Celsius")
    turbidity: float = Field(..., description="Turbidity index in NTU", ge=0.0)
    sensor_id: Optional[str] = Field("esp32_device_001", description="Identifier of the registering sensor device")

class SensorTelemetryResponse(BaseModel):
    id: str = Field(..., description="Unique database document/record identifier")
    ph: float
    tds: float
    temperature: float
    turbidity: float
    sensor_id: str
    timestamp: datetime

    class Config:
        from_attributes = True
