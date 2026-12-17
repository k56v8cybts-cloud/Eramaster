import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_CARDS, TRAINING_TOPICS, cardsForTopics } from '@/lib/trainingData';
import { hardestCards, topicStats } from '@/lib/srs';
import { useProgress } from '@/lib/progress';
import { readJson, writeJson } from '@/lib/storage';
import SubPage from '@/components/layout/SubPage';

export const PRACTICE_TOPICS_KEY = 'geozeit_training_topics';
const ALL_TOPIC_IDS = TRAINING_TOPICS.map((t) => t.id);

// Üben: ein Knopf genügt. Der Karteikasten wählt, was am dringendsten ist.
export default function Practice() {
  useProgress(); // nach einem Cloud-Abgleich neu zeichnen
  const [topics, setTopics] = useState(() => readJson(PRACTICE_TOPICS_KEY, ALL_TOPIC_IDS));
  const cards = useMemo(() => cardsForTopics(topics), [topics]);
  const stats = topicStats(cards);
  const hardest = hardestCards(ALL_CARDS, 3);
  const pct = cards.length ? stats.solid / stats.total : 0;

  const toggle = (id) => {
    const next = topics.includes(id) ? topics.filter((t) => t !== id) : [...topics, id];
    setTopics(next);
    writeJson(PRACTICE_TOPICS_KEY, next);
  };

  return (
    <SubPage title="Üben" backTo="/mehr">
      <div className="mx-auto max-w-md px-5 pb-10 pt-6">
        <section className="flex flex-col items-center text-center">
          <Ring solid={pct} started={cards.length ? (stats.solid + stats.learning) / stats.total : 0}>
            <span className="font-display text-5xl font-bold tabular-nums text-foreground">{stats.solid}</span>
            <span className="text-sm text-muted-foreground">von {stats.total} Karten sitzen</span>
          </Ring>
          {cards.length > 0
            ? <Link to="/ueben/runde" className="mt-6 flex h-14 w-full items-center justify-center rounded-2xl bg-primary text-base font-semibold text-primary-foreground">10 Karten üben</Link>
            : <p className="mt-6 flex h-14 items-center text-sm text-muted-foreground">Wähle unten mindestens ein Thema.</p>}
          <p className="mt-3 text-sm text-muted-foreground">Was du oft verwechselst, kommt häufiger dran.</p>
        </section>

        <section className="mt-9">
          <h2 className="font-display text-xl font-bold text-foreground">Themen</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {TRAINING_TOPICS.map((t) => {
              const on = topics.includes(t.id);
              return (
                <button key={t.id} onClick={() => toggle(t.id)} aria-pressed={on}
                  className={`h-10 rounded-full border px-4 text-sm font-medium transition-colors ${on ? 'border-transparent bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
                  {t.label}
                </button>
              );
            })}
          </div>
        </section>

        {hardest.length > 0 && (
          <section className="mt-9">
            <h2 className="font-display text-xl font-bold text-foreground">Noch wackelig</h2>
            <ul className="mt-3 divide-y divide-border overflow-hidden rounded-3xl bg-card">
              {hardest.map(({ card, entry }) => (
                <li key={card.id} className="flex items-center gap-4 px-5 py-3.5">
                  <span className="flex-1 text-sm leading-snug text-foreground">{card.question}</span>
                  <span className="whitespace-nowrap text-sm tabular-nums text-muted-foreground">{entry.w}× falsch</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </SubPage>
  );
}

// Fortschrittsring: kräftig = sitzt, blass = schon geübt
function Ring({ solid, started, children }) {
  const r = 88;
  const len = 2 * Math.PI * r;
  const arc = (value, className) => value > 0 && (
    <circle cx="100" cy="100" r={r} fill="none" strokeWidth="14" strokeLinecap="round" className={className} strokeDasharray={`${value * len} ${len}`} />
  );
  return (
    <div className="relative h-52 w-52">
      <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="100" cy="100" r={r} fill="none" strokeWidth="14" className="stroke-muted" />
        {arc(started, 'stroke-primary/30')}
        {arc(solid, 'stroke-primary')}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
