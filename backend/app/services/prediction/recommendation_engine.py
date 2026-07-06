from typing import List

class RecommendationEngine:
    """Evaluates telemetry parameters and issues corrective water purification/treatment suggestions."""
    
    @staticmethod
    def get_recommendations(ph: float, tds: float, temperature: float, turbidity: float) -> List[str]:
        """
        Analyzes parameters and generates a list of action items.
        """
        recommendations = []

        # 1. pH limits
        if ph < 6.5:
            recommendations.append("Low pH: Water is acidic. Add alkaline filters or pH boosters. Not recommended for drinking.")
        elif ph > 8.5:
            recommendations.append("High pH: Water is highly alkaline. Neutralize using citric/acidic treatment. Not recommended for drinking.")

        # 2. TDS limits
        if tds > 500:
            recommendations.append("High TDS: Total dissolved solids exceed safe levels. Recommend RO (Reverse Osmosis) filtration or demineralization.")
        elif tds > 300:
            recommendations.append("Moderate TDS: Consider carbon filtration to improve taste profile.")

        # 3. Turbidity limits
        if turbidity > 5.0:
            recommendations.append("High Turbidity: Heavy suspended particles detected. Boil water before drinking and pass through a fine sediment filter.")
        elif turbidity > 2.0:
            recommendations.append("Mild Turbidity: Utilize standard micron filtration to clarify liquid.")

        # 4. Temperature limits
        if temperature > 30.0:
            recommendations.append("High Temperature: Store water in a cool environment or thermal tanks to prevent biological scaling.")

        # 5. Default case
        if not recommendations:
            recommendations.append("Safe Water: All sensor parameters lie within standard guidelines. Suitable for drinking.")

        return recommendations
