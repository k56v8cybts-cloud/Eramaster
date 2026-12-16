import React, { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Play } from 'lucide-react';
import { PATH } from '@/lib/games';
import { isUnlocked } from '@/lib/badges';
import { DISCOVER_ITEMS } from '@/lib/timelineItems';
import { getRead } from '@/lib/discovery';
import StrataBoard from '@/components/game/StrataBoard';
import LearnSheet from '@/components/timeline/LearnSheet';

const UNIT_ITEMS = DISCOVER_ITEMS.filter((i) => i.topic === 'units');

// Eine Stufe des Wegs zum Lernen: dieselben Schichten wie im Spiel, aber beschriftet.
// Antippen öffnet die Lernkarte, dort geht es durch alle Einheiten der Stufe.
export default function DiscoverStage() {
  const { stageId } = useParams();
  const stage = PATH.find((g) => g.id === stageId);
  if (!stage) return <Navigate to="/entdecken" replace />;
  return <Stage key={stage.id} stage={stage} />;
}

function Stage({ stage }) {
  const [openId, setOpenId] = useState(null);
  const [read, setRead] = useState(getRead);

  const stageItems = useMemo(() => UNIT_ITEMS.filter((i) => stage.columns[i.unit.level] === 'target'), [stage]);
  const readCount = stageItems.filter((i) => read.has(i.id)).length;

  // Auch die übergeordnete Spalte ist antippbar; geblättert wird dann auf deren Ebene
  const open = UNIT_ITEMS.find((i) => i.id === openId);
  const sheetItems = !open || stageItems.includes(open)
    ? stageItems
    : UNIT_ITEMS.filter((i) => i.unit.level === open.unit.level);

  const explore = { read, onOpen: (unit) => setOpenId(`unit:${unit.id}`) };
  const close = () => { setOpenId(null); setRead(getRead()); };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex h-14 w-full max-w-2xl flex-shrink-0 items-center gap-1 pl-2 pr-4">
        <Link to="/" aria-label="Zurück zu Spielen" className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-foreground">
          <ChevronLeft className="h-6 w-6" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl font-bold leading-tight text-foreground">{stage.title}</h1>
          <p className="text-xs text-muted-foreground">Tippe eine Schicht an</p>
        </div>
        <span className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground" role="img" aria-label={`${readCount} von ${stageItems.length} gelesen`}>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />{readCount}/{stageItems.length}
        </span>
      </div>

      <div className={`hide-scrollbar mx-auto w-full max-w-2xl min-h-0 flex-1 overflow-y-auto ${isUnlocked(stage.id) ? 'pb-16' : ''}`}>
        <StrataBoard columns={stage.columns} explore={explore} />
      </div>

      {isUnlocked(stage.id) && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center">
          <Link to={`/spiel/${stage.id}`} className="pointer-events-auto flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg">
            <Play className="h-4 w-4" fill="currentColor" /> Jetzt spielen
          </Link>
        </div>
      )}

      <LearnSheet items={sheetItems} openId={openId} onOpen={setOpenId} onClose={close} />
    </div>
  );
}
