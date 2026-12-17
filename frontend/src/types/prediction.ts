export interface PredictionResult {
  prediction_id?: string;
  sensor_id?: string;
  water_quality: string; // "Excellent" | "Good" | "Moderate" | "Poor" | "Dangerous"
  confidence: number;
  water_quality_index: number;
  status: 'Safe' | 'Contaminated';
  reasons: string[];
  possible_health_risks: string[];
  recommendations: string[];
  timestamp: string;
  modelVersion: string;
  is_synthetic?: boolean;
}
