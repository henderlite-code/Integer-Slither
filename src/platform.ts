const memoryFallback = new Map<string, unknown>();

function getLocalStorageSafe(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const k = '__pf_probe__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
      return window.localStorage;
    }
  } catch {
    // Sandboxed iframe throws SecurityError
  }
  return null;
}

export async function storageGet<T>(key: string, defaultValue: T): Promise<T> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      const res = await Promise.race([
        pf.get<T>(key, defaultValue),
        new Promise<T>((resolve) => setTimeout(() => resolve(defaultValue), 600)),
      ]);
      return res === null || res === undefined ? defaultValue : res;
    } catch {
      return defaultValue;
    }
  }
  const ls = getLocalStorageSafe();
  if (ls) {
    try {
      const raw = ls.getItem(`integer_slither_${key}`);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {
      // ignore parse errors
    }
  }
  return memoryFallback.has(key) ? (memoryFallback.get(key) as T) : defaultValue;
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  memoryFallback.set(key, value);
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      await pf.set(key, value);
      return;
    } catch {
      // fallback silently
    }
  }
  const ls = getLocalStorageSafe();
  if (ls) {
    try {
      ls.setItem(`integer_slither_${key}`, JSON.stringify(value));
    } catch {
      // ignore quota errors
    }
  }
}

export function registerAutoSave(
  getter: () => Record<string, unknown>
): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    try {
      return pf.onAutoSave(() => getter(), { intervalMs: 10000 });
    } catch {
      return () => {};
    }
  }
  return () => {};
}

export function setTouchGamepad(active: boolean): void {
  try {
    if (active) {
      window.pillowfort?.gamepad?.setControls({ dpad: 'arrows' });
    } else {
      window.pillowfort?.gamepad?.setControls(null);
    }
  } catch {
    // ignore if gamepad script unavailable
  }
}
