import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';


// ─── Types ────────────────────────────────────────────────────────────────────

export type WaterQuality = 'Excellent' | 'Good' | 'Moderate' | 'Poor' | 'Dangerous' | 'Unknown';
export type ReadingStatus = 'Safe' | 'Warning' | 'Critical' | 'Unknown';
export type SortKey = 'timestamp' | 'ph' | 'tds' | 'temperature' | 'turbidity' | 'wqi' | 'prediction';
export type SortDir = 'asc' | 'desc';
export type PageSize = 25 | 50 | 100;

export interface HistoryRecord {
  id: string;
  timestamp: string;
  ph: number;
  tds: number;
  temperature: number;
  turbidity: number;
  wqi: number | null;
  waterQuality: WaterQuality;
  status: ReadingStatus;
  confidence: number | null;
  recommendations: string[];
  healthRisks: string[];
  sensorId: string;
  /** Reserved for Replay Mode: sequential index for future playback scrubbing */
  replayIndex: number;
}

export interface HistoryFilters {
  search: string;
  waterQuality: WaterQuality | '';
  status: ReadingStatus | '';
  wqiMin: number;
  wqiMax: number;
  dateFrom: string;
  dateTo: string;
}

export interface HistoryOverview {
  totalReadings: number;
  avgWqi: number | null;
  safeReadings: number;
  warningReadings: number;
  criticalReadings: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function statusForQuality(quality: string): ReadingStatus {
  if (quality === 'Excellent' || quality === 'Good') return 'Safe';
  if (quality === 'Moderate' || quality === 'Poor') return 'Warning';
  if (quality === 'Dangerous') return 'Critical';
  return 'Unknown';
}

function waterQualityFor(value: string | undefined): WaterQuality {
  switch (value) {
    case 'Excellent':
    case 'Good':
    case 'Moderate':
    case 'Poor':
    case 'Dangerous':
      return value;
    default:
      return 'Unknown';
  }
}

// ─── Service ──────────────────────────────────────────────────────────────────

export const historyService = {
  /**
   * Converts raw SensorReading[] from the provider into enriched HistoryRecord[].
   * Also optionally merges a current PredictionResult for the latest reading.
   */
  buildRecords(
    readings: SensorReading[],
    currentPrediction: PredictionResult | null
  ): HistoryRecord[] {
    if (readings.length === 0) return [];

    // Sort oldest → newest so replayIndex matches chronological order
    const sorted = [...readings].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    return sorted.map((r, idx) => {
      const isLatest = idx === sorted.length - 1;
      const waterQuality = waterQualityFor(
        r.quality_class ?? (isLatest ? currentPrediction?.water_quality : undefined)
      );

      return {
        id: r.id ?? `hist-${r.sensor_id}-${r.timestamp}`,
        timestamp: r.timestamp,
        ph: r.ph,
        tds: r.tds,
        temperature: r.temperature,
        turbidity: r.turbidity,
        wqi: r.water_quality_index ??
          (isLatest ? currentPrediction?.water_quality_index : undefined) ?? null,
        waterQuality,
        status: statusForQuality(waterQuality),
        confidence: r.confidence ??
          (isLatest ? currentPrediction?.confidence : undefined) ?? null,
        recommendations: r.recommendations ??
          (isLatest ? currentPrediction?.recommendations : undefined) ?? [],
        healthRisks: r.possible_health_risks ??
          (isLatest ? currentPrediction?.possible_health_risks : undefined) ?? [],
        sensorId: r.sensor_id,
        replayIndex: idx, // Replay Mode hook point
      };
    });
  },

  /**
   * Computes overview summary from HistoryRecord[].
   */
  computeOverview(records: HistoryRecord[], sensorMode: string): HistoryOverview & { sensorMode: string } {
    if (records.length === 0) {
      return { totalReadings: 0, avgWqi: null, safeReadings: 0, warningReadings: 0, criticalReadings: 0, sensorMode };
    }
    const total = records.length;
    const readingsWithWqi = records.filter((record) => record.wqi !== null);
    const avgWqi = readingsWithWqi.length
      ? Math.round(readingsWithWqi.reduce((sum, record) => sum + (record.wqi ?? 0), 0) / readingsWithWqi.length)
      : null;
    const safeReadings = records.filter(r => r.status === 'Safe').length;
    const warningReadings = records.filter(r => r.status === 'Warning').length;
    const criticalReadings = records.filter(r => r.status === 'Critical').length;
    return { totalReadings: total, avgWqi, safeReadings, warningReadings, criticalReadings, sensorMode };
  },

  /**
   * Applies filters + search to a records list.
   */
  applyFilters(records: HistoryRecord[], filters: HistoryFilters): HistoryRecord[] {
    let result = [...records];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(r =>
        r.waterQuality.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q) ||
        r.sensorId.toLowerCase().includes(q) ||
        r.ph.toFixed(2).includes(q) ||
        r.tds.toFixed(1).includes(q) ||
        r.timestamp.includes(q)
      );
    }
    if (filters.waterQuality) result = result.filter(r => r.waterQuality === filters.waterQuality);
    if (filters.status) result = result.filter(r => r.status === filters.status);
    if (filters.wqiMin) result = result.filter(r => r.wqi !== null && r.wqi >= filters.wqiMin);
    if (filters.wqiMax) result = result.filter(r => r.wqi !== null && r.wqi <= filters.wqiMax);
    if (filters.dateFrom) result = result.filter(r => new Date(r.timestamp) >= new Date(filters.dateFrom));
    if (filters.dateTo) result = result.filter(r => new Date(r.timestamp) <= new Date(filters.dateTo));

