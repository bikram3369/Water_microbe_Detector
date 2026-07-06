import sys
import os
from fastapi import APIRouter, Depends
from backend.app.schemas.prediction import PredictionRequest, PredictionResponse

# Insert root path to PYTHONPATH to allow importing the ml module if running locally
ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

# Fallback predictor if ml import fails
try:
    from ml.predict import WaterQualityPredictor
    predictor = WaterQualityPredictor()
except ImportError:
    # Backup placeholder
    class FallbackPredictor:
        def predict(self, ph, tds, temperature, turbidity):
            is_safe = (6.5 <= ph <= 8.5) and (tds <= 500) and (turbidity <= 5.0)
            return {
                "is_safe": is_safe,
                "confidence": 0.90,
                "anomalies": ["High TDS"] if tds > 500 else [],
                "status": "Safe" if is_safe else "Contaminated"
            }
    predictor = FallbackPredictor()

router = APIRouter()

@router.post("/", response_model=PredictionResponse)
async def classify_water_safety(payload: PredictionRequest):
    """
    Evaluates telemetry input parameters using the Machine Learning model 
    to output safety classification and confidence score.
    """
    result = predictor.predict(
        ph=payload.ph,
        tds=payload.tds,
        temperature=payload.temperature,
        turbidity=payload.turbidity
    )
    return PredictionResponse(
        is_safe=result["is_safe"],
        confidence=result["confidence"],
        anomalies=result["anomalies"],
        status=result["status"]
    )
