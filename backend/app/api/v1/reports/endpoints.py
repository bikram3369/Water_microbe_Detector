import logging
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status

from app.schemas.report import ReportResponse
from app.schemas.user import UserResponse
from app.security.auth import get_current_user
from app.services.database import BaseDatabase, DatabaseUnavailableError, get_db

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/", response_model=List[ReportResponse])
async def get_reports(
    db: BaseDatabase = Depends(get_db),
    _: UserResponse = Depends(get_current_user),
):
    try:
        return await db.find_many("reports", {}, limit=100, sort=[("generated_at", -1)])
    except DatabaseUnavailableError as exc:
        logger.exception("Could not retrieve reports.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Report storage is unavailable.",
        ) from exc
