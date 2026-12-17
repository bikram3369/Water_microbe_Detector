from datetime import datetime, timezone
from typing import Optional

from pydantic import AliasChoices, BaseModel, ConfigDict, Field, field_validator


class SensorTelemetryUpload(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    ph: float = Field(..., description="pH level (0-14)", ge=0.0, le=14.0, allow_inf_nan=False)
    tds: float = Field(..., description="Total dissolved solids in ppm", ge=0.0, allow_inf_nan=False)
    temperature: float = Field(..., description="Water temperature in Celsius", ge=-20.0, le=100.0, allow_inf_nan=False)
    turbidity: float = Field(..., description="Turbidity in NTU", ge=0.0, allow_inf_nan=False)
    sensor_id: str = Field(
        "esp32_device_001",
        alias="sensorId",
        validation_alias=AliasChoices("sensorId", "sensor_id"),
        serialization_alias="sensorId",
        min_length=1,
        max_length=64,
        pattern=r"^[A-Za-z0-9._:-]+$",
    )
    timestamp: Optional[datetime] = None
    request_id: Optional[str] = Field(
        None,
        alias="requestId",
        validation_alias=AliasChoices("requestId", "request_id"),
        serialization_alias="requestId",
        min_length=1,
        max_length=128,
        pattern=r"^[A-Za-z0-9._:-]+$",
    )

    @field_validator("timestamp")
    @classmethod
    def normalize_timestamp(cls, value: Optional[datetime]) -> Optional[datetime]:
        if value is None:
            return None
        if value.tzinfo is None:
            return value.replace(tzinfo=timezone.utc)
        return value.astimezone(timezone.utc)


class SensorTelemetryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True, populate_by_name=True)

    id: str
    ph: float
    tds: float
    temperature: float
    turbidity: float
    sensor_id: str = Field(
        alias="sensorId",
        validation_alias=AliasChoices("sensorId", "sensor_id"),
        serialization_alias="sensorId",
    )
    timestamp: datetime
    is_synthetic: bool = Field(
        False,
        alias="isSynthetic",
        validation_alias=AliasChoices("isSynthetic", "is_synthetic"),
        serialization_alias="isSynthetic",
    )


class SensorHistoryResponse(BaseModel):
    items: list["SensorHistoryItem"]
    page: int
    limit: int
    total: int
    total_pages: int


class SensorHistoryItem(SensorTelemetryResponse):
    quality_class: Optional[str] = Field(
        None,
        alias="qualityClass",
        validation_alias=AliasChoices("qualityClass", "quality_class"),
        serialization_alias="qualityClass",
    )
    confidence: Optional[float] = None
    wqi: Optional[float] = None
    status: Optional[str] = None
    reasons: list[str] = Field(default_factory=list)
    risks: list[str] = Field(default_factory=list)
    recommendations: list[str] = Field(default_factory=list)


SensorHistoryResponse.model_rebuild()
