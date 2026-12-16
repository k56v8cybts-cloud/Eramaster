// Was im Zeitstrahl schon entdeckt (gesehen) und gelesen (Lernkarte geöffnet) wurde.
// Beides sind Listen von Eintrags-ids aus timelineItems.js.

import { readJson, writeJson } from './storage';
import { addPoints, POINTS } from './progress';

const DISCOVERED_KEY = 'geozeit_discovered';
const READ_KEY = 'geozeit_read';

export const getDiscovered = () => new Set(readJson(DISCOVERED_KEY, []));
export const getRead = () => new Set(readJson(READ_KEY, []));

function add(key, id) {
  const list = readJson(key, []);
  if (list.includes(id)) return false;
  writeJson(key, [...list, id]);
  return true;
}

export const markDiscovered = (id) => add(DISCOVERED_KEY, id);

// Lernkarte geöffnet: zählt als entdeckt und bringt beim ersten Mal Punkte
export function markRead(id) {
  markDiscovered(id);
  if (add(READ_KEY, id)) addPoints(POINTS.read);
}
