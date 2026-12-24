import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Skull } from 'lucide-react';
import { answerSpan, coarseLevel, GAMES, isEarned, isNearMiss, isUnlocked, nextOnPath, openBonusGames, PATH } from '@/lib/games';
import { getById, shuffle } from '@/lib/geoUtils';
import { DISCOVER_ITEMS } from '@/lib/timelineItems';
import { isDone, saveRun, starsForRun } from '@/lib/runs';
import { addPoints, POINTS } from '@/lib/progress';
import { recordAnswer } from '@/lib/srs';
import { useTimeScale } from '@/lib/timeScale';
import GameHeader from '@/components/game/GameHeader';
import FeedbackBar from '@/components/game/FeedbackBar';
import ResultScreen from '@/components/game/ResultScreen';
import StrataBoard from '@/components/game/StrataBoard';
import UnitsBoard, { UnitsHeader } from '@/components/game/UnitsBoard';
import ScaleSwitch from '@/components/timeline/ScaleSwitch';
import { BoardMiniMap } from '@/components/timeline/ScaleParts';
import LearnSheet from '@/components/timeline/LearnSheet';
import Stars from '@/components/Stars';
import Unlocked from '@/components/game/Unlocked';

const BOARDS = { strata: StrataBoard, units: UnitsBoard };
const CORRECT_MS = 900;
const MISTAKE_BAR_PX = 180; // so viel verdeckt die Meldung nach einem Fehler

