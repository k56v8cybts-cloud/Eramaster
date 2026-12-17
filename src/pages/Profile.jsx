import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Settings } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { GAMES, totalStars } from '@/lib/games';
import { BADGES, isEarned } from '@/lib/badges';
import SubPage from '@/components/layout/SubPage';
import RankStrip from '@/components/layout/RankStrip';
import DailyGoal from '@/components/DailyGoal';

const MAX_STARS = Object.keys(GAMES).length * 3;

// Profil: Rang, Zahlen, Abzeichen. Einstellungen liegen hinter dem Zahnrad.
export default function Profile() {
  const { points, streak, rank, rankIndex, rankPct, next } = useProgress();
  const earned = BADGES.filter((b) => isEarned(b.id)).length;

  return (
    <SubPage title="Profil" backTo="/mehr" action={(
      <Link to="/einstellungen" aria-label="Einstellungen" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground">
        <Settings className="h-5 w-5" />
      </Link>
    )}>
      <div className="mx-auto max-w-md px-5 pb-12 pt-6">
        <section>
          <p className="text-sm text-muted-foreground">Du bist angekommen im</p>
          <h2 className="font-display text-4xl font-bold leading-tight text-foreground">{rank.name}</h2>
          <RankStrip rankIndex={rankIndex} rankPct={rankPct} className="mt-5 h-5" />
          <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
            <span>Entstehung der Erde</span><span>heute</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {next ? `Noch ${(next.from - points).toLocaleString('de-DE')} Punkte bis ${next.name}.` : 'Du hast die ganze Erdgeschichte durchquert.'}
          </p>
        </section>

        <div className="mt-8"><DailyGoal /></div>

        <dl className="mt-8 grid grid-cols-3 divide-x divide-border rounded-3xl bg-card py-4">
          {[['Punkte', points.toLocaleString('de-DE')], [streak === 1 ? 'Tag in Folge' : 'Tage in Folge', streak], ['Sterne', `${totalStars()}/${MAX_STARS}`]].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse items-center px-1">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-display text-2xl font-bold tabular-nums text-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        <Link to="/einfuehrung" state={{ from: '/profil' }} className="mt-4 flex min-h-[68px] items-center gap-4 rounded-3xl bg-card px-5 py-3">
          <Clock className="h-6 w-6 flex-shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold leading-tight text-foreground">Die Erdgeschichte an einem Tag</span>
            <span className="block text-sm text-muted-foreground">Einführung und Schätztest</span>
          </span>
          <ChevronRight className="h-5 w-5 flex-shrink-0 text-muted-foreground/50" />
        </Link>

        <section className="mt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold text-foreground">Abzeichen</h2>
            <span className="text-sm tabular-nums text-muted-foreground">{earned} von {BADGES.length}</span>
          </div>
          <ul className="mt-5 grid grid-cols-3 gap-x-3 gap-y-6">
            {BADGES.map((badge) => <Badge key={badge.id} badge={badge} earned={isEarned(badge.id)} />)}
          </ul>
        </section>
      </div>
    </SubPage>
  );
}

// Nicht verdiente Abzeichen bleiben ein Geheimnis
function Badge({ badge, earned }) {
  const Icon = badge.icon;
  return (
    <li className="flex flex-col items-center gap-2 text-center">
      {earned ? (
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full text-white" style={{ backgroundColor: badge.color }}>
          <Icon className="h-8 w-8" />
        </span>
      ) : (
        <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-dashed border-border font-display text-2xl text-muted-foreground/40" aria-label="Noch nicht verdient">?</span>
      )}
      <span className={`text-xs font-medium leading-tight ${earned ? 'text-foreground' : 'invisible'}`} aria-hidden={!earned}>{badge.name}</span>
    </li>
  );
}
