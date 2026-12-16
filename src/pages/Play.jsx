import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Lock, Flame, Star } from 'lucide-react';
import { PATH, TOPIC_GAMES } from '@/lib/games';
import { isUnlocked, previousOnPath } from '@/lib/badges';
import { bestStreak, getStars } from '@/lib/runs';
import { useProgress } from '@/lib/progress';
import DailyGoal from '@/components/DailyGoal';
import Stars from '@/components/Stars';

// Startseite: Tagesziel, geführter Weg, Themenspiele.
export default function Play() {
  useProgress(); // nach einem Cloud-Abgleich neu zeichnen
  const steps = PATH.map((game) => ({ game, stars: getStars(game.id), unlocked: isUnlocked(game.id) }));
  // Nächster Schritt = erste freie Stufe ohne drei Sterne
  const currentId = steps.find((s) => s.unlocked && s.stars < 3)?.game.id;
  const record = bestStreak();

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-md px-5 pb-10 pt-3">
        <DailyGoal />

        <section className="mt-9">
          <h2 className="font-display text-2xl font-bold text-foreground">Dein Weg</h2>
          <p className="mt-1 text-sm text-muted-foreground">Drei Sterne öffnen die nächste Stufe.</p>
          <ol className="mt-5">
            {steps.map((step, i) => (
              <Step key={step.game.id} {...step} isCurrent={step.game.id === currentId} isLast={i === steps.length - 1} />
            ))}
          </ol>
        </section>

        <section className="mt-9">
          <h2 className="font-display text-2xl font-bold text-foreground">Freies Spiel</h2>
          <div className="mt-4 divide-y divide-border overflow-hidden rounded-3xl bg-card">
            <GameRow to="/spiel/aelter" title="Was ist älter?" subtitle="Wie lang wird deine Serie?"
              trailing={record > 0 && (
                <span className="flex items-center gap-1 text-sm font-semibold tabular-nums text-accent" aria-label={`Rekord: ${record}`}>
                  <Flame className="h-4 w-4" fill="currentColor" />{record}
                </span>
              )} />
            {TOPIC_GAMES.map((g) => (
              <GameRow key={g.id} to={`/spiel/${g.id}`} title={g.title} subtitle={g.count} trailing={<Stars count={getStars(g.id)} />} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Step({ game, stars, unlocked, isCurrent, isLast }) {
  const prev = previousOnPath(game.id);
  const node = !unlocked
    ? 'bg-muted text-muted-foreground'
    : stars === 3 ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground';

  const body = (
    <>
      <div className="flex flex-col items-center self-stretch">
        <span className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full ${node} ${isCurrent ? 'ring-4 ring-primary/25' : ''}`}>
          {!unlocked ? <Lock className="h-5 w-5" /> : stars === 3 ? <Star className="h-6 w-6" fill="currentColor" /> : <span className="ml-0.5 h-0 w-0 border-y-[8px] border-l-[13px] border-y-transparent border-l-current" />}
        </span>
        {!isLast && <span className={`my-1 w-1 flex-1 rounded-full ${stars === 3 ? 'bg-accent' : 'bg-muted'}`} />}
      </div>
      <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-7'}`}>
        <div className="flex min-h-12 items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className={`text-lg font-semibold leading-tight ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>{game.title}</p>
            <p className="text-sm text-muted-foreground">{unlocked ? game.count : `Erst drei Sterne bei „${prev.title}“ holen`}</p>
          </div>
          {unlocked && <Stars count={stars} size="h-5 w-5" />}
        </div>
        {isCurrent && (
          <span className="mt-3 flex h-12 items-center justify-center rounded-2xl bg-primary text-base font-semibold text-primary-foreground">
            {stars > 0 ? 'Drei Sterne holen' : 'Los geht’s'}
          </span>
        )}
      </div>
    </>
  );
  return (
    <li>
      {unlocked
        ? <Link to={`/spiel/${game.id}`} className="flex gap-4">{body}</Link>
        : <div className="flex gap-4">{body}</div>}
    </li>
  );
}

function GameRow({ to, title, subtitle, trailing }) {
  return (
    <Link to={to} className="flex min-h-[68px] items-center gap-3 px-5 py-3 active:bg-muted">
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold leading-tight text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      {trailing}
      <ChevronRight className="h-5 w-5 flex-shrink-0 text-muted-foreground/50" />
    </Link>
  );
}
