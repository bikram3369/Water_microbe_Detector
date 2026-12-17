from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from fastapi.responses import JSONResponse

from app.config.settings import settings
from app.services.database import DatabaseUnavailableError, db
from app.services.prediction.model_loader import ModelLoader, ModelUnavailableError
from app.api.v1.auth.endpoints import router as auth_router
from app.api.v1.sensor.endpoints import router as sensor_router
from app.api.v1.prediction.endpoints import router as prediction_router
from app.api.v1.reports.endpoints import router as reports_router
from app.api.v1.alerts.endpoints import router as alerts_router
from app.api.v1.users.endpoints import router as users_router

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        await db.connect()
    except DatabaseUnavailableError:
        logger.exception("Database startup connection failed; readiness will report unavailable.")

    yield

    try:
        await db.disconnect()
    except DatabaseUnavailableError:
        logger.exception("Database shutdown failed.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Smart Water Quality Monitoring API supporting ESP32 uploads and ML Predictions",
    lifespan=lifespan
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(sensor_router, prefix="/api/v1/sensor", tags=["Sensors"])
app.include_router(prediction_router, prefix="/api/v1/prediction", tags=["ML Predictions"])
app.include_router(reports_router, prefix="/api/v1/reports", tags=["Reports"])
app.include_router(alerts_router, prefix="/api/v1/alerts", tags=["Alerts"])
app.include_router(users_router, prefix="/api/v1/users", tags=["Users"])

@app.get("/")
def read_root():
    return {"message": f"Welcome to the {settings.PROJECT_NAME} REST API", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/ready")
async def readiness():
    dependencies = {"database": "ready", "prediction_model": "ready"}
    try:
        await db.ping()
    except DatabaseUnavailableError:
        logger.exception("Readiness check failed: database unavailable.")
        dependencies["database"] = "unavailable"
        return JSONResponse(
            status_code=503,
            content={"status": "not_ready", "dependencies": dependencies},
        )

    try:
        ModelLoader.get_model()
        ModelLoader.get_encoder()
    except ModelUnavailableError:
        logger.exception("Readiness check failed: prediction model unavailable.")
        dependencies["prediction_model"] = "unavailable"
        return JSONResponse(
            status_code=503,
            content={"status": "not_ready", "dependencies": dependencies},
        )

    return {"status": "ready", "dependencies": dependencies}
