import { PredictionProvider } from './PredictionProvider';
import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';
import { apiClient } from '../services/apiClient';

interface PredictionApiResponse {
  predictionId: string;
  sensorId?: string;
  qualityClass: string;
  confidence: number;
  wqi: number;
  status: 'Safe' | 'Contaminated';
  reasons: string[];
  risks: string[];
  recommendations: string[];
  modelVersion: string;
  isSynthetic: boolean;
  createdAt: string;
}

export class ApiPredictionProvider implements PredictionProvider {
  async getPrediction(reading: SensorReading): Promise<PredictionResult> {
    const response = await apiClient.post<PredictionApiResponse>('/api/v1/prediction/', {
      ph: reading.ph,
      tds: reading.tds,
      temperature: reading.temperature,
      turbidity: reading.turbidity,
      sensorId: reading.sensor_id,
      isSynthetic: reading.is_synthetic ?? false
    });
    const data = response.data;
    if (
      !data.predictionId ||
      typeof data.wqi !== 'number' ||
      typeof data.confidence !== 'number' ||
      !Array.isArray(data.reasons) ||
      !Array.isArray(data.risks) ||
      !Array.isArray(data.recommendations)
    ) {
      throw new Error('The backend returned an incomplete prediction response.');
    }

    return {
      prediction_id: data.predictionId,
      sensor_id: data.sensorId,
      water_quality: data.qualityClass,
      confidence: data.confidence,
      water_quality_index: data.wqi,
      status: data.status,
      reasons: data.reasons,
      possible_health_risks: data.risks,
      recommendations: data.recommendations,
      timestamp: data.createdAt,
      modelVersion: data.modelVersion,
      is_synthetic: data.isSynthetic
    };
  }
}

export default ApiPredictionProvider;
