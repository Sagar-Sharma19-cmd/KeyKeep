/**
 * A localStorage entry that components can subscribe to with `useSyncExternalStore`.
 * Changes made in other tabs are reported too.
 */
export function createStoredValue(key: string) {
  const listeners = new Set<() => void>();

  const onStorage = (event: StorageEvent) => {
    // key is null when another tab clears all of localStorage
    if (event.key === key || event.key === null) {
      listeners.forEach((listener) => listener());
    }
  };

  return {
    get: (): string | null => localStorage.getItem(key),

    set(value: string | null) {
      if (value === null) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, value);
      }
      listeners.forEach((listener) => listener());
    },

    subscribe(listener: () => void) {
      if (listeners.size === 0) {
        window.addEventListener("storage", onStorage);
      }
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
  };
}
