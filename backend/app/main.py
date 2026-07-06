from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from backend.app.config.settings import settings
from backend.app.services.database import db
from backend.app.api.v1.auth.endpoints import router as auth_router
from backend.app.api.v1.sensor.endpoints import router as sensor_router
from backend.app.api.v1.prediction.endpoints import router as prediction_router
from backend.app.api.v1.reports.endpoints import router as reports_router
from backend.app.api.v1.alerts.endpoints import router as alerts_router
from backend.app.api.v1.users.endpoints import router as users_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup tasks: Connect to active Database Engine (MongoDB or Firebase)
    try:
        await db.connect()
    except Exception as e:
        print(f"Warning: Database startup connection failed: {e}. Running offline.")
    
    yield
    
    # Shutdown tasks: Disconnect
    try:
        await db.disconnect()
    except Exception as e:
        print(f"Error during Database shutdown: {e}")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    description="Smart Water Quality Monitoring API supporting ESP32 uploads and ML Predictions",
    lifespan=lifespan
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, lock down origins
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
