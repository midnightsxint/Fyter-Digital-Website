// Run before hydration under the same-origin script policy used in production.
import { resolveInitialTheme } from '../sensory/sensoryCore';
import { rememberInterface } from './preferences';

try {
  if (rememberInterface()) {
    const theme = resolveInitialTheme(localStorage.getItem('fyter-theme-mode'), true);
    const dark = theme !== 'civic-paper';
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle('dark', dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#071B3A' : '#ffffff');
  }
} catch {
  // The static HTML already specifies the default theme if storage is unavailable.
}
