// Abzeichen & Freischaltung des geführten Wegs.
//
// Jedes Abzeichen hat eine Bedingung (check), die aus den vorhandenen Fortschrittsdaten
// berechnet wird. Einmal verdiente Abzeichen werden zusätzlich dauerhaft festgehalten
// (localStorage "geozeit_badges": { [id]: Zeitstempel }), damit sie nicht wieder
// verschwinden, wenn ältere Spielläufe aus der Liste fallen.

import {
  Circle, Layers, Grid3x3, GraduationCap, Skull, Footprints, Dna, Flame,
  CalendarDays, CalendarCheck, Ruler, Compass, BookOpen, Brain,
} from 'lucide-react';
import { readJson, writeJson } from './storage';
import { getRuns, bestStreak } from './runs';
import { longestDayStreak } from './progress';
import { getDiscovered, getRead } from './discovery';
import { loadProgress } from './srs';
import { DISCOVER_ITEMS } from './timelineItems';
import { PATH } from './games';

const BADGES_KEY = 'geozeit_badges';

const errorFree = (gameId) => getRuns(gameId).some((r) => r.errors === 0);
const allIn = (items, seen) => items.every((i) => seen.has(i.id));
const UNIT_ITEMS = DISCOVER_ITEMS.filter((i) => i.topic === 'units');
const solidCards = () => Object.values(loadProgress()).filter((c) => c?.b >= 3).length;

// Alle Abzeichen der Sammlung (Erfolge-Tab)
export const BADGES = [
  { id: 'eons',        name: 'Äonen-Meister',      icon: Circle,        color: '#0EA5B7', hint: 'Hole drei Sterne bei den Äonen.',                 check: () => errorFree('eons') },
  { id: 'eras',        name: 'Ären-Meister',       icon: Layers,        color: '#2A9D8F', hint: 'Hole drei Sterne bei den Ären.',                  check: () => errorFree('eras') },
  { id: 'periods',     name: 'Perioden-Meister',   icon: Grid3x3,       color: '#4FA64E', hint: 'Hole drei Sterne bei den Perioden.',              check: () => errorFree('periods') },
  { id: 'expert',      name: 'Experten-Meister',   icon: GraduationCap, color: '#E4572E', hint: 'Hole drei Sterne in der Expertenrunde.',               check: () => errorFree('expert') },
  { id: 'bigfive',     name: 'Big-Five-Kenner',    icon: Skull,         color: '#C1443B', hint: 'Hole drei Sterne beim Massenaussterben.',                  check: () => errorFree('bigfive') },
  { id: 'creatures',   name: 'Urzeit-Kenner',      icon: Footprints,    color: '#2A9D8F', hint: 'Hole drei Sterne bei den Lebewesen.',      check: () => errorFree('creatures') },
  { id: 'milestones',  name: 'Evolutions-Meister', icon: Dna,           color: '#7C5CD6', hint: 'Hole drei Sterne bei den Meilensteinen.',     check: () => errorFree('milestones') },
  { id: 'olderthan',   name: 'Zeitgefühl',         icon: Flame,         color: '#E4902E', hint: 'Erreiche eine Streak von 10 bei „Was ist älter?".',       check: () => bestStreak() >= 10 },
  { id: 'olderthan25', name: 'Zeitinstinkt',       icon: Flame,         color: '#D9482B', hint: 'Erreiche eine Streak von 25 bei „Was ist älter?".',       check: () => bestStreak() >= 25 },
  { id: 'days3',       name: 'Dranbleiber',        icon: CalendarDays,  color: '#3B82C4', hint: 'Spiele, übe oder lies an 3 Tagen in Folge.',              check: () => longestDayStreak() >= 3 },
  { id: 'days7',       name: 'Wochenserie',        icon: CalendarCheck, color: '#2563A8', hint: 'Spiele, übe oder lies an 7 Tagen in Folge.',              check: () => longestDayStreak() >= 7 },
  { id: 'timeline',    name: 'Zeitreisender',      icon: Ruler,         color: '#8B6DD6', hint: 'Entdecke alle Epochen im Zeitstrahl.', check: () => allIn(UNIT_ITEMS, getDiscovered()) },
  { id: 'explorer',    name: 'Entdecker',          icon: Compass,       color: '#0E8CA8', hint: 'Entdecke alle Inhalte im Zeitstrahl.',                    check: () => allIn(DISCOVER_ITEMS, getDiscovered()) },
  { id: 'reader',      name: 'Bücherwurm',         icon: BookOpen,      color: '#B7791F', hint: 'Lies die Lernkarten aller Epochen.',              check: () => allIn(UNIT_ITEMS, getRead()) },
  { id: 'cards50',     name: 'Karteikasten-Profi', icon: Brain,         color: '#D9793B', hint: 'Bringe beim Üben 50 Karten zum Sitzen.',                check: () => solidCards() >= 50 },
];

const BADGE_BY_ID = Object.fromEntries(BADGES.map((b) => [b.id, b]));

const earnedMap = () => readJson(BADGES_KEY, {});

// Ist ein Abzeichen verdient? (festgehalten ODER Bedingung aktuell erfüllt)
export function isEarned(badgeId) {
  const badge = BADGE_BY_ID[badgeId];
  if (!badge) return false;
  return Boolean(earnedMap()[badgeId]) || badge.check();
}

// Prüft alle Abzeichen, hält neu verdiente fest und gibt sie zurück (für die Einblendung).
// Beim allerersten Aufruf wird der bisherige Stand still übernommen.
export function refreshBadges() {
  const firstRun = localStorage.getItem(BADGES_KEY) === null;
  const earned = earnedMap();
  const fresh = [];
  for (const badge of BADGES) {
    if (!earned[badge.id] && badge.check()) {
      earned[badge.id] = Date.now();
      fresh.push(badge);
    }
  }
  if (fresh.length > 0 || firstRun) {
    writeJson(BADGES_KEY, earned);
  }
  return firstRun ? [] : fresh;
}

// Stufe auf dem geführten Weg vor diesem Spiel (null = Anfang oder kein Teil des Wegs)
export function previousOnPath(gameId) {
  return PATH[PATH.findIndex((g) => g.id === gameId) - 1] || null;
}

// Spielbar? Auf dem Weg erst, wenn die Stufe davor fehlerfrei geschafft ist; sonst immer.
export function isUnlocked(gameId) {
  const prev = previousOnPath(gameId);
  return !prev || isEarned(prev.id);
}

export function nextOnPath(gameId) {
  const i = PATH.findIndex((g) => g.id === gameId);
  return i === -1 ? null : PATH[i + 1] || null;
}
