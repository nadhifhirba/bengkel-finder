import { useSyncExternalStore } from 'react';

let current = '';
const listeners = new Set<() => void>();

export function setClosingNews(next: string) {
  if (next === current) return;
  current = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useClosingNews() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => '',
  );
}
