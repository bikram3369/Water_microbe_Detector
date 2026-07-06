#!/usr/bin/env python3
"""
PathoWatch AI - Model Inference Script
Author: PathoWatch AI Core Team
"""

import os
import joblib
import numpy as np

# Path definitions
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "saved_models", "water_quality_model.joblib")

class WaterQualityPredictor:
    def __init__(self):
        self.model = None
        self.load_model()
        
    def load_model(self):
        if os.path.exists(MODEL_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                print(f"Model loaded successfully from {MODEL_PATH}")
            except Exception as e:
                print(f"Error loading model: {e}")
        else:
            print("Warning: Model file not found. Running with baseline rule-based predictor.")

    def predict(self, ph: float, tds: float, temperature: float, turbidity: float) -> dict:
        """
        Predicts water safety.
        Returns:
            dict containing is_safe (bool), confidence (float), and primary risk factors.
        """
        # If model is loaded, use it for prediction
        if self.model is not None:
            features = np.array([[ph, tds, temperature, turbidity]])
            prediction = int(self.model.predict(features)[0])
            probabilities = self.model.predict_proba(features)[0]
            confidence = float(probabilities[prediction])
            is_safe = bool(prediction == 1)
        else:
            # Rule-based fallback
            is_safe = (6.5 <= ph <= 8.5) and (tds <= 500) and (turbidity <= 5.0)
            confidence = 0.85 if is_safe else 0.90
            is_safe = bool(is_safe)
            
        # Deduce anomalies/risks
        anomalies = []
        if ph < 6.5:
            anomalies.append("High Acidity")
        elif ph > 8.5:
            anomalies.append("High Alkalinity")
        if tds > 500:
            anomalies.append("High Total Dissolved Solids")
        if turbidity > 5.0:
            anomalies.append("High Turbidity (Suspended Particles)")
            
        return {
            "is_safe": is_safe,
            "confidence": confidence,
            "anomalies": anomalies,
            "status": "Safe" if is_safe else "Contaminated"
        }

if __name__ == "__main__":
    # Local CLI test
    predictor = WaterQualityPredictor()
    result = predictor.predict(ph=7.2, tds=150.0, temperature=24.5, turbidity=1.2)
    print("Test Safe Sample:", result)
    
    result_unsafe = predictor.predict(ph=5.2, tds=650.0, temperature=28.0, turbidity=8.5)
    print("Test Contaminated Sample:", result_unsafe)
