from typing import Dict, Any, List
from .model_loader import predict_quality
from .wqi_calculator import WQICalculator
from .recommendation_engine import RecommendationEngine
from .health_risk_engine import HealthRiskEngine

class PredictionService:
    """Coordinates validations, model inferences, WQI calculations, risks, and recommendations."""

    @staticmethod
    def validate_inputs(ph: float, tds: float, temperature: float, turbidity: float) -> None:
        """Validates that values fall within realistic boundaries."""
        if not (0.0 <= ph <= 14.0):
            raise ValueError("pH must be between 0.0 and 14.0")
        if tds < 0.0:
            raise ValueError("TDS cannot be negative")
        if temperature < -20.0 or temperature > 100.0:
            raise ValueError("Temperature must be within realistic ranges (-20C to 100C)")
        if turbidity < 0.0:
            raise ValueError("Turbidity cannot be negative")

    @classmethod
    def evaluate_water(cls, ph: float, tds: float, temperature: float, turbidity: float) -> Dict[str, Any]:
        """
        Receives sensor telemetry, runs classifiers, WQI scores, risk logs, and outputs a formatted dict.
        """
        # Validate inputs
        cls.validate_inputs(ph, tds, temperature, turbidity)

        # 1. Machine Learning Prediction
        water_quality, confidence = predict_quality(ph, tds, temperature, turbidity)

        # 2. WQI Calculation
        wqi = WQICalculator.calculate(ph, tds, temperature, turbidity)

        # 3. Recommendations
        recommendations = RecommendationEngine.get_recommendations(ph, tds, temperature, turbidity)

        # 4. Health Risks
        health_risks = HealthRiskEngine.get_health_risks(ph, tds, temperature, turbidity)

        # 5. Determine Reasons
        reasons = []
        if ph < 6.5:
            reasons.append("pH level below BIS limit (6.5)")
        elif ph > 8.5:
            reasons.append("pH level above BIS limit (8.5)")
        if tds > 500:
            reasons.append("TDS levels exceed standard safe limit (500 ppm)")
        if turbidity > 5.0:
            reasons.append("Turbidity exceeds standard safe limit (5 NTU)")
        if temperature > 30.0:
            reasons.append("Temperature exceeds recommended storage limit (30°C)")

        # 6. Status Determination
        status = "Safe" if water_quality in ["Excellent", "Good"] else "Contaminated"

        return {
            "water_quality": water_quality,
            "confidence": round(confidence, 4),
            "water_quality_index": wqi,
            "status": status,
            "reasons": reasons,
            "possible_health_risks": health_risks,
            "recommendations": recommendations,
            "sensor_values": {
                "ph": round(ph, 2),
                "tds": round(tds, 1),
                "temperature": round(temperature, 1),
                "turbidity": round(turbidity, 2)
            }
        }
