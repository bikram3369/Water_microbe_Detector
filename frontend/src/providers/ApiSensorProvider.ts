import { SensorProvider } from './SensorProvider';
import { SensorReading } from '../types/sensor';
import { apiClient } from '../services/apiClient';

interface SensorApiReading {
  id: string;
  ph: number;
  tds: number;
  temperature: number;
  turbidity: number;
  sensorId?: string;
  sensor_id?: string;
  timestamp: string;
  isSynthetic?: boolean;
  water_quality?: string;
  qualityClass?: string;
  confidence?: number;
  wqi?: number;
  status?: string;
  reasons?: string[];
  risks?: string[];
  recommendations?: string[];
}

interface SensorHistoryApiResponse {
  items: SensorApiReading[];
}

export class ApiSensorProvider implements SensorProvider {
  constructor(private readonly isSynthetic = false) {}

  private get basePath(): string {
    return this.isSynthetic ? '/api/v1/sensor/synthetic' : '/api/v1/sensor';
  }

  private mapReading(item: SensorApiReading, fallbackSensorId: string): SensorReading {
    return {
      id: item.id,
      ph: item.ph,
      tds: item.tds,
      temperature: item.temperature,
      turbidity: item.turbidity,
      sensor_id: item.sensorId || item.sensor_id || fallbackSensorId,
      timestamp: item.timestamp,
      is_synthetic: item.isSynthetic ?? this.isSynthetic,
      water_quality: item.water_quality,
      quality_class: item.qualityClass,
      water_quality_index: item.wqi,
      confidence: item.confidence,
      status: item.status,
      reasons: item.reasons,
      possible_health_risks: item.risks,
      recommendations: item.recommendations
    };
  }

  async getLatestReading(sensorId = 'esp32_device_001'): Promise<SensorReading> {
    const response = await apiClient.get<SensorApiReading>(`${this.basePath}/latest`, {
      params: { sensorId }
    });
    return this.mapReading(response.data, sensorId);
  }

  async getHistoricalReadings(sensorId = 'esp32_device_001', limit = 10): Promise<SensorReading[]> {
    const response = await apiClient.get<SensorHistoryApiResponse>(`${this.basePath}/history`, {
      params: { sensorId, page: 1, limit }
    });
    if (!Array.isArray(response.data.items)) {
      throw new Error('The backend returned an invalid telemetry history response.');
    }
    return response.data.items.map((item) => this.mapReading(item, sensorId));
  }
}

export default ApiSensorProvider;
