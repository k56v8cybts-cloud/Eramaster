// Die Zuordnungsspiele. Alle laufen über dieselbe Spielseite (pages/PlacementGame.jsx);
// hier steht nur, was sie unterscheidet.
//
// Spiel:   { id, title, count, prompt, board, columns?, coarse?, buildItems }
//   board: 'strata' = Schichten ohne Namen (columns: je Ebene 'label' oder 'target')
//          'units'  = beschriftete Einheiten; coarse: Ebenen, die als grobe Antwort zählen
//            (Lebewesen ohne Äon, denn dort liegen alle Lösungen im Phanerozoikum)
// Aufgabe: { id, title, prompt?, hint?, image?, extinction?, answers: [Feld-id], answerLabel, cardId }
//   answers[0] ist das wichtigste Feld (dorthin scrollt das Spiel); weitere Felder zählen auch als richtig
//   cardId verweist auf die Übungskarte (trainingData.js): Fehler landen im Karteikasten.

import { Dna, Footprints, Hourglass } from 'lucide-react';
import { getByLevel, getById, LEAF_ROWS, LEVEL_LABEL } from './geoUtils';
import { ago } from './format';
import { CREATURES } from './creaturesData';
import { MILESTONES } from './milestonesData';
import { milestoneUnitId } from './timelineItems';
import { BIG_FIVE_ITEMS } from './bigFiveData';
import { getRuns, getStars, isDone } from './runs';
import { isAdmin } from './admin';

const unitTask = (u) => ({
  id: u.id,
  title: u.name,
  answers: [u.id],
  answerLabel: ago(u.start_ma, u.end_ma),
  cardId: `when:${u.id}`,
});
// Die Ebene steht nur dabei, wenn mehrere gleichzeitig gefragt sind
const levelTasks = (...levels) => () => levels.flatMap(getByLevel).map((u) => ({ ...unitTask(u), hint: levels.length > 1 ? LEVEL_LABEL[u.level] : undefined }));

// Alle feinsten Einheiten, die ein Zeitraum berührt (älteres → jüngeres Ende)
const unitsBetween = (from, to) => LEAF_ROWS.map((r) => r.unit)
  .filter((u) => from >= u.end_ma && to <= u.start_ma).map((u) => u.id);

// Name der richtigen Lösung: eine Einheit oder die Spanne „Kambrium bis Perm"
export function answerSpan(ids) {
  const units = ids.map(getById).sort((a, b) => b.start_ma - a.start_ma);
  return units.length === 1 ? units[0].name : `${units[0].name} bis ${units[units.length - 1].name}`;
}

// Mit fester Zuordnung (unit) zählt nur diese, sonst jede Einheit im Zeitraum
export const milestoneAnswers = (m) => Array.from(new Set([
  milestoneUnitId(m),
  ...(m.unit ? m.also || [] : unitsBetween(m.ma ?? m.ma_from, m.ma ?? m.ma_to)),
]));

// Jede Periode, in der es nachgewiesen ist, zählt als richtig
export const creatureAnswers = (c) => Array.from(new Set([
  c.period,
  ...LEAF_ROWS.map((r) => r.unit).filter((u) => c.start_ma > u.end_ma && c.end_ma < u.start_ma).map((u) => u.id),
]));

const creatureTasks = () => CREATURES.map((c) => ({
  id: c.id,
  title: c.name.split(' (')[0],
  hint: c.name.match(/\((.+)\)/)?.[1], // wissenschaftlicher Name
  image: c.image,
  answers: creatureAnswers(c),
  answerLabel: answerSpan(creatureAnswers(c)),
  cardId: `creature:${c.id}`,
}));

const milestoneTasks = () => MILESTONES.map((m) => ({
  id: m.id,
  title: m.name,
  answers: milestoneAnswers(m),
  answerLabel: answerSpan(milestoneAnswers(m)),
  cardId: `ms:${m.id}`,
}));

// Gefragt wird nur nach der Nummer, denn der Name verrät die Lösung. Richtig ist allein die
// Periode, in der das Aussterben liegt, nicht die folgende.
const extinctionTasks = () => BIG_FIVE_ITEMS.map((e) => ({
  id: e.id,
  title: `${e.number}. Massen\u00adaussterben`,
  prompt: 'Wann geschah das …',
  extinction: true,
  answers: [e.period],
  answerLabel: `${getById(e.period).name}: ${e.fullName}, ${ago(e.ma)}`,
  cardId: `bf:${e.id}`,
}));

