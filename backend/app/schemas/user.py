from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional

class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str = "operator"
    created_at: datetime
    is_active: bool = True

    class Config:
        from_attributes = True
