import React, { useRef, useEffect, useState, useCallback } from 'react';
import { TOTAL_ITEMS } from '../types';
import { useMetrics } from '../context/MetricsContext';
import { measureDOMNodes, measureHeapMB } from '../hooks/usePerformanceMeasure';
import { StatusBar } from './StatusBar';

export function V3Native() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef<Uint8Array>(new Uint8Array(TOTAL_ITEMS));
  const [checkedCount, setCheckedCount] = useState(0);
  const [lastToggled, setLastToggled] = useState<number | null>(null);
  const [mountTime, setMountTime] = useState<number | null>(null);
  const [clickLatency, setClickLatency] = useState<number | null>(null);
  const [allChecked, setAllChecked] = useState(false);
  const { updateMetrics } = useMetrics();
  const initialized = useRef(false);

  useEffect(() => {
    // Guard against React StrictMode double-invocation
    if (initialized.current) return;
    const container = containerRef.current;
    if (!container) return;
    initialized.current = true;

    const t0 = performance.now();

    // Build DOM with DocumentFragment
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < TOTAL_ITEMS; i++) {
      const label = document.createElement('label');
      label.className = 'checkbox-label native-row';
      label.dataset.index = String(i);

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.className = 'checkbox-input';

      const span = document.createElement('span');
      span.className = 'checkbox-text';
      span.textContent = `Item ${i}`;

      label.appendChild(input);
      label.appendChild(span);
      fragment.appendChild(label);
    }
    container.appendChild(fragment);

    const mountT = parseFloat((performance.now() - t0).toFixed(2));
    setMountTime(mountT);
    const domNodes = measureDOMNodes();
    const jsHeapMB = measureHeapMB();
    updateMetrics('v3', { mountTime: mountT, domNodes, jsHeapMB, eventListeners: 1 });

    // Single delegated event listener
    const handleClick = (event: MouseEvent) => {
      const t1 = performance.now();
      const target = event.target as HTMLElement;
      const label = target.closest('label[data-index]') as HTMLLabelElement | null;
      if (!label) return;

      const index = Number(label.dataset.index);
      const input = label.querySelector('input') as HTMLInputElement;
      const newVal = stateRef.current[index] === 0 ? 1 : 0;
      stateRef.current[index] = newVal;
      input.checked = newVal === 1;

      // Count checked — use running delta to avoid full reduce on 1M items
      setCheckedCount(prev => {
        const newCount = newVal === 1 ? prev + 1 : prev - 1;
        setAllChecked(newCount === TOTAL_ITEMS);
        return newCount;
      });
      setLastToggled(index);

      requestAnimationFrame(() => {
        const lat = parseFloat((performance.now() - t1).toFixed(2));
        setClickLatency(lat);
        updateMetrics('v3', { clickLatency: lat });
      });
    };

    container.addEventListener('click', handleClick);
    return () => {
      container.removeEventListener('click', handleClick);
    };
  }, [updateMetrics]);

  const handleCheckAll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const inputs = container.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
    if (allChecked) {
      stateRef.current.fill(0);
      inputs.forEach(inp => { inp.checked = false; });
      setCheckedCount(0);
      setAllChecked(false);
    } else {
      stateRef.current.fill(1);
      inputs.forEach(inp => { inp.checked = true; });
      setCheckedCount(TOTAL_ITEMS);
      setAllChecked(true);
    }
  }, [allChecked]);

  return (
    <div className="version-container">
      <div className="version-header">
        <div className="version-badge v3">v3</div>
        <div>
          <h2 className="version-title">Native DOM</h2>
          <p className="version-desc">DocumentFragment · 1 event listener · useRef state</p>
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
      <div className="list-container native-list" ref={containerRef} />
    </div>
  );
}
