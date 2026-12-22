import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'color-mode';

// Première visite : le réglage du système ; ensuite, le choix du visiteur (audit UX du 2026-11-29)
function readStoredMode() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

// État partagé : la Navbar (bouton) et les pages Astryx (<Theme mode>) lisent la même valeur
let mode = readStoredMode();
const listeners = new Set();
document.documentElement.dataset.siteTheme = mode;

function setMode(next) {
  mode = next;
  document.documentElement.dataset.siteTheme = mode;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Storage unavailable (private browsing): the choice just won't persist
  }
  listeners.forEach(listener => listener());
}

// Light/dark mode, applied as data-site-theme on <html> (see styles/global.css) and remembered per browser.
// Not data-theme: Astryx's <Theme> writes that attribute on <html> and removes it when the page unmounts.
export default function useColorMode() {
  const current = useSyncExternalStore(
    listener => { listeners.add(listener); return () => listeners.delete(listener); },
    () => mode,
  );
  const toggleMode = useCallback(() => setMode(mode === 'dark' ? 'light' : 'dark'), []);
  return { mode: current, toggleMode };
}
