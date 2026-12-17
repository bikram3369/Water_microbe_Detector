import React from 'react';
import { X, Printer, Download, FileText } from 'lucide-react';
import { WaterQualityReport } from '../../types/report';
import { reportsService } from '../../services/reportsService';

interface ReportPreviewModalProps {
  report: WaterQualityReport | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ReportPreviewModal: React.FC<ReportPreviewModalProps> = ({ report, isOpen, onClose }) => {
  if (!isOpen || !report) return null;

  const handlePrint = () => {
    window.print();
  };

  const isSafe = report.prediction.status === 'Safe';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 overflow-y-auto print:static print:p-0">
      {/* Backdrop (hidden in print) */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity print:hidden"
      />

      {/* Document container */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-950 p-6 sm:p-8 shadow-2xl transition-all rounded-none sm:rounded-2xl border border-slate-200 dark:border-slate-800 z-10 print:border-0 print:shadow-none print:p-0 print:absolute print:inset-0">
        
        {/* Modal Controls (hidden in print) */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 mb-6 print:hidden">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-500" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Report Document Preview</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-brand-500 text-white hover:bg-brand-600 transition-colors shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" /> Print PDF
            </button>
            <button
              onClick={() => reportsService.exportToJSON(report)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <Download className="h-3.5 w-3.5" /> JSON
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Core (A4 Layout styling) */}
        <div id="printable-report-document" className="bg-white text-slate-800 p-4 sm:p-6 print:p-0">
          {/* Document Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-250 pb-5">
            <div>
              {/* Logo block */}
              <div className="flex items-center gap-2 text-brand-600">
                <div className="h-8 w-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-sm">
                  PW
                </div>
                <span className="font-black text-lg tracking-tight">PathoWatch AI</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-wider">Prototype Water Quality Summary</p>
            </div>
            
            <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[10px] font-semibold text-amber-800">
              Informational model output only. This is not a certified laboratory report or proof that water is safe to drink.
            </p>

            <div className="text-right text-xs">
              <span className={`inline-block font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider mb-2 ${
                isSafe ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                {report.prediction.status}
              </span>
              <p className="font-semibold text-slate-400">Report ID: <span className="text-slate-700 font-bold">{report.metadata.reportId}</span></p>
              <p className="font-semibold text-slate-400 mt-0.5">Date: <span className="text-slate-700 font-bold">{new Date(report.metadata.generatedTime).toLocaleString()}</span></p>
            </div>
          </div>

          {/* Document Meta Info Grid */}
          <div className="grid grid-cols-3 gap-4 mt-5 text-xs bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Monitoring Station</span>
              <span className="font-bold text-slate-700">{report.metadata.deviceId}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Telemetry Mode</span>
              <span className="font-bold text-slate-700 capitalize">{report.metadata.sensorMode}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Scope Window</span>
              <span className="font-bold text-slate-700 capitalize">{report.metadata.timeRange}</span>
            </div>
          </div>

          {/* Parameters Table */}
          <div className="mt-6">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Sensor Reading Values</h4>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-3 font-bold text-slate-500 uppercase tracking-wider text-[9px]">Parameter</th>
                    <th className="p-3 font-bold text-slate-500 uppercase tracking-wider text-[9px]">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="p-3 font-bold text-slate-700">pH Level</td>
                    <td className="p-3 font-extrabold text-slate-800">{report.latestReading.ph.toFixed(2)} pH</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-700">Total Dissolved Solids (TDS)</td>
                    <td className="p-3 font-extrabold text-slate-800">{report.latestReading.tds.toFixed(0)} ppm</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-700">Water Temperature</td>
                    <td className="p-3 font-extrabold text-slate-800">{report.latestReading.temperature.toFixed(1)} °C</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-slate-700">Turbidity Level</td>
                    <td className="p-3 font-extrabold text-slate-800">{report.latestReading.turbidity.toFixed(2)} NTU</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* AI Assessment Panel */}
          <div className="grid grid-cols-3 gap-6 mt-6 border-t border-b border-slate-100 py-5">
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Classification</span>
              <span className="text-lg font-black text-slate-850 mt-1 block">{report.prediction.water_quality}</span>
            </div>
            <div className="text-center border-l border-r border-slate-100">
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Prediction Confidence</span>
              <span className="text-lg font-black text-slate-850 mt-1 block">{(report.prediction.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="text-center">
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Water Quality Index</span>
              <span className="text-lg font-black text-slate-850 mt-1 block">{report.summary.avgWqi}/100</span>
            </div>
          </div>

          {/* Treatment Recommendations & Health Risks */}
          <div className="grid grid-cols-2 gap-6 mt-6 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[9px] mb-2">Treatment Recommendations</h5>
              <ul className="space-y-1.5">
                {report.prediction.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-500 mt-0.5">✓</span>
                    <span className="text-slate-600 font-semibold">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-rose-50/30 p-4 rounded-xl border border-rose-100/50">
              <h5 className="font-bold text-rose-800 uppercase tracking-wider text-[9px] mb-2">Exposure Health Risks</h5>
              <ul className="space-y-1.5">
                {report.prediction.possible_health_risks.length > 0 ? (
                  report.prediction.possible_health_risks.map((risk, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-rose-500 mt-0.5">⚠</span>
                      <span className="text-slate-600 font-semibold">{risk}</span>
                    </li>
                  ))
                ) : (
                  <li className="flex items-start gap-2 text-slate-500 font-semibold">
                    <span>✓</span> No significant exposure hazards identified.
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* System Status Section */}
          <div className="mt-6 border-t border-slate-100 pt-5 text-[10px] text-slate-400 flex justify-between items-center font-semibold">
            <span>Diagnostics: Backend ({report.systemStatus.backend}) · ML Engine ({report.systemStatus.mlModel})</span>
            <span>PathoWatch AI Diagnostics Engine</span>
          </div>

          {/* Footer signature line */}
          <div className="mt-10 pt-6 border-t border-slate-200 flex justify-between items-end text-[10px] text-slate-400 font-semibold">
            <div>
              <p>Generated by: PathoWatch Automation System</p>
              <p>Water Microbe & Quality Detector Platform</p>
            </div>
            <div className="text-right">Prototype output</div>
          </div>

        </div>
      </div>
    </div>
  );
};
export default ReportPreviewModal;
