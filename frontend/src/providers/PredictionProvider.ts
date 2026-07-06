import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';

export interface PredictionProvider {
  getPrediction(reading: SensorReading): Promise<PredictionResult>;
}
