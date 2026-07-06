import axios from 'axios';
import { SensorProvider } from './SensorProvider';
import { SensorReading } from '../types/sensor';

const API_BASE = 'http://localhost:8000';

export class ApiSensorProvider implements SensorProvider {
  async getLatestReading(sensorId: string = 'esp32_device_001'): Promise<SensorReading> {
    const response = await axios.get(`${API_BASE}/api/v1/sensor/latest?sensor_id=${sensorId}`);
    return {
      ph: response.data.ph,
      tds: response.data.tds,
      temperature: response.data.temperature,
      turbidity: response.data.turbidity,
      sensor_id: response.data.sensor_id || sensorId,
      timestamp: response.data.timestamp || new Date().toISOString()
    };
  }

  async getHistoricalReadings(sensorId: string = 'esp32_device_001', limit: number = 10): Promise<SensorReading[]> {
    const response = await axios.get(`${API_BASE}/api/v1/sensor/history?sensor_id=${sensorId}&limit=${limit}`);
    if (Array.isArray(response.data)) {
      return response.data.map((item: any) => ({
        ph: item.ph,
        tds: item.tds,
        temperature: item.temperature,
        turbidity: item.turbidity,
        sensor_id: item.sensor_id || sensorId,
        timestamp: item.timestamp || new Date().toISOString()
      }));
    }
    return [];
  }
}
export default ApiSensorProvider;
