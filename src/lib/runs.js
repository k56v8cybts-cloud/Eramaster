// Gespeicherte Spielläufe je Spiel: localStorage "geozeit_runs_<spiel>", neueste zuerst.
//   Zuordnungsspiele: { errors, total, elapsed, coarse?, bigFive?, date } (coarse: grobe Antworten, bigFive: alle Massenaussterben ohne Fehler)
//       „Was ist älter?": { streak, date }
// Ältere Läufe haben zusätzlich gameType; eine Prüfung mit Fehler war ein Abbruch.

import { readJson, writeJson } from './storage';

export const RUNS_PREFIX = 'geozeit_runs_';
const MAX_RUNS = 50;

const isComplete = (r) => typeof r.errors === 'number' && (r.errors === 0 || r.gameType !== 'exam');
const isBetter = (a, b) => (typeof a.streak === 'number' ? a.streak > (b.streak ?? -1) : a.errors < b.errors || (a.errors === b.errors && (a.coarse || 0) < (b.coarse || 0)));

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

// Drei Sterne zum Start, jeder Fehler kostet einen. Auch ohne Sterne zählt die Runde als geschafft.
// Grobe Antworten (Ära oder Äon statt Periode) sind kein Fehler: Sie bringen nur weniger Punkte.
export const starsForRun = ({ errors }) => Math.max(0, 3 - errors);

// „Was ist älter?": so viele Richtige in Folge braucht es für den 1., 2. und 3. Stern
export const STREAK_STARS = [5, 10, 20];
export const starsForStreak = (streak) => STREAK_STARS.filter((n) => streak >= n).length;

export const isDone = (gameId) => getRuns(gameId).some(isComplete);

export function getStars(gameId) {
  if (gameId === 'olderthan') return starsForStreak(bestStreak());
  return getRuns(gameId).filter(isComplete)
    .reduce((m, r) => Math.max(m, starsForRun(r)), 0);
}
