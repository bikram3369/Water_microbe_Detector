import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Droplet, 
  Activity, 
  Thermometer, 
  Layers, 
  Cpu, 
  Brain, 
  Server, 
  Layout, 
  AlertTriangle, 
  FileText, 
  Github, 
  Mail, 
  Phone, 
  MapPin, 
  Menu, 
  X,
  ArrowRight
} from 'lucide-react';
import SensorCard from '../components/SensorCard';
import ThemeToggle from '../components/ThemeToggle';

export const Home: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tech' | 'standards'>('overview');

  // Live sensor values simulation
  const [sensors, setSensors] = useState({
    ph: 7.24,
    tds: 124.5,
    temp: 22.4,
    turbidity: 1.12,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setSensors(prev => ({
        ph: Number((prev.ph + (Math.random() - 0.5) * 0.04).toFixed(2)),
        tds: Number((prev.tds + (Math.random() - 0.5) * 1.5).toFixed(1)),
        temp: Number((prev.temp + (Math.random() - 0.5) * 0.2).toFixed(1)),
        turbidity: Number((prev.turbidity + (Math.random() - 0.5) * 0.08).toFixed(2)),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100 overflow-x-hidden">
      {/* Sticky Header / Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-md dark:border-slate-850 dark:bg-slate-950/80 transition-colors duration-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('hero')}>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-teal-400 to-blue-500 text-white shadow-md shadow-teal-500/20">
                <Droplet className="h-5 w-5" />
              </div>
              <span className="text-xl font-black bg-gradient-to-r from-teal-500 to-blue-600 bg-clip-text text-transparent dark:from-teal-400 dark:to-blue-400">
                PathoWatch AI
              </span>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-8 font-semibold text-sm text-slate-600 dark:text-slate-350">
              <button onClick={() => scrollToSection('hero')} className="hover:text-teal-500 transition-colors">Home</button>
              <Link to="/dashboard" className="hover:text-teal-500 transition-colors">Dashboard</Link>
              <button onClick={() => scrollToSection('live-sensors')} className="hover:text-teal-500 transition-colors">Sensors</button>
              <Link to="/prediction" className="hover:text-teal-500 transition-colors">Prediction</Link>
              <Link to="/reports" className="hover:text-teal-500 transition-colors">Reports</Link>
              <Link to="/awareness" className="hover:text-teal-500 transition-colors">Awareness</Link>
              <button onClick={() => scrollToSection('about')} className="hover:text-teal-500 transition-colors">About</button>
            </div>

            {/* Utilities and CTA */}
            <div className="hidden md:flex items-center gap-4">
              <ThemeToggle />
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-all dark:bg-teal-550 dark:hover:bg-teal-500"
              >
                <Cpu className="h-4 w-4" />
                Sign In
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-900"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-200/60 bg-white dark:border-slate-850 dark:bg-slate-950 px-4 py-4 space-y-3 font-semibold text-slate-700 dark:text-slate-350"
            >
              <button onClick={() => scrollToSection('hero')} className="block w-full text-left py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">Home</button>
              <Link to="/dashboard" className="block py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">Dashboard</Link>
              <button onClick={() => scrollToSection('live-sensors')} className="block w-full text-left py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">Sensors</button>
              <Link to="/prediction" className="block py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">Prediction</Link>
              <Link to="/reports" className="block py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">Reports</Link>
              <Link to="/awareness" className="block py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">Awareness</Link>
              <button onClick={() => scrollToSection('about')} className="block w-full text-left py-2 px-3 rounded-lg hover:bg-slate-55 dark:hover:bg-slate-900">About</button>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-850">
                <Link
                  to="/login"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-center text-sm font-bold text-white dark:bg-teal-550"
                >
                  Sign In
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="relative pt-20 pb-24 md:pt-28 md:pb-32 bg-gradient-to-b from-teal-50/40 via-transparent to-transparent dark:from-teal-950/10">
        {/* Background wave decorations */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <svg className="absolute top-0 left-0 w-full h-[600px] text-teal-100/30 dark:text-teal-950/10 fill-current" viewBox="0 0 1440 320">
            <path d="M0,192L48,197.3C96,203,192,213,288,208C384,203,480,181,576,181.3C672,181,768,203,864,197.3C960,192,1056,160,1152,144C1248,128,1344,128,1392,128L1440,128L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"></path>
          </svg>
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center"
          >
            {/* Status indicator badge */}
            <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-4 py-1.5 text-xs font-bold text-teal-600 dark:bg-teal-950/50 dark:text-teal-400 border border-teal-200/50 dark:border-teal-900/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
              </span>
              ESP32 Telemetry & ML Active
            </motion.div>

            {/* Main title */}
            <motion.h1 
              variants={itemVariants} 
              className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl dark:text-white"
            >
              Smart Water Quality <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-teal-500 to-blue-500 bg-clip-text text-transparent dark:from-teal-400 dark:to-blue-400">
                Monitoring System
              </span>
            </motion.h1>

            {/* Subtext */}
            <motion.p 
              variants={itemVariants} 
              className="mx-auto mt-6 max-w-2xl text-lg text-slate-500 dark:text-slate-400 leading-relaxed"
            >
              Real-time analytics and predictive water hygiene metrics. PathoWatch AI leverages IoT probes and Random Forest Classifier models to safeguard drinking water.
            </motion.p>

            {/* CTAs */}
            <motion.div 
              variants={itemVariants} 
              className="mt-10 flex flex-wrap justify-center gap-4"
            >
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-xl bg-slate-900 px-8 py-4 text-base font-bold text-white shadow-md hover:bg-slate-800 dark:bg-teal-550 dark:hover:bg-teal-500 transition-all hover:scale-102"
              >
                View Dashboard
                <ArrowRight className="h-5 w-5" />
              </Link>
              <button
                onClick={() => scrollToSection('live-sensors')}
                className="rounded-xl border border-slate-200 bg-white px-8 py-4 text-base font-bold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900 transition-all hover:scale-102"
              >
                Check Water Status
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Simulated Live Parameters Section */}
      <section id="live-sensors" className="py-20 border-t border-slate-100 bg-slate-100/30 dark:border-slate-900 dark:bg-slate-950/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">
              Live Water Parameters
            </h2>
            <p className="mt-4 text-slate-550 dark:text-slate-400 font-medium">
              Actively pulling from simulation probes. Values simulate environmental fluctuations updated every 3 seconds.
            </p>
          </div>

          {/* Parameters Grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <SensorCard
              title="pH Balance"
              value={sensors.ph}
              unit="pH"
              status={sensors.ph >= 6.5 && sensors.ph <= 8.5 ? 'safe' : 'warning'}
              trend={sensors.ph > 7.24 ? 'up' : 'down'}
              icon={Droplet}
            />
            <SensorCard
              title="Total Dissolved Solids"
              value={sensors.tds}
              unit="ppm"
              status={sensors.tds <= 300 ? 'safe' : sensors.tds <= 500 ? 'warning' : 'critical'}
              trend={sensors.tds > 124.5 ? 'up' : 'down'}
              icon={Activity}
            />
            <SensorCard
              title="Temperature"
              value={sensors.temp}
              unit="°C"
              status={sensors.temp <= 25 ? 'safe' : sensors.temp <= 30 ? 'warning' : 'critical'}
              trend={sensors.temp > 22.4 ? 'up' : 'down'}
              icon={Thermometer}
            />
            <SensorCard
              title="Turbidity Index"
              value={sensors.turbidity}
              unit="NTU"
              status={sensors.turbidity <= 2.0 ? 'safe' : sensors.turbidity <= 5.0 ? 'warning' : 'critical'}
              trend={sensors.turbidity > 1.12 ? 'up' : 'down'}
              icon={Layers}
            />
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">
              System Core Features
            </h2>
            <p className="mt-4 text-slate-550 dark:text-slate-400 font-medium">
              Explore the key functions of the PathoWatch AI software platform.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1 */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-850 dark:bg-slate-900 transition-all hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400 mb-5">
                <Activity className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold dark:text-white">Real-Time Monitoring</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Connect and log telemetry parameters directly from an ESP32 microprocessor utilizing HTTP protocols.
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-850 dark:bg-slate-900 transition-all hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 mb-5">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold dark:text-white">Predictive ML Model</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Evaluates pH, TDS, temperature, and turbidity configurations against a trained Random Forest model.
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-850 dark:bg-slate-900 transition-all hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 mb-5">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold dark:text-white">Instant Safe Alerts</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Flags threshold anomalies and alerts operators to high-heat, acidic pH, or elevated turbidity levels.
              </p>
            </div>

            {/* Card 4 */}
            <div className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm dark:border-slate-850 dark:bg-slate-900 transition-all hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 mb-5">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold dark:text-white">Historical Audits</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Generate tabular history reports, analyze past sensor inputs, and export logs to PDF or CSV formats.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-slate-100/30 dark:bg-slate-900/10 border-t border-b border-slate-200/50 dark:border-slate-850">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            {/* Visual Block */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-4 py-1.5 text-xs font-bold text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                System Stack Details
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl dark:text-white">
                Under the Hood: <br className="hidden sm:inline" />
                PathoWatch Architecture
              </h2>
              <p className="text-slate-550 dark:text-slate-400 leading-relaxed font-medium">
                The platform integrates microcontrollers, statistical modeling, and micro-services to monitor water quality standards based on WHO and BIS benchmarks.
              </p>

              {/* Tab Toggles */}
              <div className="flex border-b border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setActiveTab('overview')}
                  className={`pb-3 text-sm font-bold border-b-2 transition-all px-4 ${
                    activeTab === 'overview'
                      ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  IoT Hardware
                </button>
                <button
                  onClick={() => setActiveTab('tech')}
                  className={`pb-3 text-sm font-bold border-b-2 transition-all px-4 ${
                    activeTab === 'tech'
                      ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Machine Learning
                </button>
                <button
                  onClick={() => setActiveTab('standards')}
                  className={`pb-3 text-sm font-bold border-b-2 transition-all px-4 ${
                    activeTab === 'standards'
                      ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Framework Standards
                </button>
              </div>

              {/* Tab Content */}
              <div className="pt-2 min-h-[140px] text-sm text-slate-500 dark:text-slate-450 leading-relaxed">
                {activeTab === 'overview' && (
                  <p>
                    An **ESP32 microcontroller** is connected to analog probes (pH, TDS, Turbidity) and a digital temperature sensor (DS18B20). The board runs C++ code to connect to local Wi-Fi networks, read continuous analog inputs, and push formatted JSON telemetry packages to the backend API every 15 seconds.
                  </p>
                )}
                {activeTab === 'tech' && (
                  <p>
                    The prediction pipeline fits a **Random Forest Classifier** model using Scikit-learn. Trained on a balanced set of 5,000 synthetic parameters mapped to WHO threshold boundaries, the model serializes to a joblib file and loads into memory during backend application startup.
                  </p>
                )}
                {activeTab === 'standards' && (
                  <p>
                    We check values against standard drinking boundaries defined by the **Bureau of Indian Standards (BIS)** and the **World Health Organization (WHO)**. Water Quality Indices are mapped to quality status categories (*Excellent, Good, Moderate, Poor, and Dangerous*).
                  </p>
                )}
              </div>
            </div>

            {/* Graphic Blocks */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-950/30 dark:text-teal-400 mb-4">
                  <Cpu className="h-5 w-5" />
                </div>
                <h4 className="font-bold dark:text-white">ESP32 Firmware</h4>
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">C++ hardware code with JSON upload capability.</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400 mb-4">
                  <Brain className="h-5 w-5" />
                </div>
                <h4 className="font-bold dark:text-white">Random Forest Classifier</h4>
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">Trained on 5,000 samples, 100% test accuracy.</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 mb-4">
                  <Server className="h-5 w-5" />
                </div>
                <h4 className="font-bold dark:text-white">FastAPI Backend</h4>
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">Asynchronous REST backend utilizing MongoDB & Firebase.</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 p-6 rounded-2xl shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400 mb-4">
                  <Layout className="h-5 w-5" />
                </div>
                <h4 className="font-bold dark:text-white">React 19 Dashboard</h4>
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">Styled dashboard using Tailwind CSS and Framer Motion.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 dark:bg-slate-950 dark:text-slate-500 py-16 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {/* Branding Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500 text-white">
                  <Droplet className="h-4 w-4" />
                </div>
                <span className="text-lg font-black text-white">PathoWatch AI</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-500">
                Open-source smart water safety system mapping environmental values in real-time.
              </p>
            </div>

            {/* Quick Links Column */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-250 dark:text-white">Quick Links</h4>
              <ul className="space-y-2.5 text-sm font-semibold">
                <li><button onClick={() => scrollToSection('hero')} className="hover:text-teal-400 transition-colors">Home</button></li>
                <li><Link to="/dashboard" className="hover:text-teal-400 transition-colors">Dashboard</Link></li>
                <li><button onClick={() => scrollToSection('live-sensors')} className="hover:text-teal-400 transition-colors">Sensors</button></li>
                <li><Link to="/prediction" className="hover:text-teal-400 transition-colors">ML Prediction</Link></li>
              </ul>
            </div>

            {/* Contacts Column */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-250 dark:text-white">Contact</h4>
              <ul className="space-y-2.5 text-sm font-semibold">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-450" />
                  <a href="mailto:support@pathowatch.ai" className="hover:text-teal-400 transition-colors">support@pathowatch.ai</a>
                </li>
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-450" />
                  <span>+91 98765 43210</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-450" />
                  <span>Kolkata, West Bengal, India</span>
                </li>
              </ul>
            </div>

            {/* Code Repositories */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-250 dark:text-white">Open Source</h4>
              <div className="flex gap-4">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition-colors"
                  aria-label="GitHub Repository"
                >
                  <Github className="h-5 w-5" />
                </a>
                <a
                  href="mailto:github@pathowatch.ai"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-white hover:bg-slate-700 transition-colors"
                  aria-label="Developer Email"
                >
                  <Mail className="h-5 w-5" />
                </a>
              </div>
              <p className="text-[10px] text-slate-500">
                Released under the MIT License. Mapped to BIS 10500 standards.
              </p>
            </div>
          </div>

          {/* Copyright line */}
          <div className="mt-12 pt-8 border-t border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-650">
            © {new Date().getFullYear()} PathoWatch AI. All rights reserved. Made for Final Year Project.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
