import { useQuery } from '@tanstack/react-query';
import { useSensorContext } from '../contexts/SensorContext';
import { SensorReading } from '../types/sensor';

/**
 * Custom hook to fetch latest telemetry and historical records.
 */
export function useSensorData(sensorId: string = 'esp32_device_001') {
  const { sensorProvider } = useSensorContext();

  const latestQuery = useQuery({
    queryKey: ['sensorLatest', sensorId],
    queryFn: () => sensorProvider.getLatestReading(sensorId),
    refetchInterval: 3000 // Poll every 3 seconds
  });

  const historyQuery = useQuery({
    queryKey: ['sensorHistory', sensorId],
    queryFn: () => sensorProvider.getHistoricalReadings(sensorId, 10),
    refetchInterval: 3000
  });

  return {
    latestQuery,
    historyQuery
  };
}

/**
 * Custom hook to execute safety classifier predictions.
 */
export function usePrediction(reading?: SensorReading) {
  const { predictionProvider } = useSensorContext();

  const predictionQuery = useQuery({
    queryKey: ['prediction', reading?.ph, reading?.tds, reading?.temperature, reading?.turbidity],
    queryFn: () => {
      if (!reading) throw new Error('No reading available for prediction.');
      return predictionProvider.getPrediction(reading);
    },
    enabled: !!reading,
    refetchInterval: 3000
  });

  return {
    predictionQuery
  };
}

/**
 * Custom hook to retrieve active threshold alerts.
 */
export function useAlerts(sensorId: string = 'esp32_device_001') {
  const { alertProvider, mode } = useSensorContext();

  const alertsQuery = useQuery({
    queryKey: ['alerts', sensorId],
    queryFn: () => alertProvider.getAlerts(sensorId, mode === 'demo'),
    refetchInterval: 3000
  });

  return {
    alertsQuery
  };
}

/**
 * Custom hook to check node connectivity diagnostics.
 */
export function useSystemStatus() {
  const { systemProvider } = useSensorContext();

  const systemQuery = useQuery({
    queryKey: ['systemStatus'],
    queryFn: () => systemProvider.getSystemStatus(),
    refetchInterval: 5000 // Diagnostics can poll slightly slower
  });

  return {
    systemQuery
  };
}
