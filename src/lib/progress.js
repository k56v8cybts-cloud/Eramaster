// Punkte, Tagesziel, Tagesserie und Rang – die Spielmechanik, die alle Bereiche verbindet.
//
// Einzige Datenquelle: localStorage "geozeit_days" = { "2026-12-16": Punkte, …, start: Punkte }
//   "start" enthält einmalig die Punkte für Fortschritt aus der Zeit vor dem Punktesystem.

import { useState, useEffect } from 'react';
import { readJson, writeJson } from './storage';
import { RUNS_PREFIX } from './runs';
import { getById } from './geoUtils';

export const DAYS_KEY = 'geozeit_days';
export const DAILY_GOAL = 100;
export const POINTS = { right: 10, retry: 5, read: 5, era: 4, eon: 2 }; // era/eon: grobe Antwort statt der Periode
const CHANGE_EVENT = 'geozeit-progress';

// Rang = wie weit man auf der Reise von der Entstehung der Erde bis heute gekommen ist
export const RANKS = [
  ['hadean', 0], ['archean', 100], ['proterozoic', 250], ['ediacaran', 500], ['cambrian', 800],
  ['ordovician', 1200], ['silurian', 1700], ['devonian', 2300], ['carboniferous', 3000], ['permian', 3800],
  ['triassic', 4700], ['jurassic', 5700], ['cretaceous', 6800], ['paleogene', 8000], ['neogene', 9500],
  ['quaternary', 12000],
].map(([id, from]) => ({ id, from, name: getById(id).name, color: getById(id).color }));

// ----- Tage -----

const pad = (n) => String(n).padStart(2, '0');
const dayKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };

function allRuns() {
  const runs = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(RUNS_PREFIX)) runs.push(...readJson(key, []));
  }
  return runs;
}

// Punkte für Läufe und Karten, die vor dem Punktesystem entstanden sind
export function legacyPoints() {
  const fromRuns = allRuns().reduce((s, r) => s + (r.streak || (r.errors === 0 || r.gameType === 'training' ? r.total : 0) || 0), 0);
  const fromCards = Object.values(readJson('geozeit_cards', {})).reduce((s, c) => s + (c?.r || 0), 0);
  return (fromRuns + fromCards) * POINTS.right;
}

function loadDays() {
  let days = readJson(DAYS_KEY, null);
  if (!days) {
    days = { start: legacyPoints() };
    writeJson(DAYS_KEY, days);
  }
  return days;
}

function activeDays(days) {
  const keys = new Set(Object.keys(days).filter((k) => k !== 'start'));
  allRuns().forEach((r) => r.date && keys.add(dayKey(r.date)));
  return Array.from(keys, dayNumber).sort((a, b) => a - b);
}

// ----- Ändern -----

export function addPoints(n) {
  const days = loadDays();
  const today = dayKey(Date.now());
  writeJson(DAYS_KEY, { ...days, [today]: (days[today] || 0) + n });
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// ----- Lesen -----

export function longestDayStreak() {
  let best = 0;
  let run = 0;
  activeDays(loadDays()).forEach((d, i, all) => {
    run = i > 0 && d === all[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

export function getProgress() {
  const days = loadDays();
  const todayKey = dayKey(Date.now());
  const active = new Set(activeDays(days));
  const today = dayNumber(todayKey);

  // laufende Serie: zählt ab heute, oder ab gestern, solange heute noch offen ist
  let streak = 0;
  for (let d = active.has(today) ? today : today - 1; active.has(d); d--) streak++;

  const points = Object.values(days).reduce((s, n) => s + n, 0);
  const index = RANKS.findLastIndex((r) => points >= r.from);
  const rank = RANKS[index];
  const next = RANKS[index + 1] || null;
  return {
    points,
    pointsToday: days[todayKey] || 0,
    activeToday: active.has(today),
    streak,
    rankIndex: index,
    rank,
    next,
    rankPct: next ? ((points - rank.from) / (next.from - rank.from)) * 100 : 100,
  };
}

export function useProgress() {
  const [progress, setProgress] = useState(getProgress);
  useEffect(() => {
    const update = () => setProgress(getProgress());
    const events = [CHANGE_EVENT, 'geozeit-synced', 'visibilitychange'];
    events.forEach((e) => window.addEventListener(e, update));
    return () => events.forEach((e) => window.removeEventListener(e, update));
  }, []);
  return progress;
}
