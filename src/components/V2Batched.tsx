import React, { useReducer, useEffect, useRef, useCallback, useState } from 'react';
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

interface RowProps {
  index: number;
  checked: boolean;
  dispatch: React.Dispatch<Action>;
  onLatency: (lat: number) => void;
}

const Row = React.memo(function Row({ index, checked, dispatch, onLatency }: RowProps) {
  return (
    <div className="list-row">
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={checked}
          onChange={() => {
            const t0 = performance.now();
            dispatch({ type: 'TOGGLE', index });
            requestAnimationFrame(() => {
              onLatency(parseFloat((performance.now() - t0).toFixed(2)));
            });
          }}
          className="checkbox-input"
        />
        <span className="checkbox-text">Item {index}</span>
      </label>
    </div>
  );
});

export function V2Batched() {
  const [state, dispatch] = useReducer(reducer, null, () => new Uint8Array(TOTAL_ITEMS));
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
    updateMetrics('v2', { mountTime: t, domNodes, jsHeapMB, eventListeners: TOTAL_ITEMS });
  }, [updateMetrics]);

  const checkedCount = state.reduce((sum, v) => sum + v, 0);
  const allChecked = checkedCount === TOTAL_ITEMS;

  const handleLatency = useCallback((lat: number) => {
    setClickLatency(lat);
    updateMetrics('v2', { clickLatency: lat });
  }, [updateMetrics]);

  const wrappedDispatch = useCallback((action: Action & { index?: number }) => {
    if ('index' in action && action.index !== undefined) setLastToggled(action.index);
    dispatch(action);
  }, []);

  return (
    <div className="version-container">
      <div className="version-header">
        <div className="version-badge v2">v2</div>
        <div>
          <h2 className="version-title">Batched React</h2>
          <p className="version-desc">useReducer · Uint8Array state · React.memo rows</p>
        </div>
        <button className="btn-check-all" onClick={() => {
          dispatch(allChecked ? { type: 'UNCHECK_ALL' } : { type: 'CHECK_ALL' });
        }}>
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
          <Row
            key={i}
            index={i}
            checked={state[i] === 1}
            dispatch={wrappedDispatch}
            onLatency={handleLatency}
          />
        ))}
      </div>
    </div>
  );
}
