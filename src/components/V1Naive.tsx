import React, { useState, useEffect, useRef } from 'react';
import { TOTAL_ITEMS } from '../types';
import { useMetrics } from '../context/MetricsContext';
import { measureDOMNodes, measureHeapMB } from '../hooks/usePerformanceMeasure';
import { StatusBar } from './StatusBar';

export function V1Naive() {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [lastToggled, setLastToggled] = useState<number | null>(null);
  const [mountTime, setMountTime] = useState<number | null>(null);
  const [clickLatency, setClickLatency] = useState<number | null>(null);
  const { updateMetrics } = useMetrics();
  const mountStart = useRef(performance.now());
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    const t = parseFloat((performance.now() - mountStart.current).toFixed(2));
    setMountTime(t);
    const domNodes = measureDOMNodes();
    const jsHeapMB = measureHeapMB();
    updateMetrics('v1', {
      mountTime: t,
      domNodes,
      jsHeapMB,
      eventListeners: TOTAL_ITEMS,
    });
  }, [updateMetrics]);

  const checkedCount = Object.values(checked).filter(Boolean).length;
  const allChecked = checkedCount === TOTAL_ITEMS;

  function handleChange(index: number) {
    const t0 = performance.now();
    setChecked(prev => {
      const next = { ...prev, [index]: !prev[index] };
      return next;
    });
    setLastToggled(index);
    requestAnimationFrame(() => {
      const lat = parseFloat((performance.now() - t0).toFixed(2));
      setClickLatency(lat);
      updateMetrics('v1', { clickLatency: lat });
    });
  }

  function handleCheckAll() {
    if (allChecked) {
      setChecked({});
    } else {
      const all: Record<number, boolean> = {};
      for (let i = 0; i < TOTAL_ITEMS; i++) all[i] = true;
      setChecked(all);
    }
  }

  return (
    <div className="version-container">
      <div className="version-header">
        <div className="version-badge v1">v1</div>
        <div>
          <h2 className="version-title">Naive React</h2>
          <p className="version-desc">1,000,000 components · Inline handlers · No optimization</p>
        </div>
        <button className="btn-check-all" onClick={handleCheckAll}>
          {allChecked ? 'Uncheck All' : 'Check All'}
        </button>
      </div>
      <StatusBar
        total={TOTAL_ITEMS}
        checked={checkedCount}
        lastToggled={lastToggled}
        mountTime={mountTime}
        clickLatency={clickLatency}
      />
      <div className="list-container">
        {Array.from({ length: TOTAL_ITEMS }, (_, i) => (
          <div key={i} className="list-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={!!checked[i]}
                onChange={() => handleChange(i)}
                className="checkbox-input"
              />
              <span className="checkbox-text">Item {i}</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
