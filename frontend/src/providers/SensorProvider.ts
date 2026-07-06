import { SensorReading } from '../types/sensor';

export interface SensorProvider {
  getLatestReading(sensorId?: string): Promise<SensorReading>;
  getHistoricalReadings(sensorId?: string, limit?: number): Promise<SensorReading[]>;
}