// Grobe Antwort: Ära oder Äon, in der eine richtige Einheit liegt ('era' | 'eon' | null)
export function coarseLevel(task, fieldId) {
  if (task.answers.includes(fieldId)) return null;
  const rows = LEAF_ROWS.filter((r) => task.answers.includes(r.unit.id));
  return ['era', 'eon'].find((level) => rows.some((r) => r[level]?.id === fieldId)) || null;
}

// Lag der Tipp direkt neben einem richtigen Feld? In 'strata' zählen nur Nachbarn derselben Ebene.
export function isNearMiss(board, task, fieldId) {
  const fields = board === 'units' ? LEAF_ROWS.map((r) => r.unit) : getByLevel(getById(fieldId).level);
  const at = (id) => fields.findIndex((f) => f.id === id);
  if (at(fieldId) === -1) return false;
  return task.answers.some((id) => at(id) !== -1 && Math.abs(at(id) - at(fieldId)) === 1);
}

// Der Weg: vier Stufen, jede geschaffte schaltet die nächste frei
export const PATH = [
  { id: 'eons', title: 'Äonen', count: '4 Abschnitte', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'target' }, buildItems: levelTasks('eon') },
  { id: 'eras', title: 'Ären', count: '10 Abschnitte', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'label', era: 'target' }, buildItems: levelTasks('era') },
  { id: 'periods', title: 'Perioden', count: '22 Abschnitte', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'label', era: 'label', period: 'target' }, buildItems: levelTasks('period') },
  { id: 'expert', title: 'Expertenmodus', count: 'Alles auf einmal', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'target', era: 'target', period: 'target' }, buildItems: levelTasks('eon', 'era', 'period') },
];

// Weitere Spiele: öffnen sich mit genug Sternen (needs) aus allen Spielen zusammen.
// „Was ist älter?" hat eine eigene Spielseite (path); die Sterne gibt es dort für die Serie.
export const BONUS_GAMES = [
  { id: 'olderthan', path: '/spiel/aelter', title: 'Was ist älter?', count: 'Sterne für 5, 10 und 20 in Folge', needs: 2, icon: Hourglass, color: '#D97706' },
  { id: 'creatures', title: 'Lebewesen', count: 'Und die 5 Massen\u00adaussterben', needs: 4, icon: Footprints, color: '#2A9D8F', prompt: 'Wann lebte …', board: 'units', coarse: ['era'], buildItems: () => [...creatureTasks(), ...extinctionTasks()] },
  { id: 'milestones', title: 'Meilensteine', count: '49 Schritte der Evolution', needs: 6, icon: Dna, color: '#7C5CD6', prompt: 'Wann geschah …', board: 'units', coarse: ['eon', 'era'], buildItems: milestoneTasks },
];

// Alle Zuordnungsspiele mit Sternen
export const GAMES = Object.fromEntries([...PATH, ...BONUS_GAMES].filter((g) => g.board).map((g) => [g.id, g]));

const STAR_GAMES = [...PATH, ...BONUS_GAMES].map((g) => g.id);
export const MAX_STARS = STAR_GAMES.length * 3;
export const totalStars = () => STAR_GAMES.reduce((sum, id) => sum + getStars(id), 0);

// Nächste Stufe auf dem Weg (null = Ende oder kein Teil des Wegs)
export function nextOnPath(gameId) {
  const i = PATH.findIndex((g) => g.id === gameId);
  return i === -1 ? null : PATH[i + 1] || null;
}

// Auf dem Weg frei, sobald die Stufe davor einmal zu Ende gespielt ist (auch ohne Sterne);
// weitere Spiele mit genug Sternen. Was schon einmal gespielt wurde, bleibt offen.
export function isEarned(gameId) {
  if (getRuns(gameId).length > 0) return true;
  const bonus = BONUS_GAMES.find((g) => g.id === gameId);
  if (bonus) return totalStars() >= bonus.needs;
  const i = PATH.findIndex((g) => g.id === gameId);
  return i < 1 || isDone(PATH[i - 1].id);
}

// Spielbar: erspielt oder mit dem Admin-Schalter vorübergehend geöffnet
export const isUnlocked = (gameId) => isAdmin() || isEarned(gameId);

export const openBonusGames = () => BONUS_GAMES.filter((g) => isEarned(g.id));
