export interface SensorReading {
  id?: string;
  ph: number;
  tds: number;
  temperature: number;
  turbidity: number;
  sensor_id: string;
  timestamp: string;
  is_synthetic?: boolean;
  water_quality?: string;
  quality_class?: string;
  water_quality_index?: number;
  confidence?: number;
  status?: string;
  reasons?: string[];
  possible_health_risks?: string[];
  recommendations?: string[];
}

export type SensorMode = 'simulation' | 'demo' | 'live' | 'replay';
