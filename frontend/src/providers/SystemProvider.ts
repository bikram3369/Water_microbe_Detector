import { SystemStatus } from '../types/system';

export interface SystemProvider {
  getSystemStatus(): Promise<SystemStatus>;
}
