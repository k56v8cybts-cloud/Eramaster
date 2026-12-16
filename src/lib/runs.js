// Gespeicherte Spielläufe je Spiel: localStorage "geozeit_runs_<spiel>", neueste zuerst.
//   Zuordnungsspiele: { errors, total, elapsed, date }     „Was ist älter?": { streak, date }
// Ältere Läufe haben zusätzlich gameType; eine Prüfung mit Fehler war ein Abbruch.

import { readJson, writeJson } from './storage';

export const RUNS_PREFIX = 'geozeit_runs_';
const MAX_RUNS = 50;

const isComplete = (r) => typeof r.errors === 'number' && (r.errors === 0 || r.gameType !== 'exam');
const isBetter = (a, b) => (typeof a.streak === 'number' ? a.streak > (b.streak ?? -1) : a.errors < b.errors);

export const getRuns = (gameId) => readJson(RUNS_PREFIX + gameId, []);

// Auf MAX_RUNS kürzen, dabei den besten Lauf immer behalten
export function trimRuns(runs) {
  if (runs.length <= MAX_RUNS) return runs;
  const best = runs
    .filter((r) => typeof r.streak === 'number' || isComplete(r))
    .reduce((b, r) => (!b || isBetter(r, b) ? r : b), null);
  const recent = runs.slice(0, MAX_RUNS);
  return !best || recent.includes(best) ? recent : [...recent.slice(0, MAX_RUNS - 1), best];
}

export function saveRun(gameId, run) {
  writeJson(RUNS_PREFIX + gameId, trimRuns([{ ...run, date: Date.now() }, ...getRuns(gameId)]));
}

export const bestStreak = () => getRuns('olderthan').reduce((m, r) => Math.max(m, r.streak || 0), 0);

// Sterne: 3 = fehlerfrei, 2 = wenige Fehler (bis 15 %), 1 = geschafft
export function starsForErrors(errors, total) {
  if (errors === 0) return 3;
  return errors <= Math.max(1, Math.round(total * 0.15)) ? 2 : 1;
}

export function getStars(gameId) {
  return getRuns(gameId).filter(isComplete)
    .reduce((m, r) => Math.max(m, starsForErrors(r.errors, r.total || 1)), 0);
}
