import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, User } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useProgress } from '@/lib/progress';

// Kopfzeile der Hauptbereiche: Rang links, Tagesserie und Profil rechts.
export default function TopBar() {
  const { user } = useAuth();
  const { rank, rankPct, streak, activeToday } = useProgress();

  return (
    <header className="pt-safe shrink-0 bg-background">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
        <Link to="/profil" className="flex min-w-0 items-center gap-2.5" aria-label={`Dein Rang: ${rank.name}`}>
          <span className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
            <span className="absolute inset-x-0 bottom-0 transition-[height] duration-700"
              style={{ height: `${Math.max(15, rankPct)}%`, backgroundColor: rank.color }} />
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] leading-tight text-muted-foreground">Dein Rang</span>
            <span className="block truncate text-sm font-semibold leading-tight text-foreground">{rank.name}</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3">
          <span
            className={`flex items-center gap-1 text-sm font-semibold tabular-nums ${activeToday ? 'text-accent' : 'text-muted-foreground'}`}
            title={activeToday ? 'Heute schon aktiv' : 'Heute noch nicht aktiv'}
          >
            <Flame className="h-5 w-5" fill={activeToday ? 'currentColor' : 'none'} />
            <span aria-label={`${streak} ${streak === 1 ? 'Tag' : 'Tage'} in Folge`}>{streak}</span>
          </span>
          <Link to="/profil" aria-label="Profil" className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground">
            {user?.photoURL
              ? <img src={user.photoURL} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              : <User className="h-5 w-5" />}
          </Link>
        </div>
      </div>
    </header>
  );
}
