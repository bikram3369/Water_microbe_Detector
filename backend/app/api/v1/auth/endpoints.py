import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

from app.config.settings import settings
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserRegister, UserResponse
from app.security.auth import (
    create_access_token,
    decode_access_token,
    get_password_hash,
    oauth2_scheme,
    verify_password,
)
from app.services.database import (
    BaseDatabase,
    DatabaseUnavailableError,
    DuplicateDocumentError,
    get_db,
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: BaseDatabase = Depends(get_db)):
    email = str(payload.email).strip().lower()
    try:
        if await db.find_one("users", {"email": email}):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered.")
        user_data = {
            "name": payload.name.strip(),
            "email": email,
            "hashed_password": get_password_hash(payload.password),
            "role": "operator",
            "created_at": datetime.now(timezone.utc),
            "is_active": True,
        }
        user_id = await db.insert_one("users", user_data)
    except DuplicateDocumentError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email is already registered.") from exc
    except DatabaseUnavailableError as exc:
        logger.exception("User registration could not reach MongoDB.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Account storage is unavailable.",
        ) from exc

    return UserResponse(id=user_id, **{key: value for key, value in user_data.items() if key != "hashed_password"})


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: BaseDatabase = Depends(get_db)):
    email = str(payload.email).strip().lower()
    try:
        user_data = await db.find_one("users", {"email": email})
    except DatabaseUnavailableError as exc:
        logger.exception("Login could not reach MongoDB.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Authentication storage is unavailable.",
        ) from exc

    if (
        not user_data
        or not user_data.get("is_active", True)
        or not verify_password(payload.password, user_data.get("hashed_password", ""))
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = UserResponse.model_validate(user_data)
    token = create_access_token({
        "sub": user.email,
        "uid": user.id,
        "role": user.role,
    })
    return TokenResponse(
        access_token=token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=user,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    token: str = Depends(oauth2_scheme),
    db: BaseDatabase = Depends(get_db),
):
    payload = decode_access_token(token)
    expires_at = datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
    try:
        await db.insert_one(
            "revoked_tokens",
            {
                "jti": payload["jti"],
                "expiresAt": expires_at,
                "createdAt": datetime.now(timezone.utc),
            },
        )
    except DuplicateDocumentError:
        return None
    except DatabaseUnavailableError as exc:
        logger.exception("Logout could not revoke the access token because MongoDB is unavailable.")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Session storage is unavailable.",
        ) from exc
    return None
