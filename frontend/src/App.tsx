import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './contexts/ThemeContext';
import { SensorContextProvider } from './contexts/SensorContext';
import AppRoutes from './routes/AppRoutes';

// Create a client for TanStack query caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SensorContextProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </SensorContextProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
export default App;
