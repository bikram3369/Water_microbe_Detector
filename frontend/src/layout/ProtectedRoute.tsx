import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Navigate } from 'react-router-dom';

import { authService } from '../services/authService';
import { getApiErrorMessage } from '../services/apiClient';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const verifySession = useCallback(async () => {
    setError(null);
    if (!authService.hasSession()) {
      setIsAuthenticated(false);
      return;
    }
    try {
      await authService.getCurrentUser();
      setIsAuthenticated(true);
    } catch (sessionError) {
      if (axios.isAxiosError(sessionError) && sessionError.response?.status === 401) {
        authService.clearSession();
        setIsAuthenticated(false);
      } else {
        setError(getApiErrorMessage(sessionError));
      }
    }
  }, []);

  useEffect(() => {
    void verifySession();
    const handleExpired = () => {
      authService.clearSession();
      setIsAuthenticated(false);
    };
    window.addEventListener('pathowatch-auth-expired', handleExpired);
    return () => window.removeEventListener('pathowatch-auth-expired', handleExpired);
  }, [verifySession]);

  if (isAuthenticated === false) {
    return <Navigate to="/login" replace />;
  }
  if (isAuthenticated === null || error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p role={error ? 'alert' : 'status'} className="text-sm text-slate-600">
          {error || 'Verifying your session…'}
        </p>
        {error && <button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-bold text-white" onClick={() => void verifySession()}>Retry</button>}
      </div>
    );
  }
  return <>{children}</>;
};

export default ProtectedRoute;
