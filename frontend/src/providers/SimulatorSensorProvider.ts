import { SensorProvider } from './SensorProvider';
import { SensorReading } from '../types/sensor';
import { sensorSimulator } from '../simulation/sensorSimulator';

export class SimulatorSensorProvider implements SensorProvider {
  async getLatestReading(sensorId: string = 'esp32_device_001'): Promise<SensorReading> {
    return sensorSimulator.getCurrentReading(sensorId);
  }

  async getHistoricalReadings(sensorId: string = 'esp32_device_001', limit: number = 10): Promise<SensorReading[]> {
    return sensorSimulator.getHistoricalReadings(limit, sensorId);
  }
}
