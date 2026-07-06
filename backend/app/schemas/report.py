from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class ReportResponse(BaseModel):
    id: str
    title: str
    generated_at: datetime
    start_date: datetime
    end_date: datetime
    avg_ph: float
    avg_tds: float
    avg_temperature: float
    avg_turbidity: float
    total_samples: int
    critical_alerts_count: int
    summary_verdict: str # Good, Moderate, Contaminated
    pdf_download_url: Optional[str] = None

    class Config:
        from_attributes = True
