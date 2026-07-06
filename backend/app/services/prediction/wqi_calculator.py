from typing import Dict, Any

class WQICalculator:
    """Calculates the Water Quality Index (0-100) using parameter weights."""
    
    # Default configuration parameters
    DEFAULTS = {
        "weights": {
            "ph": 0.25,
            "tds": 0.30,
            "temperature": 0.15,
            "turbidity": 0.30
        },
        "ideals": {
            "ph": 7.0,
            "tds": 50.0,
            "temperature": 20.0,
            "turbidity": 0.0
        },
        "denominators": {
            "ph": 3.5,          # Max acceptable deviation from 7 (e.g. 3.5 or 10.5)
            "tds": 950.0,        # Scale range from 50 to 1000 ppm
            "temperature": 25.0, # Scale range from 20 to 45 C
            "turbidity": 80.0    # Scale range from 0 to 80 NTU
        }
    }

    @classmethod
    def calculate(cls, ph: float, tds: float, temperature: float, turbidity: float) -> float:
        """
        Calculates WQI score between 0.0 and 100.0.
        Formula: sum(weight_i * quality_rating_i)
        """
        weights = cls.DEFAULTS["weights"]
        ideals = cls.DEFAULTS["ideals"]
        denoms = cls.DEFAULTS["denominators"]

        # 1. pH quality rating
        ph_dev = abs(ph - ideals["ph"])
        q_ph = 100.0 * (1.0 - min(1.0, ph_dev / denoms["ph"]))

        # 2. TDS quality rating
        tds_dev = max(0.0, tds - ideals["tds"])
        q_tds = 100.0 * (1.0 - min(1.0, tds_dev / denoms["tds"]))

        # 3. Temperature quality rating
        temp_dev = max(0.0, temperature - ideals["temperature"])
        q_temp = 100.0 * (1.0 - min(1.0, temp_dev / denoms["temperature"]))

        # 4. Turbidity quality rating
        turb_dev = max(0.0, turbidity - ideals["turbidity"])
        q_turb = 100.0 * (1.0 - min(1.0, turb_dev / denoms["turbidity"]))

        # Compute weighted sum
        wqi = (
            weights["ph"] * q_ph +
            weights["tds"] * q_tds +
            weights["temperature"] * q_temp +
            weights["turbidity"] * q_turb
        )

        return round(max(0.0, min(100.0, wqi)), 1)
