// Erscheinungsbild: 'system' | 'light' | 'dark' (localStorage "geozeit_theme").
// Beim Start wendet bereits das Script in index.html die Wahl an (kein Aufblitzen).

const KEY = 'geozeit_theme';
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)');

export const getTheme = () => localStorage.getItem(KEY) || 'system';

export function setTheme(theme) {
  localStorage.setItem(KEY, theme);
  const dark = theme === 'dark' || (theme === 'system' && darkQuery().matches);
  document.documentElement.classList.toggle('dark', dark);
}
