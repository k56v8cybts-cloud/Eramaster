import React, { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bone, Flame, Globe2, Info, Skull, Sprout, X } from 'lucide-react';
import { infoItem, pickPair } from '@/lib/olderThanData';
import { isEarned, isUnlocked, openBonusGames } from '@/lib/games';
import { ago, agoInWords } from '@/lib/format';
import { bestStreak, saveRun, starsForStreak, STREAK_STARS } from '@/lib/runs';
import { addPoints, POINTS } from '@/lib/progress';
import ResultScreen from '@/components/game/ResultScreen';
import Unlocked from '@/components/game/Unlocked';
import Stars from '@/components/Stars';
import LearnSheet from '@/components/timeline/LearnSheet';

// „Wie weit ist es bis zum nächsten Stern?"
function nextStar(streak) {
  const stars = starsForStreak(streak);
  return stars === 3 ? 'Alle drei Sterne geholt' : `Noch ${STREAK_STARS[stars] - streak} bis zum ${stars + 1}. Stern`;
}

// „Was ist älter?": Serie bis zum ersten Fehler, Sterne für 5, 10 und 20 in Folge.
export default function OlderThanGame() {
  const navigate = useNavigate();
  const [record, setRecord] = useState(bestStreak);
  const [pair, setPair] = useState(() => pickPair());
  const [streak, setStreak] = useState(0);
  const [pickedId, setPickedId] = useState(null);
  const [over, setOver] = useState(false);
  const [info, setInfo] = useState(null); // Eintrag der offenen Infokarte
  const [counts] = useState(() => isEarned('olderthan')); // nur per Admin-Schalter offen: Serie zählt nicht
  const [bonusBefore, setBonusBefore] = useState(openBonusGames); // Stand vor dieser Runde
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

  // Wer mitten in der Serie aufhört, behält sie (nach einem Fehler ist sie schon gespeichert)
  const leave = () => {
    if (counts && streak > 0 && !(answered && !wasRight)) saveRun('olderthan', { streak });
    navigate('/');
  };

  const restart = () => {
    setBonusBefore(openBonusGames());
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
    const bonus = openBonusGames().filter((g) => !bonusBefore.includes(g)); // neu durch die Sterne dieser Runde
    return (
      <ResultScreen
        stars={starsForStreak(streak)}
        bigNumber={streak}
        celebrate={isRecord}
        title={isRecord ? 'Neuer Rekord!' : 'Serie beendet'}
        subtitle={isRecord ? `${streak} Richtige in Folge` : `Dein Rekord: ${record}`}
        note={starsForStreak(streak) < 3 ? `Den ${starsForStreak(streak) + 1}. Stern gibt es bei ${STREAK_STARS[starsForStreak(streak)]} Richtigen in Folge.` : undefined}
        points={counts ? streak * POINTS.right : 0}
        primary={{ label: 'Nochmal', onClick: restart }}
        secondary={[{ label: 'Zur Übersicht', onClick: () => navigate('/') }]}
      >
        {bonus.length > 0 ? <Unlocked bonus={bonus} /> : undefined}
      </ResultScreen>
    );
  }

  return (
    <div className="flex flex-col overflow-hidden bg-background" style={{ height: '100dvh' }}>
      <header className="pt-safe shrink-0">
        <div className="mx-auto flex h-14 max-w-md items-center px-2 pr-5">
          <button onClick={leave} aria-label="Spiel beenden" className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground">
            <X className="h-5 w-5" />
          </button>
          <span className="ml-auto mr-4"><Stars count={starsForStreak(streak)} size="h-5 w-5" /></span>
          <motion.span key={streak} initial={{ scale: streak ? 1.4 : 1 }} animate={{ scale: 1 }}
            className={`flex items-center gap-1 text-xl font-bold tabular-nums ${streak ? 'text-accent' : 'text-muted-foreground'}`} aria-label={`Serie: ${streak}`}>
            <Flame className="h-5 w-5" fill={streak ? 'currentColor' : 'none'} />{streak}
          </motion.span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md min-h-0 flex-1 flex-col px-5">
        <div className="pb-3 text-center">
          <h1 className="font-display text-2xl font-bold leading-tight text-foreground">Was ist älter?</h1>
          <p className="text-sm text-muted-foreground">{nextStar(streak)}</p>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={pair[0].id + pair[1].id} className="flex min-h-0 flex-1 flex-col gap-3"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.18 }}>
            {pair.map((item) => (
              <Card key={item.id} item={item} answered={answered} isOlder={item.id === older.id} isPicked={item.id === pickedId} onClick={() => (answered ? setInfo(infoItem(item)) : choose(item))} />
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

      <LearnSheet items={info ? [info] : []} openId={info?.id} onOpen={() => {}} onClose={() => setInfo(null)} />
    </div>
  );
}

const FALLBACK_ICON = { Lebewesen: Bone, Ereignis: Sprout, Massenaussterben: Skull };

// Bild oben, Text unten. Der erste Tipp ist die Antwort; danach öffnet ein Tipp die Infokarte.
function Card({ item, answered, isOlder, isPicked, onClick }) {
  const [broken, setBroken] = useState(false);
  const outline = !answered ? 'border-transparent' : isOlder ? 'border-green-600' : isPicked ? 'border-red-600' : 'border-transparent';
  const Icon = FALLBACK_ICON[item.type] || Globe2;
  return (
    <motion.button type="button" onClick={onClick} whileTap={{ scale: 0.98 }} aria-label={answered ? `Mehr über ${item.name}` : item.name}
      className={`relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border-4 bg-card text-left transition-colors ${outline}`}>
      {item.image && !broken ? (
        <img src={item.image} alt="" draggable={false} onError={() => setBroken(true)}
          className={`min-h-0 w-full flex-1 bg-white ${item.type === 'Lebewesen' ? 'object-contain' : 'object-cover'}`} style={{ objectPosition: item.focus }} />
      ) : (
        <span className="flex min-h-0 w-full flex-1 items-center justify-center text-white" style={{ backgroundColor: item.color }}>
          <Icon className="h-16 w-16 opacity-80" strokeWidth={1.5} />
        </span>
      )}
      <span className="block w-full flex-shrink-0 px-4 py-3 [@media(max-height:700px)]:py-2">
        <span className="block text-sm text-muted-foreground">{item.type}</span>
        <span className="block hyphens-auto font-display text-xl font-bold leading-tight text-foreground" lang="de">{item.name}</span>
        {answered && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-0.5 block text-sm leading-snug text-muted-foreground">
            <span className="[@media(max-height:700px)]:hidden">{agoInWords(item.start_ma, item.end_ma)}</span>
            <span className="hidden [@media(max-height:700px)]:inline">{ago(item.start_ma, item.end_ma)}</span>
          </motion.span>
        )}
      </span>
      {answered && (
        <span className="absolute left-3 top-3 flex h-8 items-center gap-1 rounded-full bg-card px-3 text-sm font-semibold text-foreground shadow-md">
          <Info className="h-4 w-4" /> Mehr
        </span>
      )}
      {answered && isPicked && !isOlder && (
        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white">
          <X className="h-5 w-5" strokeWidth={3} />
        </span>
      )}
    </motion.button>
  );
}