// Nach einem Fehler: das richtige Feld in die Mitte holen, zusammen mit dem getippten, wenn beide passen
function showTiles(board, rightId, pickedId) {
  if (!board) return;
  const view = board.getBoundingClientRect();
  const height = view.height - MISTAKE_BAR_PX;
  const [right, picked] = [rightId, pickedId].map((id) => board.querySelector(`[data-tile="${id}"]`).getBoundingClientRect());
  const top = Math.min(right.top, picked.top);
  const bottom = Math.max(right.bottom, picked.bottom);
  const middle = bottom - top <= height ? (top + bottom) / 2 : (right.top + right.bottom) / 2;
  board.scrollBy({ top: middle - view.top - height / 2, behavior: 'smooth' });
}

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
  const [coarse, setCoarse] = useState(0); // Aufgaben, die beim ersten Mal nur grob richtig waren
  const [combo, setCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [feedback, setFeedback] = useState(null); // { key, ok, tiles: { id: 'correct'|'wrong' }, … }
  const [missed, setMissed] = useState(0);
  const [extinctionMissed, setExtinctionMissed] = useState(false); // für das Abzeichen „Big-Five-Kenner"
  const [done, setDone] = useState(false);
  const [before] = useState(() => ({ done: isDone(game.id), bonus: openBonusGames() })); // Stand vor dieser Runde
  const [counts] = useState(() => isEarned(game.id)); // nur per Admin-Schalter offen: Runde zählt nicht
  const [infoId, setInfoId] = useState(null); // geöffnete Infotafel
  const startedAt = useRef(Date.now());
  const boardRef = useRef(null);
  const { px, relative, setRelative } = useTimeScale(boardRef);
  const timer = useRef(null);
  const locked = useRef(false); // sperrt sofort, auch bei zwei Tipps im selben Moment
  useEffect(() => () => clearTimeout(timer.current), []);

  const { task, retry } = queue[0] || {};
  const solvedCount = tasks.length - queue.length;
  const Board = BOARDS[game.board];
  const onPath = PATH.includes(game);
  const leave = () => navigate('/');

  // Infotafel zu einem Feld des Spielfelds
  const openInfo = (tileId) => { if (!feedback?.ok) setInfoId(`unit:${tileId}`); };

  const pick = (tileId) => {
    if (locked.current || !task) return;
    locked.current = true;
    const key = `${task.id}-${Date.now()}`;

    if (task.answers.includes(tileId)) {
      const gained = !counts ? 0 : retry ? POINTS.retry : POINTS.right;
      if (counts) addPoints(gained);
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
          if (counts) {
            const bigFive = tasks.some((t) => t.extinction) && !extinctionMissed;
            saveRun(game.id, { errors, total: tasks.length, elapsed: Date.now() - startedAt.current, ...(coarse > 0 && { coarse }), ...(bigFive && { bigFive }) });
          }
          setDone(true);
        }
      }, CORRECT_MS);
      return;
    }

    // Ära oder Äon stimmt: ein paar Punkte und die genaue Lösung, später kommt die Frage noch einmal.
    // Beim zweiten Mal gibt es dafür nichts mehr, sonst ließen sich endlos Punkte sammeln.
    const level = game.board === 'units' && coarseLevel(task, tileId);
    if (level) {
      const gained = counts && !retry ? POINTS[level] : 0;
      if (gained) addPoints(gained);
      setPoints((p) => p + gained);
      if (!retry) setCoarse((c) => c + 1);
      if (task.extinction) setExtinctionMissed(true);
      const tiles = { [tileId]: 'coarse' };
      task.answers.forEach((id) => { tiles[id] = 'correct'; });
      setFeedback({ key, ok: false, coarse: true, tiles, title: `${getById(tileId).name} stimmt`, subtitle: <>Genauer: <strong>{answerSpan(task.answers)}</strong></>, points: gained });
      requestAnimationFrame(() => showTiles(boardRef.current, task.answers[0], tileId));
      return;
    }

    setErrors((e) => e + 1);
    setCombo(0);
    if (task.extinction) setExtinctionMissed(true);
    if (!retry && counts) {
      recordAnswer(task.cardId, false); // landet im Karteikasten unter „Üben"
      setMissed((m) => m + 1);
    }
    const tiles = { [tileId]: 'wrong' };
    task.answers.forEach((id) => { tiles[id] = 'correct'; });
    setFeedback({ key, ok: false, tiles, near: isNearMiss(game.board, task, tileId) });
    requestAnimationFrame(() => showTiles(boardRef.current, task.answers[0], tileId));
  };

  // Nach einem Fehler oder einer groben Antwort kommt die Aufgabe ein paar Fragen später noch einmal
  const continueAfterMistake = () => {
    const rest = queue.slice(1);
    rest.splice(Math.min(rest.length, 2 + Math.floor(Math.random() * 3)), 0, { task, retry: true });
    setFeedback(null);
    setQueue(rest);
    locked.current = false;
  };

  if (done) {
    const stars = starsForRun({ errors });
    const next = nextOnPath(game.id);
    const firstTime = onPath && !before.done;
    const result = stars === 3 && coarse === 0 ? `${tasks.length} von ${tasks.length} richtig` : `${errors} Fehler${coarse > 0 ? ` und ${coarse}-mal nur grob` : ''} bei ${tasks.length} Aufgaben`;
    const unlocks = next && firstTime;
    const bonus = openBonusGames().filter((g) => !before.bonus.includes(g)); // neu durch die Sterne dieser Runde
    const canAdvance = next && (unlocks || stars === 3);
    const close = { label: 'Zur Übersicht', onClick: leave };
    const replay = { label: stars === 3 ? 'Nochmal spielen' : 'Nochmal für drei Sterne', onClick: onReplay };
    return (
      <ResultScreen
        stars={stars}
        celebrate={stars === 3 || firstTime}
        title={firstTime ? `${game.title} geschafft!` : stars === 3 ? 'Fehlerfrei!' : stars === 2 ? 'Stark gemacht!' : stars === 1 ? 'Gut gemacht!' : 'Geschafft!'}
        subtitle={firstTime ? result : `${game.title}: ${result}`}
        points={points}
        note={!onPath && missed > 0 ? `${missed === 1 ? 'Eine Karte liegt' : `${missed} Karten liegen`} jetzt in deinem Übungsstapel und ${missed === 1 ? 'kommt' : 'kommen'} dort öfter dran.` : undefined}
        primary={canAdvance ? { label: `Weiter: ${next.title}`, onClick: () => navigate(`/spiel/${next.id}`) } : stars < 3 ? replay : close}
        secondary={canAdvance ? (stars < 3 ? [replay, close] : [close]) : stars < 3 ? [close] : [replay]}
      >
        {unlocks || bonus.length > 0 ? <Unlocked stage={unlocks ? next : null} bonus={bonus} /> : !onPath ? undefined
          : firstTime && <p className="text-center text-base font-medium text-foreground">Du hast alle vier Stufen geschafft.</p>}
      </ResultScreen>
    );
  }

  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <GameHeader progress={solvedCount / tasks.length} combo={onPath ? 0 : combo} onClose={leave}>
        <Stars count={starsForRun({ errors })} size="h-5 w-5" />
        <ScaleSwitch on={relative} onChange={setRelative} />
      </GameHeader>

      <div className="mx-auto w-full max-w-2xl flex-shrink-0 overflow-hidden px-5 pb-4">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={task.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }}
            className="flex min-h-14 items-center gap-4">
            {task.image && (
              <img src={task.image} alt="" className="h-20 w-28 flex-shrink-0 rounded-2xl bg-muted object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            )}
            {task.extinction && (
              <span className="flex h-20 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-[#C1443B] text-white"><Skull className="h-9 w-9" /></span>
            )}
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{task.prompt || game.prompt}</p>
              <p lang="de" className="hyphens-auto break-words font-display text-2xl font-bold leading-tight text-foreground">{task.title}</p>
              {task.hint && <p className="text-sm text-muted-foreground">{task.hint}</p>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {game.board === 'units' && <UnitsHeader coarse={game.coarse} retry={retry} />}
      <div className="relative mx-auto min-h-0 w-full max-w-2xl flex-1 overflow-hidden">
        <div ref={boardRef} className="hide-scrollbar h-full overflow-y-auto"
          style={{ paddingBottom: feedback && !feedback.ok ? MISTAKE_BAR_PX : 0 }}>
          <Board tasks={tasks} columns={game.columns} coarse={game.coarse} solved={solved} feedback={feedback} onPick={pick} onInfo={openInfo} px={px} />
        </div>
        <BoardMiniMap scrollRef={boardRef} px={px} />
      </div>
      <FeedbackBar feedback={feedback} onContinue={continueAfterMistake} />
      <LearnSheet items={DISCOVER_ITEMS.filter((i) => i.id === infoId)} openId={infoId} onOpen={setInfoId} onClose={() => setInfoId(null)} />
    </div>
  );
}
