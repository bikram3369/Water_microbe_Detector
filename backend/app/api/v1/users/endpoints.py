from fastapi import APIRouter, Depends
from backend.app.schemas.user import UserResponse
from backend.app.security.auth import get_current_user

router = APIRouter()

@router.get("/me", response_model=UserResponse)
async def get_my_profile(current_user: UserResponse = Depends(get_current_user)):
    """
    Returns user details for the active authenticated session.
    """
    return current_user
