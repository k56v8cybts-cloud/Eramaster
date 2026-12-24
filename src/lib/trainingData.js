// Fragekarten für das Training (Karteikasten). Alle Karten werden aus den
// vorhandenen Inhaltsdaten abgeleitet – es gibt keine zweite Datenquelle.
//
// Karte: { id, topic, question, correct, distractors[], explain, image?, imageCredit? }
//   id ist stabil (z. B. "when:jurassic") – daran hängt der Lernstand in srs.js.

import GEO_DATA from './geoData';
import { LEARN_SUMMARIES, BIG_FIVE_LEARN } from './learnData';
import { CREATURES } from './creaturesData';
import { MILESTONES } from './milestonesData';
import { BIG_FIVE_ITEMS } from './bigFiveData';
import { LEAF_ROWS, LEVEL_LABEL, getById, shuffle } from './geoUtils';
import { ago } from './format';
import { milestoneUnitId } from './timelineItems';
import { creatureAnswers, milestoneAnswers } from './games';

export const TRAINING_TOPICS = [
  { id: 'eons', label: 'Äonen' },
  { id: 'eras', label: 'Ären' },
  { id: 'periods', label: 'Perioden' },
  { id: 'creatures', label: 'Lebewesen' },
  { id: 'milestones', label: 'Meilensteine' },
  { id: 'bigfive', label: 'Aussterben' },
];

const LEVEL_TOPIC = { eon: 'eons', era: 'eras', period: 'periods' };

const byLevel = (level) => GEO_DATA.filter((d) => d.level === level).sort((a, b) => b.start_ma - a.start_ma);
const rangeLabel = (u) => ago(u.start_ma, u.end_ma);

function unitCards() {
  const cards = [];
  for (const level of ['eon', 'era', 'period']) {
    const units = byLevel(level);
    const topic = LEVEL_TOPIC[level];
    units.forEach((u) => {
      const explain = LEARN_SUMMARIES[u.id];
      // Zeitraum
      cards.push({
        id: `when:${u.id}`,
        topic,
        question: `Welcher Zeitraum gehört zu „${u.name}"?`,
        correct: rangeLabel(u),
        distractors: units.filter((x) => x.id !== u.id).map(rangeLabel),
        explain,
      });
      // Zugehörigkeit zur übergeordneten Einheit
      if (u.parent) {
        const parent = getById(u.parent);
        cards.push({
          id: `parent:${u.id}`,
          topic,
          question: level === 'era'
            ? `Zu welchem Äon gehört die Ära „${u.name}"?`
            : `Zu welcher Ära gehört die Periode „${u.name}"?`,
          correct: parent.name,
          distractors: byLevel(parent.level).filter((x) => x.id !== parent.id).map((x) => x.name),
          explain,
        });
      }
      // Reihenfolge: was kam direkt danach?
      const next = units.find((x) => x.start_ma === u.end_ma);
      if (next) {
        cards.push({
          id: `next:${u.id}`,
          topic,
          question: `Welche${level === 'eon' ? 's' : ''} ${LEVEL_LABEL[level]} folgte direkt auf „${u.name}"?`,
          correct: next.name,
          distractors: units.filter((x) => x.id !== next.id && x.id !== u.id).map((x) => x.name),
          explain: LEARN_SUMMARIES[next.id],
        });
      }
    });
  }
  return cards;
}

function creatureCards() {
  const periodNames = Array.from(new Set(CREATURES.map((c) => c.periodName)));
  return CREATURES.map((c) => ({
    id: `creature:${c.id}`,
    topic: 'creatures',
    question: `Welche Periode gehört zu ${c.name}?`,
    correct: c.periodName,
    distractors: periodNames.filter((n) => !creatureAnswers(c).some((id) => getById(id).name === n)),
    explain: c.fact,
    image: c.image,
    imageCredit: c.imageCredit,
  }));
}

function milestoneCards() {
  const units = LEAF_ROWS.map((r) => r.unit);
  return MILESTONES.map((m) => {
    const unit = getById(milestoneUnitId(m));
    const idx = units.findIndex((u) => u.id === unit.id);
    const alsoRight = milestoneAnswers(m);
    return {
      id: `ms:${m.id}`,
      topic: 'milestones',
      question: `In welche Zeit fällt: ${m.name}?`,
      correct: unit.name,
      // Nachbarn in der Zeit als Alternativen; was der Zeitraum ebenfalls berührt, wäre auch richtig
      distractors: units
        .filter((u, i) => Math.abs(i - idx) <= 4 && !alsoRight.includes(u.id))
        .map((u) => u.name),
      explain: m.fact,
    };
  });
}

function bigFiveCards() {
  const when = (e) => ago(e.ma);
  const cards = [];
  BIG_FIVE_ITEMS.forEach((e) => {
    cards.push({
      id: `bf:${e.id}`,
      topic: 'bigfive',
      question: `Wann geschah: ${e.fullName}?`,
      correct: when(e),
      distractors: BIG_FIVE_ITEMS.filter((x) => x.id !== e.id).map(when),
      explain: BIG_FIVE_LEARN[e.id],
    });
    cards.push({
      id: `bfn:${e.id}`,
      topic: 'bigfive',
      question: `Welches war das ${e.number}. der fünf großen Massenaussterben?`,
      correct: e.fullName,
      distractors: BIG_FIVE_ITEMS.filter((x) => x.id !== e.id).map((x) => x.fullName),
      explain: BIG_FIVE_LEARN[e.id],
    });
  });
  return cards;
}

export const ALL_CARDS = [...unitCards(), ...creatureCards(), ...milestoneCards(), ...bigFiveCards()];

export function cardsForTopics(topicIds) {
  return ALL_CARDS.filter((c) => topicIds.includes(c.topic));
}

// Vier Antwortmöglichkeiten: die richtige plus drei zufällige Alternativen.
export function buildOptions(card) {
  const wrong = shuffle(Array.from(new Set(card.distractors)).filter((d) => d !== card.correct)).slice(0, 3);
  return shuffle([card.correct, ...wrong]);
}
