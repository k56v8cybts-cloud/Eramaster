// Admin-Schalter zum Bearbeiten der App: öffnet vorübergehend alle Stufen und Spiele.
// Es gibt ihn nur, wenn die App auf dem eigenen Rechner läuft, nie auf era-master.com und nie in der iPhone-App
// (die läuft intern ebenfalls unter „localhost").
// Gilt bis zum Ausschalten oder bis der Tab geschlossen wird (sessionStorage).

import { IS_APP } from './plattform.js';

const KEY = 'geozeit_admin';

export const ADMIN_AVAILABLE = !IS_APP && ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const isAdmin = () => ADMIN_AVAILABLE && sessionStorage.getItem(KEY) === 'an';

export function setAdmin(on) {
  if (on) sessionStorage.setItem(KEY, 'an');
  else sessionStorage.removeItem(KEY);
}
