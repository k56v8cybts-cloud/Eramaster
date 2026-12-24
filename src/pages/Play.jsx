import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, Star } from 'lucide-react';
import { BONUS_GAMES, isEarned, PATH, totalStars } from '@/lib/games';
import { bestStreak, getRuns, getStars, isDone } from '@/lib/runs';
import { useProgress } from '@/lib/progress';
import { useAuth } from '@/lib/AuthContext';
import { introSeen } from '@/lib/introData';
import { readJson, writeJson } from '@/lib/storage';
import { ADMIN_AVAILABLE, isAdmin, setAdmin } from '@/lib/admin';
import AdminSwitch from '@/components/AdminSwitch';
import StageCore from '@/components/StageCore';
import Stars from '@/components/Stars';

// Startseite: oben der Weg aus vier Stufen (jede geschaffte schaltet die nächste frei),
// darunter die weiteren Spiele (öffnen sich mit genug Sternen). Alles andere liegt unter „Mehr".

// Spiele, deren Freischaltung hier schon zu sehen war; neue öffnen sich sichtbar nach kurzer Pause
const SEEN_KEY = 'geozeit_freigeschaltet';
const UNLOCK_DELAY = 700;
const ALL = [...PATH, ...BONUS_GAMES];

export default function Play() {
  const { points } = useProgress(); // zeichnet auch nach einem Cloud-Abgleich neu
  const { isAuthenticated, loading } = useAuth();
  const [seen, setSeen] = useState(() => readJson(SEEN_KEY, []));
  const [admin, setAdminOn] = useState(isAdmin);
  const listRef = useRef(null);
  const unlocked = ALL.filter((g) => isEarned(g.id)).map((g) => g.id).join();
  const firstNew = unlocked.split(',').find((id) => !seen.includes(id));

  useEffect(() => {
    if (!firstNew) return undefined;
    listRef.current?.querySelector(`[data-game="${firstNew}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const timer = setTimeout(() => {
      writeJson(SEEN_KEY, unlocked.split(','));
      setSeen(unlocked.split(','));
    }, UNLOCK_DELAY);
    return () => clearTimeout(timer);
  }, [unlocked, firstNew]);

  // Erster Besuch: Einführung. Wer angemeldet ist, sieht sie nicht mehr von selbst.
  if (points === 0 && !introSeen() && !isAuthenticated) {
    return loading ? <div className="bg-background" style={{ height: '100dvh' }} /> : <Navigate to="/einfuehrung" replace />;
  }

  const isOpen = (id) => admin || id === PATH[0].id || getRuns(id).length > 0 || (isEarned(id) && seen.includes(id));
  const current = PATH.find((g) => isOpen(g.id) && !isDone(g.id));
  const collected = totalStars();
  const record = bestStreak();

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <header className="pt-safe shrink-0">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between pl-5 pr-2">
          <h1 className="font-display text-xl font-bold text-foreground">Eramaster</h1>
          {ADMIN_AVAILABLE && <span className="ml-auto mr-1"><AdminSwitch on={admin} onChange={(on) => { setAdmin(on); setAdminOn(on); }} /></span>}
          <Link to="/mehr" className="flex h-11 items-center gap-2 px-3 text-sm font-medium text-muted-foreground">
            Mehr <Menu className="h-5 w-5" />
          </Link>
        </div>
      </header>
      <main ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-md px-4 pt-1" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.5rem)' }}>
          <ol>
            {PATH.map((game, i) => {
              const open = isOpen(game.id);
              return (
                <li key={game.id}>
                  {i > 0 && ( // Verbindung zur Stufe davor: füllt sich, wenn sie geschafft ist
                    <span className="ml-[46px] block h-5 w-1 overflow-hidden bg-border">
                      <span className={`block w-full bg-accent transition-[height] duration-500 ${open ? 'h-full' : 'h-0'}`} />
                    </span>
                  )}
                  <GameCard game={game} open={open} isCurrent={game === current} lockedText={i > 0 && `Öffnet sich nach den ${PATH[i - 1].title}`}
                    trailing={isDone(game.id) && <Stars count={getStars(game.id)} size="h-5 w-5" />} explore />
                </li>
              );
            })}
          </ol>

          <section className="mt-9">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-xl font-bold text-foreground">Weitere Spiele</h2>
              <StarCount aria-label={`${collected} Sterne gesammelt`}>{collected}</StarCount>
            </div>
            <p className="mt-0.5 px-1 text-sm text-muted-foreground">Deine Sterne schalten sie frei.</p>
            <ul className="mt-4 flex flex-col gap-3">
              {BONUS_GAMES.map((game) => {
                const open = isOpen(game.id);
                const played = game.id === 'olderthan' ? record > 0 : isDone(game.id);
                const done = played && <Stars count={getStars(game.id)} size="h-5 w-5" />;
                return (
                  <li key={game.id}>
                    <GameCard game={game.id === 'olderthan' && record > 0 ? { ...game, count: `Rekord: ${record}` } : game} open={open} lockedText={`Öffnet sich mit ${game.needs} Sternen`}
                      trailing={open ? done : <StarCount muted>{Math.min(collected, game.needs)}/{game.needs}</StarCount>} />
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}

function StarCount({ muted, children, ...rest }) {
  return (
    <span className={`flex items-center gap-1 font-semibold tabular-nums ${muted ? 'text-sm text-muted-foreground' : 'text-lg text-accent'}`} {...rest}>
      <Star className={muted ? 'h-4 w-4' : 'h-5 w-5'} fill="currentColor" />{children}
    </span>
  );
}

// Ein Kasten je Spiel: farbig mit Knöpfen, solange verschlossen grau mit Schloss und Bedingung.
function GameCard({ game, open, isCurrent, lockedText, trailing, explore }) {
  const { id, title, count, path = `/spiel/${id}` } = game;
  const button = 'flex h-11 flex-1 items-center justify-center rounded-2xl text-[15px] font-semibold';
  return (
    <div data-game={id} className={`flex gap-4 rounded-3xl p-4 transition-[background-color,box-shadow] delay-500 duration-700 ${open ? 'bg-card' : 'bg-muted/40'} ${isCurrent ? 'ring-2 ring-primary' : ''}`}>
      <StageCore stageId={id} locked={!open} done={explore && isDone(id)} className="w-16" />
      <div className="min-w-0 flex-1">
        <div className="flex min-h-[52px] flex-col justify-center">
          <h3 className={`font-display text-xl font-bold leading-tight transition-colors duration-700 max-[359px]:text-lg ${open ? 'text-foreground' : 'text-muted-foreground'}`}>{title}</h3>
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 text-sm leading-snug text-muted-foreground">{open ? count : lockedText}</p>
            <span className="flex-shrink-0">{trailing}</span>
          </div>
        </div>
        <motion.div initial={false} animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }} transition={{ duration: 0.4, delay: 0.5 }} className="overflow-hidden">
          {open && (
            <div className="flex gap-2 pt-2">
              <Link to={path} aria-label={`${title} spielen`}
                className={`${button} ${isCurrent ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'}`}>Spielen</Link>
              {explore && <Link to={`/entdecken/${id}`} aria-label={`${title} entdecken`} className={`${button} bg-primary/10 text-primary`}>Entdecken</Link>}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
