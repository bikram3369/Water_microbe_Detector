import React from 'react';
import { motion } from 'framer-motion';
import {
  Info,
  Cpu,
  Brain,
  Layers,
  Code2,
  Droplets,
  ShieldCheck,
  LayoutGrid,
  CheckCircle2,
  Server,
  Wifi,
  Database,
  Activity,
} from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.35 },
  }),
};

const parameterSpecs = [
  {
    name: 'pH Level',
    pin: 'GPIO 34 (Analog)',
    unit: 'pH',
    safeRange: '6.5 – 8.5',
    notes: 'Acidity & alkalinity balance per WHO/BIS standards',
  },
  {
    name: 'Total Dissolved Solids',
    pin: 'GPIO 35 (Analog)',
    unit: 'ppm',
    safeRange: '< 500 ppm',
    notes: 'Dissolved minerals, salts, and metallic ions',
  },
  {
    name: 'Turbidity',
    pin: 'GPIO 32 (Analog)',
    unit: 'NTU',
    safeRange: '< 5.0 NTU',
    notes: 'Suspended particulate clarity & pathogen shielding indicator',
  },
  {
    name: 'Temperature',
    pin: 'GPIO 4 (1-Wire / DS18B20)',
    unit: '°C',
    safeRange: '18 – 30 °C',
    notes: 'Thermal baseline affecting dissolved oxygen & chemical rates',
  },
];

const techStack = [
  {
    category: 'Frontend',
    color: 'text-brand-500 bg-brand-500/10 border-brand-500/20',
    items: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Framer Motion',
      'Chart.js',
      'TanStack React Query',
      'Axios',
      'React Router DOM',
      'Lucide Icons',
    ],
  },
  {
    category: 'Backend & ML',
    color: 'text-accent-emerald bg-emerald-500/10 border-emerald-500/20',
    items: [
      'Python 3.12',
      'FastAPI',
      'Uvicorn',
      'Pydantic',
      'scikit-learn',
      'Joblib',
      'Pandas & NumPy',
      'Motor (MongoDB)',
      'PyJWT & Passlib',
    ],
  },
  {
    category: 'IoT & DevOps',
    color: 'text-accent-amber bg-amber-500/10 border-amber-500/20',
    items: [
      'ESP32 (Arduino C++)',
      'WiFi & HTTPClient',
      'ArduinoJson',
      'MongoDB 6.0',
      'Firebase Adapter',
      'Docker Compose',
      'Nginx Alpine',
    ],
  },
];

const architectureLayers = [
  {
    icon: Wifi,
    title: 'IoT Edge Layer (ESP32)',
    desc: 'Samples pH, TDS, Turbidity, and Temperature every 10s and transmits JSON telemetry over Wi-Fi via HTTP POST to /api/v1/sensor/upload.',
    accent: 'text-brand-500 bg-brand-500/10',
  },
  {
    icon: Server,
    title: 'FastAPI Backend Service',
    desc: 'Asynchronous REST API on port 8000 exposing /sensor, /prediction, /alerts, /reports, /auth, and /users routers with OpenAPI docs at /docs.',
    accent: 'text-emerald-500 bg-emerald-500/10',
  },
  {
    icon: Database,
    title: 'Database Abstraction Layer',
    desc: 'Async MongoDB (Motor) primary storage configured in Docker Compose, alongside a pluggable Firebase Firestore adapter interface.',
    accent: 'text-amber-500 bg-amber-500/10',
  },
  {
    icon: Activity,
    title: 'Reactive SPA & Dual Mode',
    desc: 'SensorContextProvider switches seamlessly between built-in Simulation Mode (hardware-free environmental events) and Live ESP32 Mode.',
    accent: 'text-cyan-500 bg-cyan-500/10',
  },
];

const platformModules = [
  { name: 'Dashboard', detail: 'Live WQI gauge, 4-probe telemetry cards, time-series charts & risk alerts' },
  { name: 'Sensors Telemetry', detail: 'Probe health, threshold reference, timeline & local calibration controls' },
  { name: 'AI Predictions', detail: 'Manual parameter inference, confidence scores & treatment guidance' },
  { name: 'Reports & Audits', detail: 'Generate, preview, filter, print, and export CSV/JSON audit reports' },
  { name: 'Alerts Hub', detail: 'Severity feed, acknowledge/resolve/reopen lifecycle & alert history' },
  { name: 'Logs History', detail: 'Searchable, sortable, filterable telemetry table & timeline view' },
  { name: 'Deep Analytics', detail: 'Multi-metric trends, class distribution & Pearson correlation analysis' },
  { name: 'Admin Terminal', detail: 'Backend/ESP32 diagnostics, calibration offsets & live log stream' },
];

