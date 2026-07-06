from fastapi import APIRouter, Depends
from typing import List
from datetime import datetime, timedelta
from backend.app.schemas.report import ReportResponse
from backend.app.services.database import BaseDatabase, get_db

router = APIRouter()

@router.get("/", response_model=List[ReportResponse])
async def get_reports(db: BaseDatabase = Depends(get_db)):
    """
    Returns generated analytical reports for water quality.
    """
    now = datetime.utcnow()
    # Mock data for reports
    return [
        ReportResponse(
            id="report_001",
            title="Weekly Water Safety Audit - Zone A",
            generated_at=now,
            start_date=now - timedelta(days=7),
            end_date=now,
            avg_ph=7.3,
            avg_tds=195.4,
            avg_temperature=22.8,
            avg_turbidity=1.2,
            total_samples=672,
            critical_alerts_count=1,
            summary_verdict="Good",
            pdf_download_url="http://localhost:8000/static/reports/audit_001.pdf"
        ),
        ReportResponse(
            id="report_002",
            title="Monthly Calibration & Analytics Audit",
            generated_at=now - timedelta(days=30),
            start_date=now - timedelta(days=30),
            end_date=now - timedelta(days=1),
            avg_ph=6.4,
            avg_tds=420.0,
            avg_temperature=24.1,
            avg_turbidity=4.8,
            total_samples=2880,
            critical_alerts_count=14,
            summary_verdict="Moderate",
            pdf_download_url="http://localhost:8000/static/reports/audit_002.pdf"
        )
    ]
