import React from 'react';
import { useMetrics } from '../context/MetricsContext';
import { VersionKey } from '../types';

const versions: { key: VersionKey; label: string; color: string }[] = [
  { key: 'v1', label: 'v1 Naive', color: '#ef4444' },
  { key: 'v2', label: 'v2 Batched', color: '#f97316' },
  { key: 'v3', label: 'v3 Native', color: '#22c55e' },
  { key: 'v4', label: 'v4 Virtual', color: '#3b82f6' },
];

const rows = [
  { key: 'mountTime', label: 'Mount Time', unit: 'ms', lower: true },
  { key: 'domNodes', label: 'DOM Nodes', unit: '', lower: true },
  { key: 'jsHeapMB', label: 'JS Heap', unit: 'MB', lower: true },
  { key: 'clickLatency', label: 'Click Latency', unit: 'ms', lower: true },
  { key: 'eventListeners', label: 'Event Listeners', unit: '', lower: true },
] as const;

type MetricKey = typeof rows[number]['key'];

function fmt(val: number | null, unit: string): string {
  if (val === null) return '—';
  return `${val.toLocaleString()}${unit ? ' ' + unit : ''}`;
}

function getBest(key: MetricKey, metrics: ReturnType<typeof useMetrics>['metrics']): number | null {
  const vals = versions.map(v => metrics[v.key][key]).filter((v): v is number => v !== null);
  if (vals.length === 0) return null;
  return Math.min(...vals);
}

function getRating(val: number | null, best: number | null): 'best' | 'good' | 'bad' | 'none' {
  if (val === null || best === null) return 'none';
  if (val === best) return 'best';
  if (val <= best * 2) return 'good';
  return 'bad';
}

export function MetricsDashboard() {
  const { metrics } = useMetrics();

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2 className="dashboard-title">Performance Metrics Dashboard</h2>
        <p className="dashboard-subtitle">
          Visit each tab to populate metrics. Data persists as you navigate.
        </p>
      </div>

      <div className="metrics-table-wrapper">
        <table className="metrics-table">
          <thead>
            <tr>
              <th className="th-metric">Metric</th>
              {versions.map(v => (
                <th key={v.key} style={{ '--accent': v.color } as React.CSSProperties} className="th-version">
                  <span className="version-pill" style={{ background: v.color }}>{v.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const best = getBest(row.key, metrics);
              return (
                <tr key={row.key} className="metrics-row">
                  <td className="td-metric">{row.label}</td>
                  {versions.map(v => {
                    const val = metrics[v.key][row.key];
                    const rating = getRating(val, best);
                    return (
                      <td key={v.key} className={`td-value rating-${rating}`}>
                        {fmt(val, row.unit)}
                        {rating === 'best' && val !== null && <span className="best-badge">BEST</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="insights-grid">
        <div className="insight-card">
          <div className="insight-icon">⚡</div>
          <h3>v3 Native DOM</h3>
          <p>Fastest mount — bypasses React reconciliation entirely. DocumentFragment builds the full list in one DOM write. Single event listener handles 1M items.</p>
        </div>
        <div className="insight-card">
          <div className="insight-icon">🔮</div>
          <h3>v4 Virtualized</h3>
          <p>Lowest memory footprint and instant interaction. Only ~30 DOM nodes regardless of list size. Best for interactive, scrollable lists.</p>
        </div>
        <div className="insight-card">
          <div className="insight-icon">🐢</div>
          <h3>v1 Naive</h3>
          <p>Worst performer across all metrics. Creates 1M React components, 1M event handlers. Mount can take 10–30 seconds. Serves as the baseline.</p>
        </div>
        <div className="insight-card">
          <div className="insight-icon">📦</div>
          <h3>v2 Batched</h3>
          <p>Significant memory improvement via Uint8Array (1MB vs 50MB+). React.memo prevents unnecessary re-renders. Mount still slow due to React overhead.</p>
        </div>
      </div>
    </div>
  );
}