export const About: React.FC = () => {
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="p-2.5 bg-brand-500/10 rounded-xl">
            <Info className="h-6 w-6 text-brand-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
              About App
            </h1>
            <p className="text-sm font-semibold text-slate-400">
              PathoWatch AI Smart Water Quality Monitoring System — Architecture, ML &amp; Project Details
            </p>
          </div>
        </div>

        {/* Hero / Core Overview Card */}
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-black text-xl text-slate-800 dark:text-white">
                  PathoWatch AI Core
                </h2>
                <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 text-xs font-bold text-brand-500 border border-brand-500/20">
                  v1.0.0-release
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-500 border border-emerald-500/20">
                  MIT License
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                PathoWatch AI is an end-to-end IoT and Machine Learning water quality monitoring platform designed to evaluate drinking water safety in real time. Instead of relying solely on static single-parameter thresholds, it combines ESP32 edge telemetry (with a built-in hardware-free Simulation Mode), a Random Forest classifier, Water Quality Index (WQI) scoring, health-risk mapping, and actionable treatment recommendations.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Parameters</p>
                <p className="text-lg font-black text-slate-800 dark:text-white mt-0.5">4 Probes</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">ML Classes</p>
                <p className="text-lg font-black text-brand-500 mt-0.5">5 Tiers</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Dataset</p>
                <p className="text-lg font-black text-slate-800 dark:text-white mt-0.5">50,000 Rows</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Modes</p>
                <p className="text-lg font-black text-emerald-500 mt-0.5">Sim / Live</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Middle Grid: Architecture + Machine Learning */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* System Architecture Card */}
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-brand-500/10">
                <Layers className="h-4 w-4 text-brand-500" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-white">
                  System Architecture &amp; Data Flow
                </h3>
                <p className="text-xs text-slate-400">Four-layer monorepo pipeline from edge sensor to browser UI</p>
              </div>
            </div>

            <div className="space-y-3">
              {architectureLayers.map((layer) => {
                const Icon = layer.icon;
                return (
                  <div
                    key={layer.title}
                    className="flex items-start gap-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3.5"
                  >
                    <div className={`p-2 rounded-lg shrink-0 ${layer.accent}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">{layer.title}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {layer.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Machine Learning & WQI Card */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <Brain className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-white">
                  Machine Learning &amp; WQI Engine
                </h3>
                <p className="text-xs text-slate-400">Multivariate classification with rule-based offline fallback</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
                <span className="text-slate-400 font-semibold block">Classifier</span>
                <span className="font-bold text-slate-800 dark:text-white mt-0.5 block">
                  RandomForestClassifier
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  200 trees, max_depth=10
                </span>
              </div>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3">
                <span className="text-slate-400 font-semibold block">Synthetic Benchmark</span>
                <span className="font-bold text-emerald-500 mt-0.5 block">
                  100.0% Test Accuracy
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  80/20 stratified split (50k rows)
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Water Quality Classification Tiers
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Excellent', cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
                  { label: 'Good', cls: 'bg-brand-500/10 text-brand-500 border-brand-500/20' },
                  { label: 'Moderate', cls: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
                  { label: 'Poor', cls: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
                  { label: 'Dangerous', cls: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
                ].map((tier) => (
                  <span
                    key={tier.label}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${tier.cls}`}
                  >
                    {tier.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 text-xs text-slate-500 dark:text-slate-400 space-y-1.5 leading-relaxed">
              <p className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                Coordinated Decision Pipeline
              </p>
              <p>
                Predictions combine serialized Joblib model outputs (with deterministic fallback when models are absent), a weighted 0–100 WQI calculator, clinical exposure risk mapping, and purification recommendations.
              </p>
            </div>
          </motion.div>
        </div>

        {/* Monitored Parameters & Hardware Card */}
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex flex-col gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-cyan-500/10">
                <Droplets className="h-4 w-4 text-cyan-500" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-white">
                  Monitored Parameters &amp; ESP32 Hardware Mapping
                </h3>
                <p className="text-xs text-slate-400">
                  Target sensor channels defined in hardware/firmware/firmware.ino (10s sampling interval)
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              <Cpu className="h-3.5 w-3.5 text-brand-500" />
              Node ID: esp32_device_001
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {parameterSpecs.map((param) => (
              <div
                key={param.name}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-white">{param.name}</h4>
                    <span className="text-[11px] font-bold text-brand-500">{param.unit}</span>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400 mt-1">{param.pin}</p>
                </div>
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <p className="text-xs font-bold text-emerald-500">Safe: {param.safeRange}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {param.notes}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bottom Grid: Tech Stack + Application Modules */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Technology Stack Card */}
          <motion.div
            custom={4}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Code2 className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-white">Technology Stack</h3>
                <p className="text-xs text-slate-400">Core frameworks, libraries, and container infrastructure</p>
              </div>
            </div>

            <div className="space-y-4">
              {techStack.map((group) => (
                <div key={group.category}>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    {group.category}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${group.color}`}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Platform Modules & Prototype Notes Card */}
          <motion.div
            custom={5}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-brand-500/10">
                <LayoutGrid className="h-4 w-4 text-brand-500" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-800 dark:text-white">
                  Platform Modules &amp; Prototype Scope
                </h3>
                <p className="text-xs text-slate-400">Interactive tools available across the PathoWatch workspace</p>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {platformModules.map((mod) => (
                <div
                  key={mod.name}
                  className="flex items-start gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-brand-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-white">{mod.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {mod.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              <span className="font-bold text-amber-500">Simulation &amp; Prototype Notice:</span>{' '}
              By default, the web client runs in Simulation Mode using synthetic chemical drift and event scenarios. Physical ESP32 probe calibration, persistent MongoDB ingestion, and external notification webhooks require live hardware and backend environment setup.
            </div>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default About;
