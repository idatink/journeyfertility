import { useSyncExternalStore } from 'react';

/** The moving artwork can be paused for good from the footer. Remembered on this device only. */
const KEY = 'jf-motion';
const listeners = new Set<() => void>();
let off = false;
try {
  off = localStorage.getItem(KEY) === 'off';
} catch {
  /* Private browsing: the choice lasts until the tab closes. */
}
const apply = () => document.documentElement.toggleAttribute('data-motion', off) && document.documentElement.setAttribute('data-motion', 'off');
apply();

export function toggleMotion() {
  off = !off;
  apply();
  try {
    if (off) localStorage.setItem(KEY, 'off');
    else localStorage.removeItem(KEY);
  } catch {
    /* As above. */
  }
  listeners.forEach((l) => l());
}

export const useMotionOff = () =>
  useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, () => off);
