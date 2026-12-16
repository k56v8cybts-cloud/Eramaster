// Die Zuordnungsspiele. Alle laufen über dieselbe Spielseite (pages/PlacementGame.jsx);
// hier steht nur, was sie unterscheidet.
//
// Spiel:   { id, title, count, prompt, board, columns?, buildItems }
//   board: 'strata' = Schichten ohne Namen (columns: je Ebene 'label' oder 'target')
//          'units'  = beschriftete Einheiten   'extinctions' = fünf markierte Stellen
// Aufgabe: { id, title, hint?, image?, answers: [Feld-id], answerLabel, fact, cardId }
//   answers[0] ist das Feld, das answerLabel nennt; weitere Felder zählen auch als richtig
//   cardId verweist auf die Übungskarte (trainingData.js): Fehler landen im Karteikasten.

import { getByLevel, getById, LEAF_ROWS, LEVEL_LABEL } from './geoUtils';
import { ago } from './format';
import { LEARN_SUMMARIES, BIG_FIVE_LEARN } from './learnData';
import { CREATURES } from './creaturesData';
import { MILESTONES } from './milestonesData';
import { milestoneUnitId } from './timelineItems';
import { BIG_FIVE_ITEMS } from './bigFiveData';

const unitTask = (u) => ({
  id: u.id,
  title: u.name,
  hint: LEVEL_LABEL[u.level],
  answers: [u.id],
  answerLabel: ago(u.start_ma, u.end_ma),
  fact: LEARN_SUMMARIES[u.id],
  cardId: `when:${u.id}`,
});
const levelTasks = (...levels) => () => levels.flatMap(getByLevel).map(unitTask);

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
  fact: c.fact,
  cardId: `creature:${c.id}`,
}));

const milestoneTasks = () => MILESTONES.map((m) => ({
  id: m.id,
  title: m.name,
  answers: milestoneAnswers(m),
  answerLabel: getById(milestoneUnitId(m)).name,
  fact: m.fact,
  cardId: `ms:${m.id}`,
}));

const extinctionTasks = () => BIG_FIVE_ITEMS.map((e) => ({
  id: e.id,
  title: e.fullName,
  hint: e.label,
  answers: [e.id],
  answerLabel: ago(e.ma),
  fact: BIG_FIVE_LEARN[e.id],
  cardId: `bf:${e.id}`,
}));

// Geführter Weg: Drei Sterne schalten die nächste Stufe frei
export const PATH = [
  { id: 'eons', title: 'Äonen', count: '4 Äonen', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'target' }, buildItems: levelTasks('eon') },
  { id: 'eras', title: 'Ären', count: '10 Ären', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'label', era: 'target' }, buildItems: levelTasks('era') },
  { id: 'periods', title: 'Perioden', count: '22 Perioden', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { era: 'label', period: 'target' }, buildItems: levelTasks('period') },
  { id: 'expert', title: 'Expertenrunde', count: 'Alles, ohne Beschriftung', prompt: 'Welche Schicht ist das?', board: 'strata', columns: { eon: 'target', era: 'target', period: 'target' }, buildItems: levelTasks('eon', 'era', 'period') },
];

export const TOPIC_GAMES = [
  { id: 'creatures', title: 'Lebewesen', count: '20 Urzeitwesen', prompt: 'Wann lebte …', board: 'units', buildItems: creatureTasks },
  { id: 'milestones', title: 'Meilensteine', count: '49 Schritte der Evolution', prompt: 'Wann geschah …', board: 'units', buildItems: milestoneTasks },
  { id: 'bigfive', title: 'Massenaussterben', count: 'Die großen Fünf', prompt: 'Wo auf dem Zeitstrahl?', board: 'extinctions', buildItems: extinctionTasks },
];

export const GAMES = Object.fromEntries([...PATH, ...TOPIC_GAMES].map((g) => [g.id, g]));
