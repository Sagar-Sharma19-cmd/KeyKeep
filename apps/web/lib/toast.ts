export interface Toast {
  id: number;
  message: string;
}

const NONE: Toast[] = [];
let toasts = NONE;
let nextId = 1;
const listeners = new Set<() => void>();

function update(next: Toast[]) {
  toasts = next;
  listeners.forEach((listener) => listener());
}

/** Confirms something that just succeeded. Show errors next to what failed instead. */
export function showToast(message: string) {
  // Only the last few stay, so that repeated actions cannot fill the screen.
  update([...toasts, { id: nextId++, message }].slice(-3));
}

export function dismissToast(id: number) {
  update(toasts.filter((toast) => toast.id !== id));
}

export const getToasts = () => toasts;
export const getServerToasts = () => NONE;

export function subscribeToToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
