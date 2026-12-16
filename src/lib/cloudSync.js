import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { readJson, writeJson } from '@/lib/storage';
import { RUNS_PREFIX, trimRuns } from '@/lib/runs';
import { DAYS_KEY, legacyPoints } from '@/lib/progress';

// Spiegelt den lokal gespeicherten Fortschritt in die Firestore-Datenbank des
// angemeldeten Kontos und wieder zurück. Beim Login werden lokaler und
// Cloud-Stand zusammengeführt, damit nichts verloren geht.
//
// Synchronisierte Daten (Dokument users/{uid}):
//   runs        ← localStorage "geozeit_runs_*"    Spielläufe je Modus (Listen)
//   cards       ← localStorage "geozeit_cards"      Karteikasten des Trainings (Karte → Stand)
//   discovered  ← localStorage "geozeit_discovered" im Zeitstrahl entdeckte Inhalte (Liste von ids)
//   read        ← localStorage "geozeit_read"       gelesene Lernkarten (Liste von ids)
//   badges      ← localStorage "geozeit_badges"     verdiente Abzeichen (id → Zeitstempel)
//   days        ← localStorage "geozeit_days"       Punkte je Tag (siehe progress.js)

const CARDS_KEY = 'geozeit_cards';
const DISCOVERED_KEY = 'geozeit_discovered';
const READ_KEY = 'geozeit_read';
const BADGES_KEY = 'geozeit_badges';

let currentUid = null;
let pushTimer = null;
let patched = false;

function readLocalRuns() {
  const runs = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(RUNS_PREFIX)) runs[key] = readJson(key, []);
  }
  return runs;
}

function readLocal() {
  return {
    runs: readLocalRuns(),
    cards: readJson(CARDS_KEY, {}),
    discovered: readJson(DISCOVERED_KEY, []),
    read: readJson(READ_KEY, []),
    badges: readJson(BADGES_KEY, {}),
    days: readJson(DAYS_KEY, {}),
  };
}

// Stabile Signatur unabhängig von der Schlüssel-Reihenfolge
function runSignature(run) {
  if (!run || typeof run !== 'object') return JSON.stringify(run);
  return JSON.stringify(Object.keys(run).sort().reduce((o, k) => { o[k] = run[k]; return o; }, {}));
}

// Vereinigt zwei Listen von Spielläufen ohne Duplikate, neueste zuerst.
function mergeRunArrays(a = [], b = []) {
  const seen = new Set();
  const out = [];
  for (const run of [...(a || []), ...(b || [])]) {
    const id = runSignature(run);
    if (!seen.has(id)) {
      seen.add(id);
      out.push(run);
    }
  }
  out.sort((x, y) => (y.date || 0) - (x.date || 0));
  return trimRuns(out);
}

// Karteikasten: je Karte gewinnt der zuletzt geänderte Stand (Feld t = Zeitstempel).
function mergeCards(a = {}, b = {}) {
  const out = { ...(a || {}) };
  for (const [id, entry] of Object.entries(b || {})) {
    if (!out[id] || (entry?.t || 0) > (out[id]?.t || 0)) out[id] = entry;
  }
  return out;
}

function mergeLists(a = [], b = []) {
  return Array.from(new Set([...(a || []), ...(b || [])]));
}

// Abzeichen: einmal verdient bleibt verdient; es zählt der früheste Zeitpunkt.
function mergeBadges(a = {}, b = {}) {
  const out = { ...(a || {}) };
  for (const [id, ts] of Object.entries(b || {})) {
    if (!out[id] || ts < out[id]) out[id] = ts;
  }
  return out;
}

// Punkte je Tag: auf beiden Seiten gezählte Tage stimmen überein oder wachsen – der höhere Stand gilt.
function mergeDays(a = {}, b = {}) {
  const out = { ...(a || {}) };
  for (const [day, points] of Object.entries(b || {})) out[day] = Math.max(out[day] || 0, points);
  return out;
}

async function writeCloud(uid, data, { overwrite = false } = {}) {
  try {
    await setDoc(
      doc(db, 'users', uid),
      { ...data, updatedAt: Date.now() },
      overwrite ? {} : { merge: true }
    );
  } catch (e) {
    console.error('Cloud-Speichern fehlgeschlagen:', e);
  }
}

// Beim Login: Cloud lesen, mit lokal zusammenführen, beides aktualisieren.
export async function pullAndMerge(uid) {
  const local = readLocal();
  let cloud = {};
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) cloud = snap.data() || {};
  } catch (e) {
    console.error('Cloud-Lesen fehlgeschlagen:', e);
  }

  const cloudRuns = cloud.runs || {};
  const runKeys = new Set([...Object.keys(local.runs), ...Object.keys(cloudRuns)]);
  const runs = {};
  for (const key of runKeys) runs[key] = mergeRunArrays(local.runs[key], cloudRuns[key]);

  const merged = {
    runs,
    cards: mergeCards(local.cards, cloud.cards),
    discovered: mergeLists(local.discovered, cloud.discovered),
    read: mergeLists(local.read, cloud.read),
    badges: mergeBadges(local.badges, cloud.badges),
    days: mergeDays(local.days, cloud.days),
  };

  for (const key of Object.keys(runs)) writeJson(key, runs[key]);
  writeJson(CARDS_KEY, merged.cards);
  writeJson(DISCOVERED_KEY, merged.discovered);
  writeJson(READ_KEY, merged.read);
  // Abzeichen nur schreiben, wenn es welche gibt – sonst gilt das Gerät fälschlich als "schon geprüft"
  if (Object.keys(merged.badges).length > 0) writeJson(BADGES_KEY, merged.badges);
  // Konto aus der Zeit vor dem Punktesystem: den bisherigen Fortschritt einmalig anrechnen
  if (!cloud.days) merged.days.start = Math.max(merged.days.start || 0, legacyPoints());
  writeJson(DAYS_KEY, merged.days);

  await writeCloud(uid, merged);
  try {
    window.dispatchEvent(new Event('geozeit-synced'));
  } catch {
    // ignore
  }
}

function schedulePush() {
  if (!currentUid) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => writeCloud(currentUid, readLocal()), 1500);
}

function flushPush() {
  if (!currentUid) return;
  clearTimeout(pushTimer);
  writeCloud(currentUid, readLocal());
}

function isSyncedKey(key) {
  return typeof key === 'string'
    && (key.startsWith(RUNS_PREFIX) || [CARDS_KEY, DISCOVERED_KEY, READ_KEY, BADGES_KEY, DAYS_KEY].includes(key));
}

// Startet die laufende Synchronisation nach dem Login.
export function startSync(uid) {
  currentUid = uid;

  // localStorage.setItem einmalig umschließen, um Fortschritts-Änderungen
  // automatisch in die Cloud zu übernehmen – ohne jede Spielseite anzufassen.
  if (!patched) {
    const original = window.localStorage.setItem.bind(window.localStorage);
    window.localStorage.setItem = function (key, value) {
      original(key, value);
      if (isSyncedKey(key)) schedulePush();
    };
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushPush();
    });
    window.addEventListener('pagehide', flushPush);
    patched = true;
  }
}

export function stopSync() {
  currentUid = null;
  clearTimeout(pushTimer);
}

// Setzt den Fortschritt auch in der Cloud zurück (für "Alle Daten zurücksetzen").
// Überschreibt das Dokument komplett – ein Zusammenführen würde nichts löschen.
export async function clearCloud(uid) {
  clearTimeout(pushTimer);
  await writeCloud(uid, { runs: {}, cards: {}, discovered: [], read: [], badges: {}, days: {} }, { overwrite: true });
}
