import { SensorProvider } from './SensorProvider';
import { SensorReading } from '../types/sensor';
import { sensorSimulator } from '../simulation/sensorSimulator';
import { SimulatorPredictionProvider } from './SimulatorPredictionProvider';

export class SimulatorSensorProvider implements SensorProvider {
  private readonly predictionProvider = new SimulatorPredictionProvider();

  async getLatestReading(sensorId: string = 'esp32_device_001'): Promise<SensorReading> {
    return { ...sensorSimulator.getCurrentReading(sensorId), is_synthetic: true };
  }

  async getHistoricalReadings(sensorId: string = 'esp32_device_001', limit: number = 10): Promise<SensorReading[]> {
    const readings = sensorSimulator.getHistoricalReadings(limit, sensorId);
    return Promise.all(readings.map(async (reading) => {
      const prediction = await this.predictionProvider.getPrediction(reading);
      return {
        ...reading,
        is_synthetic: true,
        quality_class: prediction.water_quality,
        water_quality_index: prediction.water_quality_index,
        confidence: prediction.confidence,
        status: prediction.status,
        reasons: prediction.reasons,
        possible_health_risks: prediction.possible_health_risks,
        recommendations: prediction.recommendations
      };
    }));
  }
}