    return result;
  },

  /**
   * Sorts records by a key and direction.
   */
  sortRecords(records: HistoryRecord[], key: SortKey, dir: SortDir): HistoryRecord[] {
    return [...records].sort((a, b) => {
      let cmp = 0;
      switch (key) {
        case 'timestamp': cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(); break;
        case 'ph': cmp = a.ph - b.ph; break;
        case 'tds': cmp = a.tds - b.tds; break;
        case 'temperature': cmp = a.temperature - b.temperature; break;
        case 'turbidity': cmp = a.turbidity - b.turbidity; break;
        case 'wqi': cmp = (a.wqi ?? -1) - (b.wqi ?? -1); break;
        case 'prediction':
          cmp = a.waterQuality.localeCompare(b.waterQuality); break;
      }
      return dir === 'asc' ? cmp : -cmp;
    });
  },

  /**
   * Paginates a records array.
   */
  paginate(records: HistoryRecord[], page: number, pageSize: PageSize): HistoryRecord[] {
    const start = (page - 1) * pageSize;
    return records.slice(start, start + pageSize);
  },

  /**
   * Export to CSV file.
   */
  exportCSV(records: HistoryRecord[]): void {
    const headers = ['Timestamp', 'pH', 'TDS (ppm)', 'Temperature (°C)', 'Turbidity (NTU)', 'WQI', 'Quality', 'Status', 'Confidence'];
    const rows = records.map(r => [
      r.timestamp, r.ph.toFixed(2), r.tds.toFixed(1),
      r.temperature.toFixed(1), r.turbidity.toFixed(2),
      r.wqi ?? '', r.waterQuality, r.status,
      r.confidence === null ? '' : (r.confidence * 100).toFixed(1) + '%'
    ].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `pathowatch_history_${Date.now()}.csv`;
    a.style.visibility = 'hidden';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  },

  /**
   * Export to JSON file.
   */
  exportJSON(records: HistoryRecord[]): void {
    const payload = { records, exportedAt: new Date().toISOString(), totalReadings: records.length };
    const str = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const a = document.createElement('a'); a.href = str;
    a.download = `pathowatch_history_${Date.now()}.json`;
    a.style.visibility = 'hidden';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  },
};
export default historyService;
