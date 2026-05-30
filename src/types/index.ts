export interface VersionMetrics {
  mountTime: number | null;
  domNodes: number | null;
  jsHeapMB: number | null;
  clickLatency: number | null;
  eventListeners: number | null;
}

export type VersionKey = 'v1' | 'v2' | 'v3' | 'v4';

export interface MetricsState {
  v1: VersionMetrics;
  v2: VersionMetrics;
  v3: VersionMetrics;
  v4: VersionMetrics;
}

export const TOTAL_ITEMS = 1_000_000;

export const emptyMetrics = (): VersionMetrics => ({
  mountTime: null,
  domNodes: null,
  jsHeapMB: null,
  clickLatency: null,
  eventListeners: null,
});
