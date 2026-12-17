import { TelemetryAlert } from '../types/alert';

const STORAGE_KEY = 'pathowatch_alerts_history';

export interface AlertHistoryItem extends TelemetryAlert {
  status_state: 'active' | 'acknowledged' | 'resolved';
  acknowledged_by?: string;
  resolved_at?: string;
}

export const alertsService = {
  /**
   * Gets the entire alert history list from local storage.
   */
  getAlertHistory(): AlertHistoryItem[] {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      const initial = this.generateSampleAlerts();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse alerts history:', e);
      return [];
    }
  },

  /**
   * Saves the alert list to local storage.
   */
  saveAlertHistory(alerts: AlertHistoryItem[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
  },

  /**
   * Merges incoming live alerts into the persisted history.
   * Keeps existing items intact, only adding new ones or updating resolved status.
   */
  syncLiveAlerts(liveAlerts: TelemetryAlert[]): AlertHistoryItem[] {
    const history = this.getAlertHistory();
    let updated = false;

    liveAlerts.forEach(live => {
      const existsIndex = history.findIndex(h => h.id === live.id || (h.parameter === live.parameter && Math.abs(new Date(h.timestamp).getTime() - new Date(live.timestamp).getTime()) < 10000));
      
      if (existsIndex === -1) {
        // Add new alert
        const newItem: AlertHistoryItem = {
          ...live,
          status_state: live.is_resolved ? 'resolved' : 'active',
          acknowledged_by: undefined
        };
        history.unshift(newItem);
        updated = true;
      } else {
        // Sync resolved state from simulator/live source if changed
        const current = history[existsIndex];
        if (live.is_resolved && current.status_state !== 'resolved') {
          current.status_state = 'resolved';
          current.is_resolved = true;
          current.resolved_at = new Date().toISOString();
          updated = true;
        }
      }
    });

    // Limit history length to 50 items for local simulation
    const trimmed = history.slice(0, 50);
    if (updated || history.length !== trimmed.length) {
      this.saveAlertHistory(trimmed);
    }
    return trimmed;
  },

  /**
   * Transition alert state: acknowledge.
   */
  acknowledgeAlert(id: string, adminName: string = 'Admin Operator'): AlertHistoryItem[] {
    const all = this.getAlertHistory();
    const updated = all.map(a => {
      if (a.id === id) {
        return {
          ...a,
          status_state: 'acknowledged' as const,
          acknowledged_by: adminName
        };
      }
      return a;
    });
    this.saveAlertHistory(updated);
    return updated;
  },

  /**
   * Transition alert state: resolve.
   */
  resolveAlert(id: string): AlertHistoryItem[] {
    const all = this.getAlertHistory();
    const updated = all.map(a => {
      if (a.id === id) {
        return {
          ...a,
          status_state: 'resolved' as const,
          is_resolved: true,
          resolved_at: new Date().toISOString()
        };
      }
      return a;
    });
    this.saveAlertHistory(updated);
    return updated;
  },

  /**
   * Transition alert state: reopen.
   */
  reopenAlert(id: string): AlertHistoryItem[] {
    const all = this.getAlertHistory();
    const updated = all.map(a => {
      if (a.id === id) {
        return {
          ...a,
          status_state: 'active' as const,
          is_resolved: false,
          acknowledged_by: undefined,
          resolved_at: undefined
        };
      }
      return a;
    });
    this.saveAlertHistory(updated);
    return updated;
  },

  /**
   * Deletes an alert from local history.
   */
  deleteAlert(id: string): AlertHistoryItem[] {
    const all = this.getAlertHistory();
    const filtered = all.filter(a => a.id !== id);
    this.saveAlertHistory(filtered);
    return filtered;
  },

  /**
   * Generates mock alert history to populate dashboard.
   */
  generateSampleAlerts(): AlertHistoryItem[] {
    const now = new Date();
    
    return [
      {
        id: 'alert_ph_1',
        sensor_id: 'esp32_device_001',
        parameter: 'pH Balance',
        value: 5.4,
        threshold_limit: '6.5 - 8.5',
        severity: 'critical',
        message: 'Acidic water detected: 5.4 pH',
        timestamp: new Date(now.getTime() - 1000 * 60 * 30).toISOString(), // 30m ago
        is_resolved: false,
        status_state: 'active'
      },
      {
        id: 'alert_tds_1',
        sensor_id: 'esp32_device_001',
        parameter: 'Total Dissolved Solids',
        value: 650,
        threshold_limit: '<= 500 ppm',
        severity: 'critical',
        message: 'High concentration of dissolved minerals: 650 ppm',
        timestamp: new Date(now.getTime() - 1000 * 60 * 120).toISOString(), // 2h ago
        is_resolved: false,
        status_state: 'acknowledged',
        acknowledged_by: 'Nikhil R.'
      },
      {
        id: 'alert_turb_1',
        sensor_id: 'esp32_device_001',
        parameter: 'Turbidity',
        value: 4.2,
        threshold_limit: '<= 1.0 NTU',
        severity: 'warning',
        message: 'Turbidity above standard limit: 4.2 NTU',
        timestamp: new Date(now.getTime() - 1000 * 60 * 480).toISOString(), // 8h ago
        is_resolved: true,
        status_state: 'resolved',
        resolved_at: new Date(now.getTime() - 1000 * 60 * 300).toISOString()
      },
      {
        id: 'alert_temp_1',
        sensor_id: 'esp32_device_001',
        parameter: 'Temperature',
        value: 32.5,
        threshold_limit: '<= 25.0 C',
        severity: 'warning',
        message: 'Elevated water temp: 32.5 C',
        timestamp: new Date(now.getTime() - 1000 * 60 * 1440).toISOString(), // 1d ago
        is_resolved: true,
        status_state: 'resolved',
        resolved_at: new Date(now.getTime() - 1000 * 60 * 1200).toISOString()
      }
    ];
  }
};
export default alertsService;
