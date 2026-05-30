interface PerfMemory {
  usedJSHeapSize: number;
}

declare global {
  interface Performance {
    memory?: PerfMemory;
  }
}

export function measureDOMNodes(): number {
  return document.querySelectorAll('*').length;
}

export function measureHeapMB(): number | null {
  const mem = performance.memory;
  if (!mem) return null;
  return parseFloat((mem.usedJSHeapSize / 1024 / 1024).toFixed(2));
}
