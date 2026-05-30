import React, { useState, lazy, Suspense } from 'react';
import { MetricsProvider } from './context/MetricsContext';
import { MetricsDashboard } from './components/MetricsDashboard';

const V1Naive = lazy(() => import('./components/V1Naive').then(m => ({ default: m.V1Naive })));
const V2Batched = lazy(() => import('./components/V2Batched').then(m => ({ default: m.V2Batched })));
const V3Native = lazy(() => import('./components/V3Native').then(m => ({ default: m.V3Native })));
const V4Virtual = lazy(() => import('./components/V4Virtual').then(m => ({ default: m.V4Virtual })));

type Tab = 'v1' | 'v2' | 'v3' | 'v4' | 'metrics';

const tabs: { id: Tab; label: string; badge?: string }[] = [
  { id: 'v1', label: 'v1 Naive', badge: 'slow' },
  { id: 'v2', label: 'v2 Batched', badge: 'better' },
  { id: 'v3', label: 'v3 Native', badge: 'fast' },
  { id: 'v4', label: 'v4 Virtual', badge: 'best' },
  { id: 'metrics', label: 'Metrics Dashboard' },
];

function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="loading-screen">
      <div className="loading-spinner" />
      <p className="loading-text">Mounting {label}…</p>
      <p className="loading-warn">This may take several seconds for v1 and v2</p>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('v4');
  const [mounted, setMounted] = useState<Set<Tab>>(new Set(['v4']));

  function handleTab(tab: Tab) {
    setActiveTab(tab);
    setMounted(prev => new Set([...prev, tab]));
  }

  return (
    <MetricsProvider>
      <div className="app">
        <header className="app-header">
          <div className="header-inner">
            <div className="logo">
              <span className="logo-icon">☑</span>
              <span className="logo-text">Million<span className="logo-accent">Boxes</span></span>
            </div>
            <p className="header-tagline">1,000,000 checkboxes · 4 performance strategies</p>
          </div>
        </header>

        <nav className="tab-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'tab-active' : ''} tab-${tab.id}`}
              onClick={() => handleTab(tab.id)}
            >
              {tab.label}
              {tab.badge && <span className={`tab-badge badge-${tab.badge}`}>{tab.badge}</span>}
            </button>
          ))}
        </nav>

        <main className="app-main">
          {/* Metrics tab */}
          <div style={{ display: activeTab === 'metrics' ? 'flex' : 'none', height: '100%', flexDirection: 'column' }}>
            <MetricsDashboard />
          </div>

          {/* Version tabs — kept mounted (display:none) so metrics persist */}
          {(['v1', 'v2', 'v3', 'v4'] as const).map(v => (
            mounted.has(v) && (
              <div
                key={v}
                style={{
                  display: activeTab === v ? 'flex' : 'none',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <Suspense fallback={<LoadingScreen label={v} />}>
                  {v === 'v1' && <V1Naive />}
                  {v === 'v2' && <V2Batched />}
                  {v === 'v3' && <V3Native />}
                  {v === 'v4' && <V4Virtual />}
                </Suspense>
              </div>
            )
          ))}
        </main>
      </div>
    </MetricsProvider>
  );
}
