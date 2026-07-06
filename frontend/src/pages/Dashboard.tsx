import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import SensorCard from '../components/SensorCard';
import ChartCard from '../components/ChartCard';
import QualityGauge from '../components/QualityGauge';
import AlertCard from '../components/AlertCard';
import RecommendationCard from '../components/RecommendationCard';
import HealthRiskCard from '../components/HealthRiskCard';
import { Droplet, ShieldAlert, Thermometer, Wind } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const chartLabels = ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const chartData = [7.2, 7.3, 6.9, 7.1, 7.4, 7.2];

  const mockHazards = [
    { name: 'Coliform Bacteria', level: 'high' as const, implication: 'Potential fecal contamination. High risk of gastrointestinal infection.' },
    { name: 'Chemical Solutes', level: 'moderate' as const, implication: 'Mildly elevated trace minerals detected. Unfit for prolonged ingestion.' },
  ];

  const mockRecommendationActions = [
    { id: '1', task: 'Initiate Carbon Filtration', description: 'Run sample volume through multi-stage activated carbon filters to absorb suspended solids.' },
    { id: '2', task: 'Chlorination Dosage', description: 'Introduce 0.2mg/L chlorine treatment to neutralize active bacterial pathogens.' }
  ];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Header Grid */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
              Water Quality Dashboard
            </h1>
            <p className="text-sm font-semibold text-slate-400">
              Live telemetry tracking and AI purification diagnosis
            </p>
          </div>
          <span className="self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
            System Online: 1 Node Active
          </span>
        </div>

        {/* Core Sensor Metrics Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SensorCard
            title="pH Index"
            value={7.24}
            unit="pH"
            status="safe"
            trend="stable"
            icon={Droplet}
          />
          <SensorCard
            title="Solids (TDS)"
            value={180.5}
            unit="ppm"
            status="safe"
            trend="down"
            icon={Wind}
          />
          <SensorCard
            title="Temperature"
            value={24.2}
            unit="°C"
            status="safe"
            trend="up"
            icon={Thermometer}
          />
          <SensorCard
            title="Turbidity"
            value={1.15}
            unit="NTU"
            status="safe"
            trend="stable"
            icon={ShieldAlert}
          />
        </div>

        {/* Analytics & Gauge Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ChartCard
              title="pH History Profile"
              labels={chartLabels}
              dataPoints={chartData}
              labelName="pH level"
            />
          </div>
          <QualityGauge score={88} verdict="Excellent" />
        </div>

        {/* Alerts, Hazards & Treatment Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="flex flex-col gap-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Alerts</h3>
            <AlertCard
              message="Turbidity threshold notice"
              severity="warning"
              timestamp="2 hours ago"
              parameter="Turbidity"
              value={5.4}
              limit="<= 5.0 NTU"
            />
          </div>
          <div className="flex flex-col gap-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Pathogenic Hazards</h3>
            <HealthRiskCard hazards={mockHazards} overallRiskLevel="moderate" />
          </div>
          <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Filtration Actions</h3>
            <RecommendationCard
              category="Bacterial & Solutes Neutralization"
              actions={mockRecommendationActions}
              urgency="high"
            />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Dashboard;
