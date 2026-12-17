from datetime import datetime
from typing import List, Optional

from pydantic import AliasChoices, BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    ph: float = Field(..., description="pH metric", ge=0.0, le=14.0, allow_inf_nan=False)
    tds: float = Field(..., description="TDS in ppm", ge=0.0, allow_inf_nan=False)
    temperature: float = Field(..., description="Temperature in Celsius", ge=-20.0, le=100.0, allow_inf_nan=False)
    turbidity: float = Field(..., description="Turbidity in NTU", ge=0.0, allow_inf_nan=False)
    sensor_id: Optional[str] = Field(
        None,
        alias="sensorId",
        validation_alias=AliasChoices("sensorId", "sensor_id"),
        serialization_alias="sensorId",
        min_length=1,
        max_length=64,
        pattern=r"^[A-Za-z0-9._:-]+$",
    )
    is_synthetic: bool = Field(
        False,
        alias="isSynthetic",
        validation_alias=AliasChoices("isSynthetic", "is_synthetic"),
        serialization_alias="isSynthetic",
    )


class PredictionResponse(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    prediction_id: str = Field(alias="predictionId", serialization_alias="predictionId")
    sensor_id: Optional[str] = Field(
        None,
        alias="sensorId",
        validation_alias=AliasChoices("sensorId", "sensor_id"),
        serialization_alias="sensorId",
    )
    quality_class: str = Field(alias="qualityClass", serialization_alias="qualityClass")
    confidence: float
    wqi: float
    status: str
    reasons: List[str] = Field(default_factory=list)
    risks: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
    model_version: str = Field(alias="modelVersion", serialization_alias="modelVersion")
    is_synthetic: bool = Field(alias="isSynthetic", serialization_alias="isSynthetic")
    created_at: datetime = Field(alias="createdAt", serialization_alias="createdAt")
