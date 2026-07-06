from fastapi import APIRouter, Depends, HTTPException, status
from datetime import timedelta
from backend.app.schemas.auth import LoginRequest, TokenResponse
from backend.app.schemas.user import UserRegister, UserResponse
from backend.app.security.auth import get_password_hash, verify_password, create_access_token
from backend.app.services.database import BaseDatabase, get_db
from datetime import datetime

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: BaseDatabase = Depends(get_db)):
    """Registers a new system operator."""
    # Check if user already exists (simulated query)
    # user_exists = await db.find_one("users", {"email": payload.email})
    # if user_exists:
    #     raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_pwd = get_password_hash(payload.password)
    user_dict = {
        "name": payload.name,
        "email": payload.email,
        "hashed_password": hashed_pwd,
        "role": "operator",
        "created_at": datetime.utcnow(),
        "is_active": True
    }
    
    # In production:
    # user_id = await db.insert_one("users", user_dict)
    user_id = "user_mocked_id_12345"
    
    return UserResponse(
        id=user_id,
        name=payload.name,
        email=payload.email,
        role="operator",
        created_at=user_dict["created_at"],
        is_active=True
    )

@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: BaseDatabase = Depends(get_db)):
    """Authenticates operator credentials and issues access tokens."""
    # Simulated authentication logic
    if payload.email == "admin@pathowatch.ai" and payload.password == "admin123":
        token = create_access_token(data={"sub": payload.email, "role": "admin", "name": "Admin Operator", "id": "admin_id"})
        return TokenResponse(access_token=token, token_type="bearer")
        
    if payload.password == "password123":  # Allow easy mock testing
        token = create_access_token(data={"sub": payload.email, "role": "operator", "name": "Standard Operator", "id": "op_id"})
        return TokenResponse(access_token=token, token_type="bearer")
        
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Incorrect email or password",
        headers={"WWW-Authenticate": "Bearer"},
    )
