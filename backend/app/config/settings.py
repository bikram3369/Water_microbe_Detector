from pydantic_settings import BaseSettings
from pydantic import model_validator
from typing import Optional

class Settings(BaseSettings):
    ENV: str = "development"
    PROJECT_NAME: str = "PathoWatch AI"
    
    # Server configs
    BACKEND_HOST: str = "0.0.0.0"
    BACKEND_PORT: int = 8000
    
    # JWT security
    JWT_SECRET_KEY: str = "local-development-only-change-before-deployment"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    MODEL_VERSION: str = "water_quality_model.joblib"
    ALLOWED_ORIGINS: str = "http://localhost:3000"
    SENSOR_API_KEY: Optional[str] = None
    
    # Database provider: 'mongodb' or 'firebase'
    ACTIVE_DATABASE_PROVIDER: str = "mongodb"
    
    # MongoDB Configs
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "pathowatch_db"
    MONGODB_SERVER_SELECTION_TIMEOUT_MS: int = 3000
    
    # Firebase Configs
    FIREBASE_PROJECT_ID: Optional[str] = None
    FIREBASE_API_KEY: Optional[str] = None
    FIREBASE_AUTH_DOMAIN: Optional[str] = None
    FIREBASE_STORAGE_BUCKET: Optional[str] = None
    FIREBASE_MESSAGING_SENDER_ID: Optional[str] = None
    FIREBASE_APP_ID: Optional[str] = None
    FIREBASE_MEASUREMENT_ID: Optional[str] = None
    FIREBASE_CREDENTIALS_PATH: Optional[str] = None

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

    @model_validator(mode="after")
    def validate_security_configuration(self):
        if self.SENSOR_API_KEY is not None:
            self.SENSOR_API_KEY = self.SENSOR_API_KEY.strip() or None
        if self.ACTIVE_DATABASE_PROVIDER not in {"mongodb", "firebase"}:
            raise ValueError("ACTIVE_DATABASE_PROVIDER must be 'mongodb' or 'firebase'.")
        if self.ACCESS_TOKEN_EXPIRE_MINUTES <= 0:
            raise ValueError("ACCESS_TOKEN_EXPIRE_MINUTES must be positive.")
        if self.ENV.lower() == "production" and self.JWT_SECRET_KEY == "local-development-only-change-before-deployment":
            raise ValueError("JWT_SECRET_KEY must be configured for production.")
        if self.ENV.lower() == "production" and not self.SENSOR_API_KEY:
            raise ValueError("SENSOR_API_KEY must be configured for production device uploads.")
        return self

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]

settings = Settings()
