import { SystemProvider } from './SystemProvider';
import { SystemStatus } from '../types/system';

export class SimulatorSystemProvider implements SystemProvider {
  async getSystemStatus(): Promise<SystemStatus> {
    return {
      backend: 'offline', // Local simulation is explicitly offline for network tests
      mlModel: 'online',
      database: 'offline',
      predictionService: 'online',
      overallHealth: 'yellow' // Yellow represents local simulation mode active
    };
  }
}
export default SimulatorSystemProvider;
