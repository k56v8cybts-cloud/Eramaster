// Alle Inhalte der App als eine chronologische Liste – Grundlage von „Entdecken" (beide
// Ansichten) und der Lernkarten. Alles wird aus den vorhandenen Daten abgeleitet.
//
// Eintrag: { id, topic, ma, unitId, badge, title, text, color, when, image?, imageCredit?, unit? }
//   ma     = Stelle auf dem Zeitstrahl (Mio. Jahre vor heute)
//   unitId = feinste Einheit, in die der Eintrag gehört (null bei Ereignissen genau auf einer Grenze)
//   unit   = geologische Einheit, wenn der Eintrag selbst eine ist

import GEO_DATA from './geoData';
import { LEVEL_LABEL, leafAt } from './geoUtils';
import { ago } from './format';
import { LEARN_SUMMARIES, BIG_FIVE_LEARN } from './learnData';
import { CREATURES } from './creaturesData';
import { MILESTONES, CATEGORY_COLORS, CATEGORY_LABELS, getMa, isRange } from './milestonesData';
import { BIG_FIVE_ITEMS } from './bigFiveData';

// Themenfilter. Epochen (topic 'units') sind immer sichtbar.
export const TOPICS = [
  { id: 'creatures', label: 'Lebewesen', color: '#2A9D8F' },
  { id: 'milestones', label: 'Meilensteine', color: '#7C5CD6' },
  { id: 'bigfive', label: 'Aussterben', color: '#C1443B' },
];
const TOPIC_COLOR = Object.fromEntries(TOPICS.map((t) => [t.id, t.color]));

// Kleine Versätze, damit Äon → Ära → Periode an einer gemeinsamen Grenze in dieser Reihenfolge stehen
const LEVEL_OFFSET = { eon: 0.2, era: 0.4, period: 0.6 };

// Feinste Einheit eines Meilensteins (feste Zuordnung in den Daten geht vor)
export const milestoneUnitId = (m) => m.unit || leafAt(getMa(m)).id;

function build() {
  const items = [
    // Beim Scrollen in die Tiefe betritt man jede Einheit an ihrem jüngeren Ende.
    ...GEO_DATA.map((u) => ({
      id: `unit:${u.id}`,
      topic: 'units',
      ma: u.end_ma + LEVEL_OFFSET[u.level],
      unitId: u.id,
      badge: LEVEL_LABEL[u.level],
      title: u.name,
      text: LEARN_SUMMARIES[u.id],
      color: u.color,
      when: ago(u.start_ma, u.end_ma),
      unit: u,
    })),
    ...BIG_FIVE_ITEMS.map((e) => ({
      id: `bigfive:${e.id}`,
      topic: 'bigfive',
      ma: e.ma,
      unitId: e.type === 'period' ? e.id : null,
      badge: e.label,
      title: e.fullName,
      text: BIG_FIVE_LEARN[e.id],
      color: TOPIC_COLOR.bigfive,
      when: ago(e.ma),
    })),
    ...CREATURES.map((c) => ({
      id: `creature:${c.id}`,
      topic: 'creatures',
      ma: (c.start_ma + c.end_ma) / 2,
      unitId: c.period,
      badge: 'Lebewesen',
      title: c.name,
      text: c.fact,
      color: TOPIC_COLOR.creatures,
      when: ago(c.start_ma, c.end_ma),
      image: c.image,
      imageCredit: c.imageCredit,
    })),
    ...MILESTONES.map((m) => ({
      id: `milestone:${m.id}`,
      topic: 'milestones',
      ma: getMa(m),
      unitId: milestoneUnitId(m),
      badge: CATEGORY_LABELS[m.category],
      title: m.name,
      text: m.fact,
      color: CATEGORY_COLORS[m.category],
      when: isRange(m) ? ago(m.ma_from, m.ma_to) : ago(m.ma),
    })),
  ];
  return items.sort((a, b) => a.ma - b.ma);
}

export const DISCOVER_ITEMS = build();
