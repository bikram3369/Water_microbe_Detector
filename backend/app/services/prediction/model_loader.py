import os
import joblib
import pandas as pd
from typing import Tuple

# Resolve paths relative to monorepo root
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
MODEL_PATH = os.path.join(BASE_DIR, "ml", "saved_models", "water_quality_model.joblib")
ENCODER_PATH = os.path.join(BASE_DIR, "ml", "saved_models", "label_encoder.joblib")

class ModelLoader:
    """Singleton model loader to load Random Forest and Label Encoder only once at startup."""
    _model = None
    _encoder = None

    @classmethod
    def load_assets(cls) -> None:
        """Loads serialized model and encoder if not already cached in memory."""
        if cls._model is None:
            if os.path.exists(MODEL_PATH):
                cls._model = joblib.load(MODEL_PATH)
                print(f"[ModelLoader] RF model loaded successfully from {MODEL_PATH}")
            else:
                print(f"[ModelLoader] Warning: RF model not found at {MODEL_PATH}")
                
        if cls._encoder is None:
            if os.path.exists(ENCODER_PATH):
                cls._encoder = joblib.load(ENCODER_PATH)
                print(f"[ModelLoader] Label encoder loaded successfully from {ENCODER_PATH}")
            else:
                print(f"[ModelLoader] Warning: Label encoder not found at {ENCODER_PATH}")

    @classmethod
    def get_model(cls):
        """Returns loaded model instance."""
        if cls._model is None:
            cls.load_assets()
        return cls._model

    @classmethod
    def get_encoder(cls):
        """Returns loaded label encoder instance."""
        if cls._encoder is None:
            cls.load_assets()
        return cls._encoder

def predict_quality(ph: float, tds: float, temperature: float, turbidity: float) -> Tuple[str, float]:
    """
    Exposes reusable prediction function.
    Returns:
        Tuple[str, float]: Predicted water quality class and the confidence score.
    """
    model = ModelLoader.get_model()
    encoder = ModelLoader.get_encoder()

    if model is None or encoder is None:
        # Fallback baseline classification rules if model files aren't found
        if not (6.5 <= ph <= 8.5) or tds > 500 or turbidity > 5.0:
            return "Dangerous", 0.90
        return "Excellent", 0.95

    # Run inference using structured DataFrame to avoid feature-name warnings
    features = pd.DataFrame(
        [[ph, tds, temperature, turbidity]], 
        columns=["ph", "tds", "temperature", "turbidity"]
    )
    pred_encoded = model.predict(features)[0]
    probabilities = model.predict_proba(features)[0]
    
    pred_class = encoder.inverse_transform([pred_encoded])[0]
    confidence = float(probabilities[pred_encoded])

    return pred_class, confidence

