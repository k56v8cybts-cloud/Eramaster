// Admin-Schalter zum Bearbeiten der App: öffnet vorübergehend alle Stufen und Spiele.
// Es gibt ihn nur, wenn die App auf dem eigenen Rechner läuft, nie auf era-master.com.
// Gilt bis zum Ausschalten oder bis der Tab geschlossen wird (sessionStorage).

const KEY = 'geozeit_admin';

export const ADMIN_AVAILABLE = ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const isAdmin = () => ADMIN_AVAILABLE && sessionStorage.getItem(KEY) === 'an';

export function setAdmin(on) {
  if (on) sessionStorage.setItem(KEY, 'an');
  else sessionStorage.removeItem(KEY);
}
