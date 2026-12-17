import axios from 'axios';
import { SensorMode } from '../types/sensor';
import { apiClient } from './apiClient';

export interface ESP32Status {
  deviceId: string;
  connectionStatus: 'Connected' | 'Disconnected' | 'Waiting' | 'Error';
  firmwareVersion: string;
  wifiStatus: 'Connected' | 'Disconnected' | 'Searching' | 'Unknown' | 'Not applicable';
  signalStrength: string; // e.g. -65 dBm
  lastHeartbeat: string;
  battery: string; // e.g. 94% or USB Powered
  samplingInterval: number; // e.g. 5000 ms
  sensorMode: SensorMode;
}

export interface CalibrationData {
  offset: number;
  slope: number;
  lastCalibrationDate: string;
  status: 'Calibrated' | 'Needs Calibration' | 'Factory Reset';
}

export interface SystemDiagnosticStatus {
  backend: 'online' | 'offline';
  predictionEngine: 'online' | 'offline';
  database: 'online' | 'offline';
  api: 'online' | 'offline';
}

export const esp32StatusService = {
  /**
   * Retrieves status for ESP32 hardware node based on current system mode.
   */
  async getESP32Status(mode: SensorMode): Promise<ESP32Status> {
    if (mode === 'simulation') {
      return {
        deviceId: 'esp32_simulated_node_01',
        connectionStatus: 'Connected',
        firmwareVersion: 'v1.4.2-sim',
        wifiStatus: 'Connected',
        signalStrength: '-42 dBm (Excellent)',
        lastHeartbeat: new Date().toISOString(),
        battery: 'USB Powered',
        samplingInterval: 3000,
        sensorMode: 'simulation',
      };
    }

    try {
      const path = mode === 'demo' ? '/api/v1/sensor/synthetic/latest' : '/api/v1/sensor/latest';
      const response = await apiClient.get(path, { params: { sensorId: mode === 'demo' ? 'synthetic-demo-001' : undefined } });
      const lastHeartbeat = response.data.timestamp;
      const isRecent = Date.now() - new Date(lastHeartbeat).getTime() <= 30_000;

      return {
        deviceId: response.data.sensorId || response.data.sensor_id || (mode === 'demo' ? 'synthetic-demo-001' : 'unknown'),
        connectionStatus: mode === 'demo' ? 'Connected' : isRecent ? 'Connected' : 'Waiting',
        firmwareVersion: 'Not reported by API',
        wifiStatus: mode === 'demo' ? 'Not applicable' : 'Unknown',
        signalStrength: 'Not reported by device',
        lastHeartbeat,
        battery: 'Not reported by device',
        samplingInterval: 10000,
        sensorMode: mode,
      };
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status !== 404 && error.response?.status !== 503) {
        throw error;
      }
      return {
        deviceId: mode === 'demo' ? 'synthetic-demo-001' : 'esp32_device_001',
        connectionStatus: mode === 'demo' ? 'Error' : 'Waiting',
        firmwareVersion: 'Unknown',
        wifiStatus: mode === 'demo' ? 'Not applicable' : 'Unknown',
        signalStrength: 'Not reported by device',
        lastHeartbeat: 'Never',
        battery: 'Not reported by device',
        samplingInterval: 5000,
        sensorMode: mode,
      };
    }
  },

  /**
   * Checks full backend infrastructure diagnostics.
   */
  async checkBackendDiagnostics(mode: SensorMode): Promise<SystemDiagnosticStatus> {
    if (mode === 'simulation' || mode === 'replay') {
      return {
        backend: 'offline',
        predictionEngine: 'offline',
        database: 'offline',
        api: 'offline',
      };
    }

    try {
      const response = await apiClient.get('/ready');
      if (response.status === 200) {
        return {
          backend: 'online',
          predictionEngine: 'online',
          database: 'online',
          api: 'online',
        };
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status !== 503) {
        throw error;
      }
    }

    return {
      backend: 'offline',
      predictionEngine: 'offline',
      database: 'offline',
      api: 'offline',
    };
  },

  /**
   * Retrieves mock/live sensor calibration factors.
   */
  getCalibrationData(): CalibrationData {
    // Calibration settings are stored locally for the demo
    const saved = localStorage.getItem('pathowatch_calibration');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // use default
      }
    }

    return {
      offset: 0.05,
      slope: 1.02,
      lastCalibrationDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toLocaleDateString(), // 12 days ago
      status: 'Calibrated',
    };
  },

  /**
   * Updates calibration offsets.
   */
  saveCalibrationData(data: CalibrationData): void {
    localStorage.setItem('pathowatch_calibration', JSON.stringify(data));
  },
};

export default esp32StatusService;
