// Die Zuordnungsspiele. Alle laufen über dieselbe Spielseite (pages/PlacementGame.jsx);
// hier steht nur, was sie unterscheidet.
//
// Spiel:   { id, title, count, prompt, board, columns?, buildItems }
//   board: 'strata' = Schichten ohne Namen (columns: je Ebene 'label' oder 'target')
//          'units'  = beschriftete Einheiten   'extinctions' = fünf markierte Stellen
// Aufgabe: { id, title, hint?, image?, answers: [Feld-id], answerLabel, cardId }
//   answers[0] ist das Feld, das answerLabel nennt; weitere Felder zählen auch als richtig
//   cardId verweist auf die Übungskarte (trainingData.js): Fehler landen im Karteikasten.

import { Dna, Footprints, Hourglass, Skull } from 'lucide-react';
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

export const milestoneAnswers = (m) => Array.from(new Set([
  milestoneUnitId(m),
  ...unitsBetween(m.ma ?? m.ma_from, m.ma ?? m.ma_to),
]));

const creatureTasks = () => CREATURES.map((c) => ({
  id: c.id,
  title: c.name,
  image: c.image,
  answers: Array.from(new Set([
    c.period,
    ...LEAF_ROWS.map((r) => r.unit).filter((u) => c.start_ma > u.end_ma && c.end_ma < u.start_ma).map((u) => u.id),
  ])),
  answerLabel: c.periodName,
  cardId: `creature:${c.id}`,
}));

const milestoneTasks = () => MILESTONES.map((m) => ({
  id: m.id,
  title: m.name,
  answers: milestoneAnswers(m),
  answerLabel: getById(milestoneUnitId(m)).name,
  cardId: `ms:${m.id}`,
}));

const extinctionTasks = () => BIG_FIVE_ITEMS.map((e) => ({
  id: e.id,
  title: e.fullName,
  hint: e.label,
  answers: [e.id],
  answerLabel: ago(e.ma),
  cardId: `bf:${e.id}`,
}));

// Lag der Tipp direkt neben einem richtigen Feld? In 'strata' zählen nur Nachbarn derselben Ebene.
export function isNearMiss(board, task, fieldId) {
  const fields = board === 'extinctions' ? BIG_FIVE_ITEMS
    : board === 'units' ? LEAF_ROWS.map((r) => r.unit)
      : getByLevel(getById(fieldId).level);
  const at = (id) => fields.findIndex((f) => f.id === id);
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
// „Was ist älter?" hat eine eigene Spielseite (path) und eine Serie statt Sternen.
export const BONUS_GAMES = [
  { id: 'olderthan', path: '/spiel/aelter', title: 'Was ist älter?', count: 'Wie lang wird deine Serie?', needs: 2, icon: Hourglass, color: '#D97706' },
  { id: 'bigfive', title: 'Massenaussterben', count: 'Die großen Fünf', needs: 4, icon: Skull, color: '#C1443B', prompt: 'Wo auf dem Zeitstrahl?', board: 'extinctions', buildItems: extinctionTasks },
  { id: 'creatures', title: 'Lebewesen', count: '20 Urzeitwesen', needs: 6, icon: Footprints, color: '#2A9D8F', prompt: 'Wann lebte …', board: 'units', buildItems: creatureTasks },
  { id: 'milestones', title: 'Meilensteine', count: '49 Schritte der Evolution', needs: 8, icon: Dna, color: '#7C5CD6', prompt: 'Wann geschah …', board: 'units', buildItems: milestoneTasks },
];

// Alle Zuordnungsspiele mit Sternen
export const GAMES = Object.fromEntries([...PATH, ...BONUS_GAMES].filter((g) => g.board).map((g) => [g.id, g]));

export const totalStars = () => Object.keys(GAMES).reduce((sum, id) => sum + getStars(id), 0);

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
