import { TelemetryAlert } from '../types/alert';

export interface AlertProvider {
  getAlerts(sensorId?: string, isSynthetic?: boolean): Promise<TelemetryAlert[]>;
}
