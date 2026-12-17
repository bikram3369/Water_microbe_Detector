import { WaterQualityReport, ReportMetadata, ReportDataSummary } from '../types/report';
import { SensorMode, SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';
import { SystemStatus } from '../types/system';

const STORAGE_KEY = 'pathowatch_reports';
const SAMPLE_REPORT_IDS = new Set(['REP-742918', 'REP-198273']);

export const reportsService = {
  /**
   * Retrieves all generated reports from local storage.
   */
  getSavedReports(): WaterQualityReport[] {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    try {
      const reports: WaterQualityReport[] = JSON.parse(saved);
      const filtered = reports.filter((report) => !SAMPLE_REPORT_IDS.has(report.metadata.reportId));
      if (filtered.length !== reports.length) this.saveReports(filtered);
      return filtered;
    } catch (e) {
      console.error('Failed to parse saved reports:', e);
      return [];
    }
  },

  /**
   * Saves reports list to local storage.
   */
  saveReports(reports: WaterQualityReport[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  },

  /**
   * Generates a new report.
   */
  generateReport(
    sensorReadings: SensorReading[],
    latestReading: SensorReading,
    prediction: PredictionResult,
    systemStatus: SystemStatus,
    timeRange: ReportMetadata['timeRange'],
    mode: SensorMode,
    customDates?: { start: string; end: string }
  ): WaterQualityReport {
    const reportId = `REP-${Math.floor(100000 + Math.random() * 900000)}`;
    
    const totalSamples = sensorReadings.length || 1;
    const latestIsInHistory = sensorReadings.some(
      (reading) => reading.id === latestReading.id || reading.timestamp === latestReading.timestamp
    );
    const wqiValues = sensorReadings
      .map((reading) => reading.water_quality_index)
      .filter((wqi): wqi is number => typeof wqi === 'number');
    if (!latestIsInHistory || wqiValues.length === 0) {
      wqiValues.push(prediction.water_quality_index);
    }
    const avgWqi = Math.round(wqiValues.reduce((sum, wqi) => sum + wqi, 0) / wqiValues.length);
    const safeStatuses = sensorReadings
      .map((reading) => reading.status)
      .filter((readingStatus) => readingStatus === 'Safe' || readingStatus === 'Contaminated');
    if (!latestIsInHistory || safeStatuses.length === 0) safeStatuses.push(prediction.status);
    const safePercentage = Math.round(
      (safeStatuses.filter((readingStatus) => readingStatus === 'Safe').length / safeStatuses.length) * 100
    );

    const summary: ReportDataSummary = {
      avgWqi: Math.min(100, Math.max(0, avgWqi)),
      maxWqi: Math.min(100, Math.max(0, Math.round(Math.max(...wqiValues)))),
      minWqi: Math.min(100, Math.max(0, Math.round(Math.min(...wqiValues)))),
      safePercentage,
      totalSamples,
      criticalAlertCount: null,
      warningAlertCount: null
    };

    const metadata: ReportMetadata = {
      generatedTime: new Date().toISOString(),
      sensorMode: mode,
      deviceId: latestReading.sensor_id,
      reportId,
      timeRange,
      startDate: customDates?.start,
      endDate: customDates?.end
    };

    const newReport: WaterQualityReport = {
      metadata,
      summary,
      sensorReadings: sensorReadings.length > 0 ? sensorReadings : [latestReading],
      latestReading,
      prediction,
      systemStatus
    };

    const all = this.getSavedReports();
    this.saveReports([newReport, ...all]);
    return newReport;
  },

  /**
   * Deletes a report by its ID.
   */
  deleteReport(reportId: string): WaterQualityReport[] {
    const all = this.getSavedReports();
    const filtered = all.filter(r => r.metadata.reportId !== reportId);
    this.saveReports(filtered);
    return filtered;
  },

  /**
   * Export to CSV file
   */
  exportToCSV(report: WaterQualityReport): void {
    const headers = ['Timestamp', 'pH', 'TDS (ppm)', 'Temperature (C)', 'Turbidity (NTU)'];
    const rows = report.sensorReadings.map(r => [
      r.timestamp,
      r.ph.toString(),
      r.tds.toString(),
      r.temperature.toString(),
      r.turbidity.toString()
    ]);

    const csvContent = [
      `Report ID,${report.metadata.reportId}`,
      `Generated Time,${report.metadata.generatedTime}`,
      `Sensor Mode,${report.metadata.sensorMode}`,
      `Average WQI,${report.summary.avgWqi}`,
      `Classification,${report.prediction.water_quality}`,
      `Status,${report.prediction.status}`,
      '',
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `water_quality_report_${report.metadata.reportId}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Export to JSON file
   */
  exportToJSON(report: WaterQualityReport): void {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const link = document.createElement('a');
    link.setAttribute('href', dataStr);
    link.setAttribute('download', `water_quality_report_${report.metadata.reportId}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

};
export default reportsService;
