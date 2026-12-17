export interface TelemetryAlert {
  id: string;
  sensor_id: string;
  parameter: string;
  value: number;
  threshold_limit: string;
  severity: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  is_resolved: boolean;
  is_synthetic?: boolean;
}
