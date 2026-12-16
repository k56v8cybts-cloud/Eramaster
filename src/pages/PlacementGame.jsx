import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GAMES } from '@/lib/games';
import { shuffle } from '@/lib/geoUtils';
import { isUnlocked, nextOnPath } from '@/lib/badges';
import { saveRun, starsForErrors } from '@/lib/runs';
import { addPoints, POINTS } from '@/lib/progress';
import { recordAnswer } from '@/lib/srs';
import GameHeader from '@/components/game/GameHeader';
import FeedbackBar from '@/components/game/FeedbackBar';
import ResultScreen from '@/components/game/ResultScreen';
import StrataBoard from '@/components/game/StrataBoard';
import UnitsBoard from '@/components/game/UnitsBoard';
import ExtinctionsBoard from '@/components/game/ExtinctionsBoard';
import Stars from '@/components/Stars';

const BOARDS = { strata: StrataBoard, units: UnitsBoard, extinctions: ExtinctionsBoard };
const CORRECT_MS = 900;

export default function PlacementGame() {
  const { gameId } = useParams();
  const [round, setRound] = useState(0);
  const game = GAMES[gameId];
  if (!game || !isUnlocked(gameId)) return <Navigate to="/" replace />;
  return <Round key={`${gameId}-${round}`} game={game} onReplay={() => setRound((r) => r + 1)} />;
}

function Round({ game, onReplay }) {
  const navigate = useNavigate();
  const tasks = useMemo(() => game.buildItems(), [game]);
  const [queue, setQueue] = useState(() => shuffle(tasks).map((task) => ({ task, retry: false })));
  const [solved, setSolved] = useState({}); // Feld-id → gelöste Aufgaben
  const [errors, setErrors] = useState(0);
  const [combo, setCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [feedback, setFeedback] = useState(null); // { key, ok, tiles: { id: 'correct'|'wrong' }, … }
  const [missed, setMissed] = useState(0);
  const [done, setDone] = useState(false);
  const startedAt = useRef(Date.now());
  const boardRef = useRef(null);
  const timer = useRef(null);
  const locked = useRef(false); // sperrt sofort, auch bei zwei Tipps im selben Moment
  useEffect(() => () => clearTimeout(timer.current), []);

  const { task, retry } = queue[0] || {};
  const solvedCount = tasks.length - queue.length;
  const Board = BOARDS[game.board];

  const pick = (tileId) => {
    if (locked.current || !task) return;
    locked.current = true;
    const key = `${task.id}-${errors}-${solvedCount}`;

    if (task.answers.includes(tileId)) {
      const gained = retry ? POINTS.retry : POINTS.right;
      addPoints(gained);
      setPoints((p) => p + gained);
      setCombo((c) => c + 1);
      setFeedback({ key, ok: true, tiles: { [tileId]: 'correct' }, title: task.title, subtitle: task.answerLabel, points: gained });
      timer.current = setTimeout(() => {
        setSolved((s) => ({ ...s, [tileId]: [...(s[tileId] || []), task] }));
        setFeedback(null);
        locked.current = false;
        const rest = queue.slice(1);
        setQueue(rest);
        if (rest.length === 0) {
          saveRun(game.id, { errors, total: tasks.length, elapsed: Date.now() - startedAt.current });
          setDone(true);
        }
      }, CORRECT_MS);
      return;
    }

    setErrors((e) => e + 1);
    setCombo(0);
    if (!retry) {
      recordAnswer(task.cardId, false); // landet im Karteikasten unter „Üben"
      setMissed((m) => m + 1);
    }
    const tiles = { [tileId]: 'wrong' };
    task.answers.forEach((id) => { tiles[id] = 'correct'; });
    setFeedback({ key, ok: false, tiles, title: task.title, subtitle: `Richtig ist: ${task.answerLabel}`, fact: task.fact });
    requestAnimationFrame(() => {
      boardRef.current?.querySelector(`[data-tile="${task.answers[0]}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  };

  // Nach einem Fehler kommt die Aufgabe ein paar Fragen später noch einmal
  const continueAfterMistake = () => {
    const rest = queue.slice(1);
    rest.splice(Math.min(rest.length, 2 + Math.floor(Math.random() * 3)), 0, { task, retry: true });
    setFeedback(null);
    setQueue(rest);
    locked.current = false;
  };

  if (done) {
    const stars = starsForErrors(errors, tasks.length);
    const next = nextOnPath(game.id);
    const canAdvance = next && isUnlocked(next.id);
    const close = { label: 'Fertig', onClick: () => navigate('/') };
    const replay = { label: stars === 3 ? 'Nochmal spielen' : 'Nochmal für drei Sterne', onClick: onReplay };
    return (
      <ResultScreen
        stars={stars}
        celebrate={stars === 3}
        title={stars === 3 ? 'Fehlerfrei!' : stars === 2 ? 'Stark gemacht!' : 'Geschafft!'}
        subtitle={stars === 3 ? `${game.title}: alle ${tasks.length} richtig` : `${game.title}: ${errors} Fehler bei ${tasks.length} Aufgaben`}
        points={points}
        note={missed > 0 ? `${missed === 1 ? 'Eine Karte liegt' : `${missed} Karten liegen`} jetzt in deinem Übungsstapel und ${missed === 1 ? 'kommt' : 'kommen'} dort öfter dran.` : undefined}
        primary={canAdvance ? { label: `Weiter: ${next.title}`, onClick: () => navigate(`/spiel/${next.id}`) } : stars < 3 ? replay : close}
        secondary={canAdvance ? [close] : stars < 3 ? [close] : [replay]}
      />
    );
  }

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <GameHeader progress={solvedCount / tasks.length} combo={combo} onClose={() => navigate('/')}>
        <Stars count={starsForErrors(errors, tasks.length)} />
      </GameHeader>

      <div className="mx-auto w-full max-w-2xl flex-shrink-0 overflow-hidden px-5 pb-4">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={task.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }}
            className="flex min-h-14 items-center gap-4">
            {task.image && (
              <img src={task.image} alt="" className="h-20 w-28 flex-shrink-0 rounded-2xl bg-muted object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{game.prompt}</p>
              <p className="font-display text-2xl font-bold leading-tight text-foreground">{task.title}</p>
              {task.hint && <p className="text-sm text-muted-foreground">{task.hint}</p>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div ref={boardRef} className={`hide-scrollbar mx-auto w-full max-w-2xl min-h-0 flex-1 overflow-y-auto ${feedback && !feedback.ok ? 'pb-64' : ''}`}>
        <Board tasks={tasks} columns={game.columns} solved={solved} feedback={feedback} onPick={pick} />
      </div>
      <FeedbackBar feedback={feedback} onContinue={continueAfterMistake} />
    </div>
  );
}
