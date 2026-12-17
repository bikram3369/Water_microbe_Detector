from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class AlertResponse(BaseModel):
    id: str
    sensor_id: str
    parameter: str # ph, tds, temperature, turbidity
    value: float
    threshold_limit: str
    severity: str # info, warning, critical
    message: str
    timestamp: datetime
    is_resolved: bool = False
    is_synthetic: bool = False

    class Config:
        from_attributes = True
