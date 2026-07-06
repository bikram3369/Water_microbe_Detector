from pydantic import BaseModel, Field
from typing import List, Optional

class PredictionRequest(BaseModel):
    ph: float = Field(..., description="pH metric", ge=0.0, le=14.0)
    tds: float = Field(..., description="TDS (solids) in ppm", ge=0.0)
    temperature: float = Field(..., description="Temperature in Celsius")
    turbidity: float = Field(..., description="Turbidity in NTU", ge=0.0)

class PredictionResponse(BaseModel):
    is_safe: bool = Field(..., description="True if water is predicted safe for usage/consumption")
    confidence: float = Field(..., description="Model predictive probability coefficient")
    anomalies: List[str] = Field(default=[], description="Detected chemical or physical anomalies")
    status: str = Field(..., description="Safe or Contaminated classification summary")
