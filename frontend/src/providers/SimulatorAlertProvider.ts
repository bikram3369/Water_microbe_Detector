import { AlertProvider } from './AlertProvider';
import { TelemetryAlert } from '../types/alert';
import { sensorSimulator } from '../simulation/sensorSimulator';

export class SimulatorAlertProvider implements AlertProvider {
  async getAlerts(sensorId: string = 'esp32_device_001'): Promise<TelemetryAlert[]> {
    const reading = sensorSimulator.getCurrentReading(sensorId);
    const alerts: TelemetryAlert[] = [];
    const now = new Date().toISOString();

    if (reading.ph < 6.5 || reading.ph > 8.5) {
      alerts.push({
        id: 'alert_sim_ph',
        sensor_id: sensorId,
        parameter: 'pH Balance',
        value: reading.ph,
        threshold_limit: '6.5 - 8.5',
        severity: reading.ph < 5.5 || reading.ph > 9.5 ? 'critical' : 'warning',
        message: `pH deviation detected: ${reading.ph} pH`,
        timestamp: now,
        is_resolved: false
      });
    }

    if (reading.tds > 500) {
      alerts.push({
        id: 'alert_sim_tds',
        sensor_id: sensorId,
        parameter: 'Total Dissolved Solids',
        value: reading.tds,
        threshold_limit: '<= 500 ppm',
        severity: 'critical',
        message: `High concentration of dissolved minerals: ${reading.tds} ppm`,
        timestamp: now,
        is_resolved: false
      });
    }

    if (reading.turbidity > 5.0) {
      alerts.push({
        id: 'alert_sim_turb',
        sensor_id: sensorId,
        parameter: 'Turbidity',
        value: reading.turbidity,
        threshold_limit: '<= 5.0 NTU',
        severity: 'critical',
        message: `Elevated turbidity readings observed: ${reading.turbidity} NTU`,
        timestamp: now,
        is_resolved: false
      });
    }

    // Default info alert if all parameters are safe
    if (alerts.length === 0) {
      alerts.push({
        id: 'alert_sim_info',
        sensor_id: sensorId,
        parameter: 'System Monitor',
        value: 100.0,
        threshold_limit: 'N/A',
        severity: 'info',
        message: 'All monitored nodes operating within standard limits.',
        timestamp: now,
        is_resolved: true
      });
    }

    return alerts;
  }
}
export default SimulatorAlertProvider;
