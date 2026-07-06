import axios from 'axios';
import { SystemProvider } from './SystemProvider';
import { SystemStatus } from '../types/system';

const API_BASE = 'http://localhost:8000';

export class ApiSystemProvider implements SystemProvider {
  async getSystemStatus(): Promise<SystemStatus> {
    try {
      // Connect to root to verify gateway state
      const response = await axios.get(`${API_BASE}/`, { timeout: 1500 });
      if (response.status === 200) {
        return {
          backend: 'online',
          mlModel: 'online',
          database: 'online',
          predictionService: 'online',
          overallHealth: 'green'
        };
      }
    } catch (e) {
      // Offline fallback status
    }

    return {
      backend: 'offline',
      mlModel: 'offline',
      database: 'offline',
      predictionService: 'offline',
      overallHealth: 'red'
    };
  }
}
export default ApiSystemProvider;
