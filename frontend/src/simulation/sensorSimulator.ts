import { SensorReading } from '../types/sensor';
import { noiseGenerator } from './noiseGenerator';
import { eventEngine } from './eventEngine';

export const sensorSimulator = {
  /**
   * Generates a single, realistic telemetry reading incorporating noise and active event offsets.
   */
  getCurrentReading(sensorId: string = 'esp32_device_001'): SensorReading {
    const scenario = eventEngine.getCurrentScenario();
    const mods = eventEngine.getModifiers(scenario);

    // Baseline parameters
    const basePh = 7.35;
    const baseTds = 150.0;
    const baseTemp = 22.4;
    const baseTurb = 1.05;

    // Apply continuous drifts
    let ph = noiseGenerator.generateDrift(basePh, 90000, 0.15) + mods.phOffset;
    let tds = noiseGenerator.generateDrift(baseTds, 180000, 15.0) + mods.tdsOffset;
    let temp = noiseGenerator.generateDrift(baseTemp, 120000, 1.2) + mods.tempOffset;
    let turb = noiseGenerator.generateDrift(baseTurb, 60000, 0.08) + mods.turbOffset;

    // Apply micro noise
    ph = Number(noiseGenerator.addNoise(ph, 0.02).toFixed(2));
    tds = Number(noiseGenerator.addNoise(tds, 2.5).toFixed(1));
    temp = Number(noiseGenerator.addNoise(temp, 0.15).toFixed(1));
    turb = Number(noiseGenerator.addNoise(turb, 0.03).toFixed(2));

    // Bounds clamps
    ph = Math.max(0, Math.min(14, ph));
    tds = Math.max(0, tds);
    temp = Math.max(0, temp);
    turb = Math.max(0, turb);

    return {
      ph,
      tds,
      temperature: temp,
      turbidity: turb,
      sensor_id: sensorId,
      timestamp: new Date().toISOString()
    };
  },

  /**
   * Generates a list of historical readings simulating backlogged logs.
   */
  getHistoricalReadings(limit: number = 10, sensorId: string = 'esp32_device_001'): SensorReading[] {
    const now = Date.now();
    const readings: SensorReading[] = [];

    for (let i = 0; i < limit; i++) {
      const timeOffsetMs = i * 15 * 60 * 1000; // 15-minute segments
      const mockTime = now - timeOffsetMs;

      // Make past scenarios stable
      const basePh = 7.32 + Math.sin(i * 0.5) * 0.1;
      const baseTds = 145.0 + i * 2.5;
      const baseTemp = 21.8 + Math.cos(i * 0.3) * 0.5;
      const baseTurb = 1.0 + Math.sin(i * 0.8) * 0.15;

      readings.push({
        ph: Number(basePh.toFixed(2)),
        tds: Number(baseTds.toFixed(1)),
        temperature: Number(baseTemp.toFixed(1)),
        turbidity: Number(baseTurb.toFixed(2)),
        sensor_id: sensorId,
        timestamp: new Date(mockTime).toISOString()
      });
    }

    return readings;
  }
};
export default sensorSimulator;
