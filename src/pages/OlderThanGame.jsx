import React, { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, X } from 'lucide-react';
import { pickPair } from '@/lib/olderThanData';
import { isEarned, isUnlocked } from '@/lib/games';
import { agoInWords } from '@/lib/format';
import { bestStreak, saveRun } from '@/lib/runs';
import { addPoints, POINTS } from '@/lib/progress';
import ResultScreen from '@/components/game/ResultScreen';

// „Was ist älter?": Serie, bis zum ersten Fehler.
export default function OlderThanGame() {
  const navigate = useNavigate();
  const [record, setRecord] = useState(bestStreak);
  const [pair, setPair] = useState(() => pickPair());
  const [streak, setStreak] = useState(0);
  const [pickedId, setPickedId] = useState(null);
  const [over, setOver] = useState(false);
  const [counts] = useState(() => isEarned('olderthan')); // nur per Admin-Schalter offen: Serie zählt nicht
  const locked = useRef(false); // sperrt sofort, auch bei zwei Tipps im selben Moment

  const older = pair[0].start_ma >= pair[1].start_ma ? pair[0] : pair[1];
  const answered = pickedId !== null;
  const wasRight = pickedId === older.id;

  const choose = (item) => {
    if (locked.current) return;
    locked.current = true;
    setPickedId(item.id);
    if (item.id === older.id) {
      setStreak((s) => s + 1);
      if (counts) addPoints(POINTS.right);
    } else {
      if (counts) saveRun('olderthan', { streak });
    }
  };

  const proceed = () => {
    if (!locked.current) return;
    if (!wasRight) { setOver(true); return; }
    locked.current = false;
    setPair(pickPair());
    setPickedId(null);
  };

  const restart = () => {
    locked.current = false;
    setRecord(bestStreak());
    setPair(pickPair());
    setStreak(0);
    setPickedId(null);
    setOver(false);
  };

  if (!isUnlocked('olderthan')) return <Navigate to="/" replace />;

  if (over) {
    const isRecord = streak > record;
    return (
      <ResultScreen
        bigNumber={streak}
        celebrate={isRecord}
        title={isRecord ? 'Neuer Rekord!' : 'Serie beendet'}
        subtitle={isRecord ? `${streak} Richtige in Folge` : `Dein Rekord: ${record}`}
        points={counts ? streak * POINTS.right : 0}
        primary={{ label: 'Nochmal', onClick: restart }}
        secondary={[{ label: 'Zur Übersicht', onClick: () => navigate('/') }]}
      />
    );
  }

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <header className="pt-safe shrink-0">
        <div className="mx-auto flex h-14 max-w-md items-center px-2 pr-5">
          <button onClick={() => navigate('/')} aria-label="Spiel beenden" className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground">
            <X className="h-5 w-5" />
          </button>
          <motion.span key={streak} initial={{ scale: streak ? 1.4 : 1 }} animate={{ scale: 1 }}
            className={`ml-auto flex items-center gap-1 text-xl font-bold tabular-nums ${streak ? 'text-accent' : 'text-muted-foreground'}`} aria-label={`Serie: ${streak}`}>
            <Flame className="h-5 w-5" fill={streak ? 'currentColor' : 'none'} />{streak}
          </motion.span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md min-h-0 flex-1 flex-col px-5">
        <h1 className="pb-4 text-center font-display text-2xl font-bold text-foreground">Was ist älter?</h1>
        <AnimatePresence mode="wait">
          <motion.div key={pair[0].id + pair[1].id} className="flex min-h-0 flex-1 flex-col gap-3"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.18 }}>
            {pair.map((item) => (
              <Card key={item.id} item={item} answered={answered} isOlder={item.id === older.id} isPicked={item.id === pickedId} onClick={() => choose(item)} />
            ))}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="mx-auto w-full max-w-md shrink-0 px-5 pt-4" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)' }}>
        <button onClick={proceed} disabled={!answered}
          className={`h-14 w-full rounded-2xl text-base font-semibold transition-opacity ${answered ? 'opacity-100' : 'opacity-0'} ${wasRight ? 'bg-green-600 text-white' : 'bg-foreground text-background'}`}>
          {wasRight ? 'Richtig! Weiter' : 'Zum Ergebnis'}
        </button>
      </footer>
    </div>
  );
}

function Card({ item, answered, isOlder, isPicked, onClick }) {
  const outline = !answered ? 'ring-transparent' : isOlder ? 'ring-green-600' : isPicked ? 'ring-red-600' : 'ring-transparent';
  return (
    <motion.button onClick={onClick} disabled={answered} whileTap={answered ? undefined : { scale: 0.98 }}
      className={`relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden rounded-3xl bg-card px-5 text-center ring-4 ring-inset transition-shadow ${outline}`}>
      {item.image && (
        <img src={item.image} alt="" className="mb-3 h-24 w-40 flex-shrink rounded-2xl bg-muted object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      )}
      <span className="text-sm text-muted-foreground">{item.type}</span>
      <span className="font-display text-2xl font-bold leading-tight text-foreground" lang="de">{item.name}</span>
      {answered && (
        <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1.5 text-sm text-muted-foreground">
          {agoInWords(item.start_ma, item.end_ma)}
        </motion.span>
      )}
      {answered && isPicked && !isOlder && (
        <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white">
          <X className="h-5 w-5" strokeWidth={3} />
        </span>
      )}
    </motion.button>
  );
}
