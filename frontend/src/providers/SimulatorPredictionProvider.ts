import { PredictionProvider } from './PredictionProvider';
import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';

export class SimulatorPredictionProvider implements PredictionProvider {
  async getPrediction(reading: SensorReading): Promise<PredictionResult> {
    const { ph, tds, temperature, turbidity } = reading;
    
    let wqi = 100;
    const reasons: string[] = [];
    const risks: string[] = [];
    const recs: string[] = [];

    // pH checks
    if (ph < 6.5) {
      wqi -= 20;
      reasons.push('pH level below BIS limit (6.5)');
      risks.push('Acidic water: Corrosive, may cause skin irritation or digestive discomfort.');
      recs.push('Low pH: Pass water through an alkaline filter or neutralizer.');
    } else if (ph > 8.5) {
      wqi -= 15;
      reasons.push('pH level exceeds BIS limit (8.5)');
      risks.push('Alkaline water: Bitter taste, can cause scale build-up in pipes.');
      recs.push('High pH: Use carbon dioxide treatment or food-grade acids.');
    }

    // TDS checks
    if (tds > 500) {
      wqi -= 35;
      reasons.push('TDS level exceeds standard limit (500 ppm)');
      risks.push('High TDS: Mineral accumulation, hard water scale, potential kidney strain.');
      recs.push('High TDS: Use Reverse Osmosis (RO) filtration or demineralizer.');
    } else if (tds > 300) {
      wqi -= 10;
    }

    // Turbidity checks
    if (turbidity > 5.0) {
      wqi -= 30;
      reasons.push('Turbidity level exceeds standard limit (5.0 NTU)');
      risks.push('High Turbidity: Suspended particles shield pathogens, increasing gastrointestinal risk.');
      recs.push('High Turbidity: Filter through a sediment cartridge and boil before consumption.');
    } else if (turbidity > 1.5) {
      wqi -= 5;
    }

    // Temperature checks
    if (temperature > 30.0) {
      wqi -= 10;
      reasons.push('Temperature exceeds recommended storage limit (30°C)');
      risks.push('High Temperature: Accelerates micro-organism growth.');
      recs.push('High Temperature: Store in shaded, thermal-insulated tanks.');
    }

    wqi = Math.max(0, Math.min(100, wqi));

    let water_quality = 'Excellent';
    let status: 'Safe' | 'Contaminated' = 'Safe';
    if (wqi < 40) {
      water_quality = 'Dangerous';
      status = 'Contaminated';
    } else if (wqi < 60) {
      water_quality = 'Poor';
      status = 'Contaminated';
    } else if (wqi < 75) {
      water_quality = 'Moderate';
      status = 'Safe';
    } else if (wqi < 90) {
      water_quality = 'Good';
      status = 'Safe';
    }

    if (recs.length === 0) {
      recs.push('Safe Water: All parameters lie within normal thresholds.');
    }

    return {
      water_quality,
      confidence: 0.98,
      water_quality_index: wqi,
      status,
      reasons,
      possible_health_risks: risks,
      recommendations: recs,
      timestamp: new Date().toISOString(),
      modelVersion: 'v1.0.0 (Local Simulated Random Forest)'
    };
  }
}
export default SimulatorPredictionProvider;
