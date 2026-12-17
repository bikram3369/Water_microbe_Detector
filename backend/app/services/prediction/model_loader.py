import os
from typing import Any, Tuple

import joblib
import pandas as pd

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
MODEL_PATH = os.path.join(BASE_DIR, "ml", "saved_models", "water_quality_model.joblib")
ENCODER_PATH = os.path.join(BASE_DIR, "ml", "saved_models", "label_encoder.joblib")


class ModelUnavailableError(RuntimeError):
    """Raised when the trained classifier or its label encoder is unavailable."""


class ModelLoader:
    """Caches the trained classifier and label encoder."""

    _model: Any = None
    _encoder: Any = None

    @classmethod
    def load_assets(cls) -> None:
        if cls._model is None:
            if not os.path.isfile(MODEL_PATH):
                raise ModelUnavailableError(f"Trained model not found: {MODEL_PATH}")
            cls._model = joblib.load(MODEL_PATH)

        if cls._encoder is None:
            if not os.path.isfile(ENCODER_PATH):
                cls._model = None
                raise ModelUnavailableError(f"Model label encoder not found: {ENCODER_PATH}")
            cls._encoder = joblib.load(ENCODER_PATH)

    @classmethod
    def get_model(cls) -> Any:
        if cls._model is None:
            cls.load_assets()
        return cls._model

    @classmethod
    def get_encoder(cls) -> Any:
        if cls._encoder is None:
            cls.load_assets()
        return cls._encoder


def predict_quality(ph: float, tds: float, temperature: float, turbidity: float) -> Tuple[str, float]:
    """Return the trained model's quality class and its predicted probability."""
    model = ModelLoader.get_model()
    encoder = ModelLoader.get_encoder()
    if model is None or encoder is None:
        raise ModelUnavailableError("The trained classifier is not available.")

    features = pd.DataFrame(
        [[ph, tds, temperature, turbidity]],
        columns=["ph", "tds", "temperature", "turbidity"],
    )
    pred_encoded = model.predict(features)[0]
    class_index = list(model.classes_).index(pred_encoded)
    probabilities = model.predict_proba(features)[0]
    pred_class = encoder.inverse_transform([pred_encoded])[0]
    return str(pred_class), float(probabilities[class_index])
