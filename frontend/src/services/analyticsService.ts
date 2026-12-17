import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';
import { TelemetryAlert } from '../types/alert';

export type TimeRange = 'today' | '7d' | '30d' | 'custom';
export type SensorParameter = 'ph' | 'tds' | 'temperature' | 'turbidity';

export interface AnalyticsSummary {
  avgWqi: number;
  avgPh: number;
  avgTds: number;
  avgTemp: number;
  avgTurbidity: number;
  totalPredictions: number;
  safePercentage: number;
  criticalEvents: number;
}

export interface PredictionDistribution {
  Excellent: number;
  Good: number;
  Moderate: number;
  Poor: number;
  Dangerous: number;
}

export interface CorrelationPoint {
  x: number;
  y: number;
}

export interface EnvironmentalEventRecord {
  id: string;
  name: string;
  scenario: string;
  startTime: string;
  duration: string;
  impact: 'Low' | 'Medium' | 'High';
  affectedSensors: string[];
  description: string;
  color: string;
}

export interface InsightItem {
  id: string;
  icon: string;
  text: string;
  type: 'positive' | 'warning' | 'info' | 'critical';
}

export const analyticsService = {
  /**
   * Computes high-level summary statistics from sensor history + predictions.
   */
  computeSummary(
    history: SensorReading[],
    prediction: PredictionResult | null,
    alerts: TelemetryAlert[]
  ): AnalyticsSummary {
    if (history.length === 0) {
      return {
        avgWqi: prediction?.water_quality_index ?? 0,
        avgPh: 0,
        avgTds: 0,
        avgTemp: 0,
        avgTurbidity: 0,
        totalPredictions: prediction ? 1 : 0,
        safePercentage: prediction?.status === 'Safe' ? 100 : 0,
        criticalEvents: alerts.filter(a => a.severity === 'critical').length,
      };
    }

    const n = history.length;
    const avgPh = +(history.reduce((s, r) => s + r.ph, 0) / n).toFixed(2);
    const avgTds = +(history.reduce((s, r) => s + r.tds, 0) / n).toFixed(1);
    const avgTemp = +(history.reduce((s, r) => s + r.temperature, 0) / n).toFixed(1);
    const avgTurbidity = +(history.reduce((s, r) => s + r.turbidity, 0) / n).toFixed(2);

    const wqiValues = history
      .map((reading) => reading.water_quality_index)
      .filter((wqi): wqi is number => typeof wqi === 'number');
    const avgWqi = wqiValues.length
      ? Math.round(wqiValues.reduce((sum, wqi) => sum + wqi, 0) / wqiValues.length)
      : prediction?.water_quality_index ?? 0;
    const evaluated = history.filter((reading) => reading.quality_class);
    const safeCount = evaluated.filter(
      (reading) => reading.quality_class === 'Excellent' || reading.quality_class === 'Good'
    ).length;
    const totalPredictions = evaluated.length || (prediction ? 1 : 0);

    return {
      avgWqi,
      avgPh,
      avgTds,
      avgTemp,
      avgTurbidity,
      totalPredictions,
      safePercentage: totalPredictions
        ? Math.round(((evaluated.length ? safeCount : prediction?.status === 'Safe' ? 1 : 0) / totalPredictions) * 100)
        : 0,
      criticalEvents: alerts.filter(a => a.severity === 'critical').length,
    };
  },

  /**
   * Builds time-series data labels and values for a given parameter.
   */
  buildTimeSeries(
    history: SensorReading[],
    param: SensorParameter
  ): { labels: string[]; values: number[] } {
    if (history.length === 0) {
      return { labels: ['No Data'], values: [0] };
    }
    const sorted = [...history].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    return {
      labels: sorted.map(r =>
        new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      ),
      values: sorted.map(r => +r[param].toFixed(2)),
    };
  },

  /**
   * Counts predictions by water quality category.
   */
  computePredictionDistribution(
    history: SensorReading[],
    currentPrediction: PredictionResult | null
  ): PredictionDistribution {
    const dist: PredictionDistribution = {
      Excellent: 0,
      Good: 0,
      Moderate: 0,
      Poor: 0,
      Dangerous: 0,
    };

    history.forEach(r => {
      const quality = r.quality_class as keyof PredictionDistribution | undefined;
      if (quality && quality in dist) dist[quality]++;
    });

    if (currentPrediction && history.every((reading) => !reading.quality_class)) {
      const q = currentPrediction.water_quality as keyof PredictionDistribution;
      if (dist[q] !== undefined) dist[q]++;
    }

    return dist;
  },

  /**
   * Builds scatter plot data for parameter correlations.
   */
  buildCorrelationData(
    history: SensorReading[],
    xParam: SensorParameter,
    yParam: SensorParameter
  ): CorrelationPoint[] {
    return history.map(r => ({ x: +r[xParam].toFixed(2), y: +r[yParam].toFixed(2) }));
  },

  /**
   * Returns Pearson correlation coefficient between two parameter arrays.
   */
  pearsonCorrelation(xs: number[], ys: number[]): number {
    if (xs.length < 2) return 0;
    const n = xs.length;
    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanY = ys.reduce((a, b) => a + b, 0) / n;
    const num = xs.reduce((s, x, i) => s + (x - meanX) * (ys[i] - meanY), 0);
    const den = Math.sqrt(
      xs.reduce((s, x) => s + Math.pow(x - meanX, 2), 0) *
      ys.reduce((s, y) => s + Math.pow(y - meanY, 2), 0)
    );
    return den === 0 ? 0 : +(num / den).toFixed(3);
  },

  /**
   * Generates mock historical environmental events for the timeline/events panel.
   * In live mode, these would come from the backend event log.
   */
  getEnvironmentalEvents(includeSimulatedEvents = true): EnvironmentalEventRecord[] {
    if (!includeSimulatedEvents) return [];
    const now = Date.now();
    return [
      {
        id: 'evt_1',
        name: 'Heavy Rain',
        scenario: 'heavy_rain',
        startTime: new Date(now - 1000 * 60 * 40).toISOString(),
        duration: '~45 min',
        impact: 'High',
        affectedSensors: ['pH Balance', 'Turbidity', 'TDS'],
        description: 'Heavy precipitation caused rainwater runoff and turbidity spikes.',
        color: 'bg-indigo-500',
      },
      {
        id: 'evt_2',
        name: 'Pipe Corrosion',
        scenario: 'pipe_corrosion',
        startTime: new Date(now - 1000 * 60 * 130).toISOString(),
        duration: '~45 min',
        impact: 'High',
        affectedSensors: ['pH Balance', 'TDS'],
        description: 'Metal leaching from corroded pipe inducing acidic pH shift.',
        color: 'bg-rose-500',
      },
      {
        id: 'evt_3',
        name: 'Mineral Runoff (High TDS)',
        scenario: 'high_tds',
        startTime: new Date(now - 1000 * 60 * 220).toISOString(),
        duration: '~45 min',
        impact: 'Medium',
        affectedSensors: ['TDS'],
        description: 'Agricultural runoff elevated dissolved solids to critical levels.',
        color: 'bg-amber-500',
      },
      {
        id: 'evt_4',
        name: 'Tank Cleaning',
        scenario: 'tank_cleaning',
        startTime: new Date(now - 1000 * 60 * 310).toISOString(),
        duration: '~45 min',
        impact: 'Medium',
        affectedSensors: ['pH Balance', 'Turbidity'],
        description: 'Chlorine/alkaline agent traces detected during scheduled tank maintenance.',
        color: 'bg-teal-500',
      },
      {
        id: 'evt_5',
        name: 'Normal Operations',
        scenario: 'normal',
        startTime: new Date(now - 1000 * 60 * 400).toISOString(),
        duration: 'Ongoing',
        impact: 'Low',
        affectedSensors: [],
        description: 'All parameters operating within standard WHO/BIS boundaries.',
        color: 'bg-emerald-500',
      },
    ];
  },

  /**
   * Generates rule-based textual insights from telemetry data.
   */
  generateInsights(
    summary: AnalyticsSummary,
    _history: SensorReading[],
    prediction: PredictionResult | null
  ): InsightItem[] {
    const insights: InsightItem[] = [];

    if (summary.safePercentage >= 90) {
      insights.push({
        id: 'ins_safe',
        icon: '✅',
        text: `Water remained in safe status for ${summary.safePercentage}% of the monitoring period.`,
        type: 'positive',
      });
    } else if (summary.safePercentage < 60) {
      insights.push({
        id: 'ins_unsafe',
        icon: '🚨',
        text: `Only ${summary.safePercentage}% of readings were within safe parameters. Immediate inspection recommended.`,
        type: 'critical',
      });
    }

    if (summary.avgTurbidity > 3) {
      const pct = Math.round(((summary.avgTurbidity - 1) / 1) * 100);
      insights.push({
        id: 'ins_turbidity',
        icon: '⚠️',
        text: `Average turbidity is ${pct}% above the WHO 1.0 NTU standard. Filtration check advised.`,
        type: 'warning',
      });
    } else {
      insights.push({
        id: 'ins_turbidity_ok',
        icon: '💧',
        text: `Turbidity averaging ${summary.avgTurbidity} NTU — within WHO acceptable limits.`,
        type: 'positive',
      });
    }

    if (summary.avgPh >= 6.5 && summary.avgPh <= 8.5) {
      insights.push({
        id: 'ins_ph_ok',
        icon: '🧪',
        text: `pH averaging ${summary.avgPh} — stable and within the 6.5–8.5 safe boundary.`,
        type: 'positive',
      });
    } else {
      insights.push({
        id: 'ins_ph_warn',
        icon: '⚠️',
        text: `pH averaging ${summary.avgPh} — outside safe limits. Neutralization treatment required.`,
        type: 'warning',
      });
    }

    if (summary.avgTds > 400) {
      insights.push({
        id: 'ins_tds',
        icon: '🔬',
        text: `TDS averaging ${summary.avgTds} ppm — approaching the 500 ppm WHO threshold. Monitor closely.`,
        type: 'warning',
      });
    } else {
      insights.push({
        id: 'ins_tds_ok',
        icon: '✅',
        text: `TDS averaging ${summary.avgTds} ppm — well within the 500 ppm safe limit.`,
        type: 'positive',
      });
    }

    if (summary.avgTemp > 28) {
      insights.push({
        id: 'ins_temp',
        icon: '🌡️',
        text: `Water temperature averaging ${summary.avgTemp}°C — elevated levels promote microbial growth.`,
        type: 'warning',
      });
    } else {
      insights.push({
        id: 'ins_temp_ok',
        icon: '❄️',
        text: `Temperature remained stable at an average of ${summary.avgTemp}°C.`,
        type: 'info',
      });
    }

    if (summary.criticalEvents > 0) {
      insights.push({
        id: 'ins_critical',
        icon: '🚨',
        text: `${summary.criticalEvents} critical threshold breach events detected in this monitoring session.`,
        type: 'critical',
      });
    }

    if (prediction) {
      insights.push({
        id: 'ins_model',
        icon: '🤖',
        text: `Random Forest model classified current water as "${prediction.water_quality}" with ${(prediction.confidence * 100).toFixed(1)}% confidence.`,
        type: prediction.status === 'Safe' ? 'positive' : 'warning',
      });
    }

    return insights;
  },

  /**
   * Exports analytics summary as CSV.
   */
  exportCSV(summary: AnalyticsSummary, history: SensorReading[]): void {
    const headers = ['Timestamp', 'pH', 'TDS (ppm)', 'Temperature (°C)', 'Turbidity (NTU)'];
    const rows = history.map(r => [r.timestamp, r.ph, r.tds, r.temperature, r.turbidity].join(','));
    const meta = [
      `Average WQI,${summary.avgWqi}`,
      `Average pH,${summary.avgPh}`,
      `Average TDS,${summary.avgTds}`,
      `Average Temperature,${summary.avgTemp}`,
      `Average Turbidity,${summary.avgTurbidity}`,
      `Safe Percentage,${summary.safePercentage}%`,
      `Critical Events,${summary.criticalEvents}`,
      '',
      headers.join(','),
      ...rows,
    ];
    const blob = new Blob([meta.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pathowatch_analytics_${Date.now()}.csv`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Exports analytics summary as JSON.
   */
  exportJSON(summary: AnalyticsSummary, history: SensorReading[]): void {
    const payload = { summary, history, exportedAt: new Date().toISOString() };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const link = document.createElement('a');
    link.href = dataStr;
    link.download = `pathowatch_analytics_${Date.now()}.json`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};
export default analyticsService;
