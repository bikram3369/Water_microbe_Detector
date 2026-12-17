import { AlertProvider } from './AlertProvider';
import { TelemetryAlert } from '../types/alert';
import { apiClient } from '../services/apiClient';

export class ApiAlertProvider implements AlertProvider {
  async getAlerts(sensorId = 'esp32_device_001', isSynthetic = false): Promise<TelemetryAlert[]> {
    const response = await apiClient.get<TelemetryAlert[]>('/api/v1/alerts/', {
      params: { sensorId, isSynthetic }
    });
    if (!Array.isArray(response.data)) {
      throw new Error('The backend returned an invalid alerts response.');
    }
    return response.data;
  }
}

export default ApiAlertProvider;
