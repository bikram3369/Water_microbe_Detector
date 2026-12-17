import { SensorProvider } from '../providers/SensorProvider';
import { PredictionProvider } from '../providers/PredictionProvider';
import { AlertProvider } from '../providers/AlertProvider';
import { SystemProvider } from '../providers/SystemProvider';
import { DashboardPayload } from '../types/dashboard';

export const dashboardService = {
  /**
   * Orchestrates multi-provider telemetry queries to output a unified dashboard payload.
   * Follows Dependency Inversion Principle (DIP) by depending only on Provider interfaces.
   */
  async getDashboardData(
    sensorProvider: SensorProvider,
    predictionProvider: PredictionProvider,
    alertProvider: AlertProvider,
    systemProvider: SystemProvider,
    sensorId: string = 'esp32_device_001',
    isSynthetic: boolean = false
  ): Promise<DashboardPayload> {
    const sensors = await sensorProvider.getLatestReading(sensorId);
    const history = await sensorProvider.getHistoricalReadings(sensorId, 10);
    const prediction = await predictionProvider.getPrediction(sensors);
    const alerts = await alertProvider.getAlerts(sensorId, isSynthetic);
    const systemStatus = await systemProvider.getSystemStatus();

    return {
      sensors,
      history,
      prediction,
      alerts,
      systemStatus
    };
  }
};
export default dashboardService;
