import React, { createContext, useContext, useState, useCallback } from 'react';
import { MetricsState, VersionKey, VersionMetrics, emptyMetrics } from '../types';

interface MetricsContextValue {
  metrics: MetricsState;
  updateMetrics: (version: VersionKey, data: Partial<VersionMetrics>) => void;
}

const MetricsContext = createContext<MetricsContextValue | null>(null);

export function MetricsProvider({ children }: { children: React.ReactNode }) {
  const [metrics, setMetrics] = useState<MetricsState>({
    v1: emptyMetrics(),
    v2: emptyMetrics(),
    v3: emptyMetrics(),
    v4: emptyMetrics(),
  });

  const updateMetrics = useCallback((version: VersionKey, data: Partial<VersionMetrics>) => {
    setMetrics(prev => ({
      ...prev,
      [version]: { ...prev[version], ...data },
    }));
  }, []);

  return (
    <MetricsContext.Provider value={{ metrics, updateMetrics }}>
      {children}
    </MetricsContext.Provider>
  );
}

export function useMetrics() {
  const ctx = useContext(MetricsContext);
  if (!ctx) throw new Error('useMetrics must be used within MetricsProvider');
  return ctx;
}
