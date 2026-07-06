export interface SystemStatus {
  backend: 'online' | 'offline';
  mlModel: 'online' | 'offline';
  database: 'online' | 'offline';
  predictionService: 'online' | 'offline';
  overallHealth: 'green' | 'yellow' | 'red';
}
