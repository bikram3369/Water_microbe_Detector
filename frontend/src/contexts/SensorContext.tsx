import React, { createContext, useContext, ReactNode } from 'react';
import { SensorMode } from '../types/sensor';
import { SensorProvider } from '../providers/SensorProvider';
import { PredictionProvider } from '../providers/PredictionProvider';
import { AlertProvider } from '../providers/AlertProvider';
import { SystemProvider } from '../providers/SystemProvider';

import { SimulatorSensorProvider } from '../providers/SimulatorSensorProvider';
import { SimulatorPredictionProvider } from '../providers/SimulatorPredictionProvider';
import { SimulatorAlertProvider } from '../providers/SimulatorAlertProvider';
import { SimulatorSystemProvider } from '../providers/SimulatorSystemProvider';

import { ApiSensorProvider } from '../providers/ApiSensorProvider';
import { ApiPredictionProvider } from '../providers/ApiPredictionProvider';
import { ApiAlertProvider } from '../providers/ApiAlertProvider';
import { ApiSystemProvider } from '../providers/ApiSystemProvider';

interface SensorContextType {
  sensorProvider: SensorProvider;
  predictionProvider: PredictionProvider;
  alertProvider: AlertProvider;
  systemProvider: SystemProvider;
  mode: SensorMode;
}

const SensorContext = createContext<SensorContextType | undefined>(undefined);

interface SensorProviderProps {
  children: ReactNode;
}

export const SensorContextProvider: React.FC<SensorProviderProps> = ({ children }) => {
  // Parse mode configuration from environment variables or localStorage fallback
  const rawMode = (localStorage.getItem('pathowatch_sensor_mode') || import.meta.env.VITE_SENSOR_MODE || 'simulation').toLowerCase();
  const mode: SensorMode = rawMode === 'live' || rawMode === 'demo' || rawMode === 'replay'
    ? rawMode
    : 'simulation';

  let sensorProvider: SensorProvider;
  let predictionProvider: PredictionProvider;
  let alertProvider: AlertProvider;
  let systemProvider: SystemProvider;

  if (mode === 'live' || mode === 'demo') {
    sensorProvider = new ApiSensorProvider(mode === 'demo');
    predictionProvider = new ApiPredictionProvider();
    alertProvider = new ApiAlertProvider();
    systemProvider = new ApiSystemProvider();
  } else {
    // Falls back to simulation (or replay simulation)
    sensorProvider = new SimulatorSensorProvider();
    predictionProvider = new SimulatorPredictionProvider();
    alertProvider = new SimulatorAlertProvider();
    systemProvider = new SimulatorSystemProvider();
  }

  return (
    <SensorContext.Provider value={{ sensorProvider, predictionProvider, alertProvider, systemProvider, mode }}>
      {children}
    </SensorContext.Provider>
  );
};

export const useSensorContext = (): SensorContextType => {
  const context = useContext(SensorContext);
  if (!context) {
    throw new Error('useSensorContext must be used within a SensorContextProvider');
  }
  return context;
};
