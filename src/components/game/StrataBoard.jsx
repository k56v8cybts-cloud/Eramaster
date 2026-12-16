import React, { useMemo } from 'react';
import { Check, X } from 'lucide-react';
import { buildTimeline, contrastColor } from '@/lib/geoUtils';
import { AgeGutter } from '@/components/timeline/UnitRow';

// Spielfeld aus Gesteinsschichten. columns legt je Ebene fest, ob sie beschriftet ist ('label')
// oder erraten wird ('target'); nicht genannte Ebenen fehlen. Die Höhen folgen der Dauer und
// füllen den Bildschirm, wenn genug Platz ist.

const LEVELS = ['eon', 'era', 'period'];
const CHILDREN = { eon: 'eras', era: 'periods' };
const LABEL_WIDTH = { eon: 'w-20', era: 'w-28' };

export default function StrataBoard({ columns, solved, feedback, onPick }) {
  const levels = LEVELS.filter((l) => columns[l]);
  const roots = useMemo(() => {
    const eons = buildTimeline();
    if (columns.eon) return eons;
    return eons.flatMap((e) => e.eras).filter((era) => era.periods.length > 0);
  }, [columns]);

  const ctx = { columns, solved, feedback, onPick, firstId: youngestLeaf(roots[0], levels).id };
  return (
    <div className="flex min-h-full flex-col pb-4">
      {roots.map((u) => <Group key={u.id} unit={u} levels={levels} ctx={ctx} />)}
    </div>
  );
}

function youngestLeaf(unit, levels) {
  const child = levels.length > 1 ? unit[CHILDREN[unit.level]]?.[0] : null;
  return child ? youngestLeaf(child, levels.slice(1)) : unit;
}

function Group({ unit, levels, ctx }) {
  const rest = levels.slice(1);
  const children = unit[CHILDREN[unit.level]] || [];
  const grow = unit.start_ma - unit.end_ma;

  if (rest.length === 0) {
    return (
      <div className="flex" style={{ flexGrow: grow }}>
        <Tile unit={unit} ctx={ctx} className="min-h-[52px] flex-1" />
        <AgeGutter startMa={unit.start_ma} first={unit.id === ctx.firstId} />
      </div>
    );
  }
  return (
    <div className="flex" style={{ flexGrow: grow }}>
      <Tile unit={unit} ctx={ctx} className={`${LABEL_WIDTH[unit.level]} flex-shrink-0 border-r`} narrow />
      <div className="flex min-w-0 flex-1 flex-col">
        {children.length > 0
          ? children.map((c) => <Group key={c.id} unit={c} levels={rest} ctx={ctx} />)
          : ( // keine Untergliederung: Fläche läuft ohne eigenes Feld weiter
            <div className="flex min-h-[52px] flex-1">
              <div className="flex-1 border-b border-black/10" style={{ backgroundColor: unit.color }} />
              <AgeGutter startMa={unit.start_ma} />
            </div>
          )}
      </div>
    </div>
  );
}

function Tile({ unit, ctx, className, narrow }) {
  const isTarget = ctx.columns[unit.level] === 'target';
  const isSolved = Boolean(ctx.solved[unit.id]);
  const state = ctx.feedback?.tiles[unit.id];
  const dimmed = ctx.feedback && !state;
  const bg = state === 'correct' ? '#16a34a' : state === 'wrong' ? '#dc2626' : unit.color;
  const named = !isTarget || isSolved || state === 'correct';

  const content = (
    <>
      {named && (
        <span className={`break-words font-semibold leading-tight hyphens-auto ${narrow ? 'text-[11px]' : 'text-[15px]'}`} lang="de">{unit.name}</span>
      )}
      {state === 'wrong' && <X className="h-5 w-5 flex-shrink-0" strokeWidth={3} aria-label="falsch" />}
      {(state === 'correct' || (isTarget && isSolved)) && !narrow && <Check className="h-4 w-4 flex-shrink-0" strokeWidth={3} aria-label="gelöst" />}
    </>
  );
  const shared = {
    'data-tile': unit.id,
    className: `flex items-center border-b border-black/10 text-left transition-all duration-200 ${dimmed ? 'opacity-40' : ''} ${narrow ? 'justify-center px-1.5 text-center' : 'gap-2 px-4'} ${className}`,
    style: { backgroundColor: bg, color: contrastColor(bg) },
  };
  if (!isTarget || isSolved) return <div {...shared}>{content}</div>;
  return (
    <button type="button" onClick={() => ctx.onPick(unit.id)}
      aria-label={`Schicht bis vor ${unit.start_ma.toLocaleString('de-DE')} Millionen Jahren`} {...shared}>
      {content}
    </button>
  );
}
