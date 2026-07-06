from typing import List

class HealthRiskEngine:
    """Evaluates telemetry parameters and issues potential health risks (never claims absolute disease detection)."""

    @staticmethod
    def get_health_risks(ph: float, tds: float, temperature: float, turbidity: float) -> List[str]:
        """
        Analyzes values and outputs list of potential clinical exposures.
        """
        risks = []

        # 1. pH limits
        if ph < 6.5 or ph > 8.5:
            risks.append("Extreme pH levels: Corrosive/harsh water may irritate the digestive system, skin, or mucous membranes.")

        # 2. TDS limits
        if tds > 700:
            risks.append("Very high TDS: Potential metallic taste and possible long-term mineral accumulation/kidney strain issues.")
        elif tds > 500:
            risks.append("High TDS: Unpleasant taste and elevated mineral concentrations.")

        # 3. Turbidity limits
        if turbidity > 10.0:
            risks.append("Very high turbidity: Suspended particles shield pathogens, causing an increased risk of waterborne disease and bacterial contamination.")
        elif turbidity > 5.0:
            risks.append("Elevated turbidity: Increased risk of waterborne contamination due to organic/inorganic suspended solids.")

        # 4. Temperature limits
        if temperature > 35.0:
            risks.append("Extreme temperature: High heat accelerates bacterial propagation, representing an increased chance of rapid microbial growth.")
        elif temperature > 30.0:
            risks.append("Elevated temperature: Promotes biological activity and potential bacterial growth.")

        return risks
