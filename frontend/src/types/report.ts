import { SensorReading } from './sensor';
import { PredictionResult } from './prediction';
import { SystemStatus } from './system';

export interface ReportMetadata {
  generatedTime: string;
  sensorMode: SensorMode;
  deviceId: string;
  reportId: string;
  timeRange: 'latest' | 'hour' | 'today' | 'week' | 'month' | 'custom';
  startDate?: string;
  endDate?: string;
}

export interface ReportDataSummary {
  avgWqi: number;
  maxWqi: number;
  minWqi: number;
  safePercentage: number;
  totalSamples: number;
  criticalAlertCount: number | null;
  warningAlertCount: number | null;
}

export interface WaterQualityReport {
  metadata: ReportMetadata;
  summary: ReportDataSummary;
  sensorReadings: SensorReading[];
  latestReading: SensorReading;
  prediction: PredictionResult;
  systemStatus: SystemStatus;
}
import { SensorMode } from './sensor';

