import axios from 'axios';
import { SystemProvider } from './SystemProvider';
import { SystemStatus } from '../types/system';
import { apiClient } from '../services/apiClient';

interface ReadinessResponse {
  status: string;
  dependencies?: {
    database?: string;
    prediction_model?: string;
  };
}

export class ApiSystemProvider implements SystemProvider {
  async getSystemStatus(): Promise<SystemStatus> {
    try {
      const response = await apiClient.get<ReadinessResponse>('/ready');
      const databaseReady = response.data.dependencies?.database === 'ready';
      const modelReady = response.data.dependencies?.prediction_model === 'ready';
      return {
        backend: 'online',
        mlModel: modelReady ? 'online' : 'offline',
        database: databaseReady ? 'online' : 'offline',
        predictionService: modelReady ? 'online' : 'offline',
        overallHealth: databaseReady && modelReady ? 'green' : 'yellow'
      };
    } catch (error) {
      const dependencies = axios.isAxiosError(error)
        ? (error.response?.data as ReadinessResponse | undefined)?.dependencies
        : undefined;
      const backendOnline = axios.isAxiosError(error) && !!error.response;
      const databaseReady = dependencies?.database === 'ready';
      const modelReady = dependencies?.prediction_model === 'ready';
      return {
        backend: backendOnline ? 'online' : 'offline',
        mlModel: modelReady ? 'online' : 'offline',
        database: databaseReady ? 'online' : 'offline',
        predictionService: modelReady ? 'online' : 'offline',
        overallHealth: backendOnline && databaseReady && modelReady ? 'green' : 'red'
      };
    }
  }
}

export default ApiSystemProvider;
