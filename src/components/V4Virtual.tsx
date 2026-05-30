import React, { useReducer, useEffect, useRef, useCallback, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { TOTAL_ITEMS } from '../types';
import { useMetrics } from '../context/MetricsContext';
import { measureDOMNodes, measureHeapMB } from '../hooks/usePerformanceMeasure';
import { StatusBar } from './StatusBar';

type Action =
  | { type: 'TOGGLE'; index: number }
  | { type: 'CHECK_ALL' }
  | { type: 'UNCHECK_ALL' };

function reducer(state: Uint8Array, action: Action): Uint8Array {
  if (action.type === 'TOGGLE') {
    const next = state.slice();
    next[action.index] = state[action.index] === 0 ? 1 : 0;
    return next;
  }
  if (action.type === 'CHECK_ALL') {
    const next = new Uint8Array(TOTAL_ITEMS);
    next.fill(1);
    return next;
  }
  if (action.type === 'UNCHECK_ALL') {
    return new Uint8Array(TOTAL_ITEMS);
  }
  return state;
}

interface VRowProps {
  index: number;
  checked: boolean;
  dispatch: React.Dispatch<Action>;
  onLatency: (l: number) => void;
  onToggle: (i: number) => void;
  style: React.CSSProperties;
}

const VRow = React.memo(function VRow({ index, checked, dispatch, onLatency, onToggle, style }: VRowProps) {
  return (
    <div style={style} className="virtual-row">
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={checked}
          className="checkbox-input"
          onChange={() => {
            const t0 = performance.now();
            dispatch({ type: 'TOGGLE', index });
            onToggle(index);
            requestAnimationFrame(() => {
              onLatency(parseFloat((performance.now() - t0).toFixed(2)));
            });
          }}
        />
        <span className="checkbox-text">Item {index}</span>
      </label>
    </div>
  );
});

export function V4Virtual() {
  const [state, dispatch] = useReducer(reducer, null, () => new Uint8Array(TOTAL_ITEMS));
  const [lastToggled, setLastToggled] = useState<number | null>(null);
  const [mountTime, setMountTime] = useState<number | null>(null);
  const [clickLatency, setClickLatency] = useState<number | null>(null);
  const { updateMetrics } = useMetrics();
  const parentRef = useRef<HTMLDivElement>(null);
  const mountStart = useRef(performance.now());
  const mounted = useRef(false);

  const rowVirtualizer = useVirtualizer({
    count: TOTAL_ITEMS,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 32,
    overscan: 10,
  });

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;
    const t = parseFloat((performance.now() - mountStart.current).toFixed(2));
    setMountTime(t);
    const domNodes = measureDOMNodes();
    const jsHeapMB = measureHeapMB();
    updateMetrics('v4', { mountTime: t, domNodes, jsHeapMB, eventListeners: rowVirtualizer.getVirtualItems().length });
  }, [updateMetrics, rowVirtualizer]);

  const checkedCount = state.reduce((s, v) => s + v, 0);
  const allChecked = checkedCount === TOTAL_ITEMS;

  const handleLatency = useCallback((lat: number) => {
    setClickLatency(lat);
    updateMetrics('v4', { clickLatency: lat });
  }, [updateMetrics]);

  const handleToggle = useCallback((i: number) => setLastToggled(i), []);

  const scrollToRandom = () => {
    const idx = Math.floor(Math.random() * TOTAL_ITEMS);
    rowVirtualizer.scrollToIndex(idx, { align: 'center' });
  };

  return (
    <div className="version-container">
      <div className="version-header">
        <div className="version-badge v4">v4</div>
        <div>
          <h2 className="version-title">Virtualized React</h2>
          <p className="version-desc">@tanstack/react-virtual · Only visible rows rendered</p>
        </div>
        <div className="header-actions">
          <button className="btn-secondary" onClick={scrollToRandom}>Scroll Random</button>
          <button className="btn-check-all" onClick={() => dispatch(allChecked ? { type: 'UNCHECK_ALL' } : { type: 'CHECK_ALL' })}>
            {allChecked ? 'Uncheck All' : 'Check All'}
          </button>
        </div>
      </div>
      <StatusBar
        total={TOTAL_ITEMS}
        checked={checkedCount}
        lastToggled={lastToggled}
        mountTime={mountTime}
        clickLatency={clickLatency}
      />
      <div ref={parentRef} className="virtual-scroll-container">
        <div style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}>
          {rowVirtualizer.getVirtualItems().map(virtualItem => (
            <VRow
              key={virtualItem.index}
              index={virtualItem.index}
              checked={state[virtualItem.index] === 1}
              dispatch={dispatch}
              onLatency={handleLatency}
              onToggle={handleToggle}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
