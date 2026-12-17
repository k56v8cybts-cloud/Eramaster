import React, { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Play } from 'lucide-react';
import { isUnlocked, PATH } from '@/lib/games';
import { DISCOVER_ITEMS } from '@/lib/timelineItems';
import { getRead } from '@/lib/discovery';
import { useTimeScale } from '@/lib/timeScale';
import StrataBoard from '@/components/game/StrataBoard';
import ScaleSwitch from '@/components/timeline/ScaleSwitch';
import { BoardMiniMap } from '@/components/timeline/ScaleParts';
import LearnSheet from '@/components/timeline/LearnSheet';

const UNIT_ITEMS = DISCOVER_ITEMS.filter((i) => i.topic === 'units');

// Eine Stufe des Wegs zum Lernen: dieselben Schichten wie im Spiel, aber beschriftet.
// Antippen öffnet die Lernkarte, dort geht es durch alle Einheiten der Stufe.
export default function DiscoverStage() {
  const { stageId } = useParams();
  const stage = PATH.find((g) => g.id === stageId);
  if (!stage || !isUnlocked(stageId)) return <Navigate to="/" replace />;
  return <Stage key={stage.id} stage={stage} />;
}

function Stage({ stage }) {
  const [openId, setOpenId] = useState(null);
  const [read, setRead] = useState(getRead);
  const scrollRef = useRef(null);
  const { px, relative, setRelative } = useTimeScale(scrollRef);

  const stageItems = useMemo(() => UNIT_ITEMS.filter((i) => stage.columns[i.unit.level] === 'target'), [stage]);
  const readCount = stageItems.filter((i) => read.has(i.id)).length;

  // Auch die übergeordnete Spalte ist antippbar; geblättert wird dann auf deren Ebene
  const open = UNIT_ITEMS.find((i) => i.id === openId);
  const sheetItems = !open || stageItems.includes(open)
    ? stageItems
    : UNIT_ITEMS.filter((i) => i.unit.level === open.unit.level);

  const explore = { onOpen: (unit) => setOpenId(`unit:${unit.id}`) };
  const close = () => { setOpenId(null); setRead(getRead()); };

  return (
    <div className="pt-safe relative flex flex-col bg-background" style={{ height: '100dvh' }}>
      <div className="mx-auto flex h-14 w-full max-w-2xl flex-shrink-0 items-center gap-1 pl-2 pr-4">
        <Link to="/" aria-label="Zurück" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-foreground">
          <ChevronLeft className="h-6 w-6" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl font-bold leading-tight text-foreground">{stage.title}</h1>
          <p className="text-xs text-muted-foreground">Tippe eine Schicht an</p>
        </div>
        <span className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground" role="img" aria-label={`${readCount} von ${stageItems.length} gelesen`}>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />{readCount}/{stageItems.length}
        </span>
        <span className="ml-3"><ScaleSwitch on={relative} onChange={setRelative} /></span>
      </div>

      <div className="relative mx-auto min-h-0 w-full max-w-2xl flex-1 overflow-hidden">
        <div ref={scrollRef} className="hide-scrollbar h-full overflow-y-auto pb-16">
          <StrataBoard columns={stage.columns} explore={explore} px={px} />
        </div>
        <BoardMiniMap scrollRef={scrollRef} px={px} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }}>
        <Link to={`/spiel/${stage.id}`} className="pointer-events-auto flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg">
          <Play className="h-4 w-4" fill="currentColor" /> Jetzt spielen
        </Link>
      </div>

      <LearnSheet items={sheetItems} openId={openId} onOpen={setOpenId} onClose={close} />
    </div>
  );
}
