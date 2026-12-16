import { useSyncExternalStore } from 'react';

/**
 * Saved clinics and tests. Kept on this device only, never sent anywhere: which fertility
 * clinics someone saves says something about their health.
 * Keys look like "ivf:crgh" (service:clinic) or "test:medichecks-amh".
 */
const KEY = 'jf-saved-v1';
let items: string[] = load();
const listeners = new Set<() => void>();

function load(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function set(next: string[]) {
  items = next;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    /* Private browsing: saved items last until the tab closes. */
  }
  listeners.forEach((l) => l());
}

export const toggleSaved = (id: string) => set(items.includes(id) ? items.filter((x) => x !== id) : [...items, id]);
export const clearSaved = () => set([]);

export function useSaved(): string[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => items,
    () => items,
  );
}
