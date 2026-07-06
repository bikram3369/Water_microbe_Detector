import axios from 'axios';
import { AlertProvider } from './AlertProvider';
import { TelemetryAlert } from '../types/alert';

const API_BASE = 'http://localhost:8000';

export class ApiAlertProvider implements AlertProvider {
  async getAlerts(sensorId: string = 'esp32_device_001'): Promise<TelemetryAlert[]> {
    const response = await axios.get(`${API_BASE}/api/v1/alerts/`);
    if (Array.isArray(response.data)) {
      return response.data.map((item: any) => ({
        id: item.id,
        sensor_id: item.sensor_id || sensorId,
        parameter: item.parameter,
        value: item.value,
        threshold_limit: item.threshold_limit,
        severity: item.severity,
        message: item.message,
        timestamp: item.timestamp || new Date().toISOString(),
        is_resolved: item.is_resolved
      }));
    }
    return [];
  }
}
export default ApiAlertProvider;
