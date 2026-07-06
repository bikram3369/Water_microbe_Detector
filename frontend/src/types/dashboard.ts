import { SensorReading } from './sensor';
import { PredictionResult } from './prediction';
import { TelemetryAlert } from './alert';
import { SystemStatus } from './system';

export interface DashboardPayload {
  sensors: SensorReading;
  history: SensorReading[];
  prediction: PredictionResult;
  alerts: TelemetryAlert[];
  systemStatus: SystemStatus;
}
