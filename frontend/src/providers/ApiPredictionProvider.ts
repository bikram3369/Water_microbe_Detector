import axios from 'axios';
import { PredictionProvider } from './PredictionProvider';
import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';

const API_BASE = 'http://localhost:8000';

export class ApiPredictionProvider implements PredictionProvider {
  async getPrediction(reading: SensorReading): Promise<PredictionResult> {
    const response = await axios.post(`${API_BASE}/api/v1/prediction/`, {
      ph: reading.ph,
      tds: reading.tds,
      temperature: reading.temperature,
      turbidity: reading.turbidity
    });

    const data = response.data;
    
    // Map backend API attributes to our standard prediction structure
    const isSafe = data.is_safe || data.status === 'Safe';
    const wqi = data.water_quality_index !== undefined ? data.water_quality_index : (isSafe ? 92 : 38);
    
    let quality = 'Excellent';
    if (wqi < 40) quality = 'Dangerous';
    else if (wqi < 60) quality = 'Poor';
    else if (wqi < 75) quality = 'Moderate';
    else if (wqi < 90) quality = 'Good';

    return {
      water_quality: data.water_quality || quality,
      confidence: data.confidence || 0.95,
      water_quality_index: wqi,
      status: isSafe ? 'Safe' : 'Contaminated',
      reasons: data.reasons || data.anomalies || [],
      possible_health_risks: data.possible_health_risks || (isSafe ? [] : ['Anomalies detected in parameters']),
      recommendations: data.recommendations || (isSafe ? ['Water is safe for use.'] : ['Verify parameters before use.']),
      timestamp: new Date().toISOString(),
      modelVersion: 'v1.0.0 (Random Forest)'
    };
  }
}
export default ApiPredictionProvider;
