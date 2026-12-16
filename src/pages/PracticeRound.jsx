import React, { useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { ALL_CARDS, buildOptions, cardsForTopics } from '@/lib/trainingData';
import { pickSession, recordAnswer } from '@/lib/srs';
import { addPoints, POINTS } from '@/lib/progress';
import { readJson } from '@/lib/storage';
import GameHeader from '@/components/game/GameHeader';
import ResultScreen from '@/components/game/ResultScreen';
import { PRACTICE_TOPICS_KEY } from './Practice';

const ROUND_SIZE = 10;
const REPEAT_GAP = 3; // falsch beantwortete Karte kommt nach so vielen Karten nochmal

export default function PracticeRound() {
  const [round, setRound] = useState(0);
  const topics = readJson(PRACTICE_TOPICS_KEY, null);
  const cards = topics ? cardsForTopics(topics) : ALL_CARDS;
  if (cards.length === 0) return <Navigate to="/ueben" replace />;
  return <Round key={round} cards={cards} onReplay={() => setRound((r) => r + 1)} />;
}

function Round({ cards, onReplay }) {
  const navigate = useNavigate();
  // Die Liste wächst, wenn falsche Karten noch einmal eingereiht werden
  const [items, setItems] = useState(() => pickSession(cards, ROUND_SIZE).map((card) => ({ card, repeat: false })));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [firstTry, setFirstTry] = useState(0);
  const [combo, setCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const locked = useRef(false); // sperrt sofort, auch bei zwei Tipps im selben Moment

  const { card, repeat } = items[Math.min(index, items.length - 1)];
  // eslint-disable-next-line react-hooks/exhaustive-deps -- neue Reihenfolge auch bei Wiederholung derselben Karte
  const options = useMemo(() => buildOptions(card), [card, index]);
  const answered = picked !== null;
  const wasRight = picked === card.correct;
  const total = items.filter((i) => !i.repeat).length;

  if (index >= items.length) {
    const perfect = firstTry === total;
    return (
      <ResultScreen
        bigNumber={`${firstTry}/${total}`}
        celebrate={perfect}
        title={perfect ? 'Alles gewusst!' : 'Runde geschafft'}
        subtitle="beim ersten Versuch richtig"
        points={points}
        primary={{ label: 'Nächste Runde', onClick: onReplay }}
        secondary={[{ label: 'Fertig', onClick: () => navigate('/ueben') }]}
      />
    );
  }

  const choose = (option) => {
    if (locked.current) return;
    locked.current = true;
    setPicked(option);
    const right = option === card.correct;
    recordAnswer(card.id, right);
    if (right) {
      const gained = repeat ? POINTS.retry : POINTS.right;
      addPoints(gained);
      setPoints((p) => p + gained);
      setCombo((c) => c + 1);
      if (!repeat) setFirstTry((n) => n + 1);
      return;
    }
    setCombo(0);
    if (!repeat) {
      setItems((prev) => {
        const next = [...prev];
        next.splice(Math.min(next.length, index + 1 + REPEAT_GAP), 0, { card, repeat: true });
        return next;
      });
    }
  };

  const proceed = () => {
    if (!locked.current) return;
    locked.current = false;
    setPicked(null);
    setIndex((i) => i + 1);
  };

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <GameHeader progress={(index + (answered ? 1 : 0)) / items.length} combo={combo} onClose={() => navigate('/ueben')} />

      <main className="min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div key={index} className="mx-auto max-w-md px-5 pb-6 pt-2"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.18 }}>
            {card.image && (
              <img src={card.image} alt="" className="mb-5 h-44 w-full rounded-3xl bg-muted object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            <h1 className="font-display text-2xl font-bold leading-snug text-foreground">{card.question}</h1>

            <div className="mt-6 flex flex-col gap-2.5">
              {options.map((option) => {
                const isRight = answered && option === card.correct;
                const isWrong = answered && option === picked && !isRight;
                const look = isRight ? 'bg-green-600 text-white' : isWrong ? 'bg-red-600 text-white' : answered ? 'bg-card text-muted-foreground' : 'bg-card text-foreground active:bg-muted';
                return (
                  <button key={option} onClick={() => choose(option)} disabled={answered}
                    className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-5 py-3 text-left text-base font-medium leading-snug transition-colors ${look}`}>
                    <span className="flex-1">{option}</span>
                    {isRight && <Check className="h-5 w-5 flex-shrink-0" strokeWidth={3} />}
                    {isWrong && <X className="h-5 w-5 flex-shrink-0" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>

            {answered && card.explain && (
              <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{card.explain}</motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="shrink-0 px-5 pt-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)' }}>
        <button onClick={proceed} disabled={!answered}
          className={`mx-auto flex h-14 w-full max-w-md items-center justify-center rounded-2xl text-base font-semibold transition-opacity ${answered ? 'opacity-100' : 'opacity-0'} ${wasRight ? 'bg-green-600 text-white' : 'bg-foreground text-background'}`}>
          {wasRight ? `Richtig! +${repeat ? POINTS.retry : POINTS.right}` : repeat ? 'Weiter' : 'Weiter, kommt gleich nochmal'}
        </button>
      </footer>
    </div>
  );
}
