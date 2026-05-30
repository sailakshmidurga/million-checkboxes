import React from 'react';

interface StatusBarProps {
  total: number;
  checked: number;
  lastToggled: number | null;
  mountTime: number | null;
  clickLatency: number | null;
}

export const StatusBar = React.memo(function StatusBar({
  total,
  checked,
  lastToggled,
  mountTime,
  clickLatency,
}: StatusBarProps) {
  return (
    <div className="status-bar">
      <span className="status-item">
        <span className="status-label">TOTAL</span>
        <span className="status-value">{total.toLocaleString()}</span>
      </span>
      <span className="status-item">
        <span className="status-label">CHECKED</span>
        <span className="status-value highlight">{checked.toLocaleString()}</span>
      </span>
      <span className="status-item">
        <span className="status-label">LAST TOGGLED</span>
        <span className="status-value">{lastToggled !== null ? `#${lastToggled.toLocaleString()}` : '—'}</span>
      </span>
      <span className="status-item">
        <span className="status-label">MOUNT</span>
        <span className="status-value perf">{mountTime !== null ? `${mountTime.toFixed(0)}ms` : '—'}</span>
      </span>
      <span className="status-item">
        <span className="status-label">CLICK LAT.</span>
        <span className="status-value perf">{clickLatency !== null ? `${clickLatency.toFixed(1)}ms` : '—'}</span>
      </span>
    </div>
  );
});
