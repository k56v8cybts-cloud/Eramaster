import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import { buildTimeline, contrastColor } from '@/lib/geoUtils';
import { AgeGutter, THIN_PX, THIN_TAP } from '@/components/timeline/UnitRow';
import { ScaleRuler } from '@/components/timeline/ScaleParts';

// Spielfeld aus Gesteinsschichten. columns legt je Ebene fest, ob sie beschriftet ist ('label')
// oder erraten wird ('target'); nicht genannte Ebenen fehlen. Kompakt (px = 0) sind alle Felder
// gleich hoch und füllen den Bildschirm, im Maßstab folgt die Höhe der Dauer (px je Ma).
// Schichten mit Namen öffnen beim Antippen ihre Infotafel (onInfo), namenlose sind die Antwort (onPick).
// Mit explore = { onOpen } dient es zum Lernen: alles beschriftet, Antippen öffnet die Lernkarte.

const LEVELS = ['eon', 'era', 'period'];
const CHILDREN = { eon: 'eras', era: 'periods' };
const LABEL_WIDTH = { eon: 'w-20', era: 'w-[106px]' };
// Namen in den hohen Spalten links wandern beim Scrollen mit, damit sie immer sichtbar sind
const STICKY = 'sticky bottom-3 top-3 flex max-w-full flex-col items-center gap-1';

export default function StrataBoard({ columns, solved = {}, feedback, onPick, onInfo, explore, px = 0 }) {
  const levels = LEVELS.filter((l) => columns[l]);
  const roots = useMemo(buildTimeline, []);

  const boundaries = useMemo(() => {
    const shown = LEVELS.filter((l) => columns[l]);
    return roots.flatMap((u) => leaves(u, shown)).map((u) => u.start_ma);
  }, [roots, columns]);

  const ctx = { columns, solved, feedback, onPick, onInfo, explore, px };
  return (
    <div className="flex min-h-full flex-col pb-4">
      <div className="relative flex flex-1 flex-col">
        {roots.map((u) => <Group key={u.id} unit={u} levels={levels} ctx={ctx} />)}
        {px > 0 && <ScaleRuler px={px} total={boundaries[boundaries.length - 1]} boundaries={boundaries} />}
      </div>
    </div>
  );
}

// Feinste gezeigte Einheiten unterhalb von unit, jüngste zuerst
function leaves(unit, levels) {
  const children = levels.length > 1 ? unit[CHILDREN[unit.level]] || [] : [];
  return children.length > 0 ? children.flatMap((c) => leaves(c, levels.slice(1))) : [unit];
}

function Group({ unit, levels, ctx }) {
  const rest = levels.slice(1);
  const children = unit[CHILDREN[unit.level]] || [];
  const grow = { flexGrow: ctx.px ? 0 : leaves(unit, levels).length };
  const height = (unit.start_ma - unit.end_ma) * ctx.px;
  const row = { // eine Zeile mit Altersangabe
    'data-span': `${unit.start_ma} ${unit.end_ma}`,
    className: `flex ${ctx.px ? '' : 'min-h-[52px]'}`,
    style: ctx.px ? { height } : { flex: '1 0 auto' },
  };

  if (rest.length === 0) {
    const thin = ctx.px > 0 && height < THIN_PX;
    return (
      <div {...row}>
        <Tile unit={unit} ctx={ctx} className={`flex-1 ${thin ? THIN_TAP : ''}`} thin={thin} />
        <AgeGutter startMa={unit.start_ma} first={unit.end_ma === 0 && !thin} />
      </div>
    );
  }
  return (
    <div className="flex" style={grow}>
      <Tile unit={unit} ctx={ctx} className={`${LABEL_WIDTH[unit.level]} flex-shrink-0 border-r`} narrow />
      <div className="flex min-w-0 flex-1 flex-col">
        {children.length > 0
          ? children.map((c) => <Group key={c.id} unit={c} levels={rest} ctx={ctx} />)
          : ( // keine Untergliederung: Fläche läuft ohne eigenes Feld weiter
            <div {...row}>
              <div className={`flex-1 cursor-pointer border-b border-black/10 transition-[background-color,opacity] duration-200 ${isDimmed(unit, ctx) ? 'opacity-40' : ''}`}
                style={{ backgroundColor: tileColor(unit, ctx) }} onClick={() => tapTile(unit, ctx)} />
              <AgeGutter startMa={unit.start_ma} />
            </div>
          )}
      </div>
    </div>
  );
}

const tileState = (unit, ctx) => ctx.feedback?.tiles[unit.id];
const isDimmed = (unit, ctx) => Boolean(ctx.feedback) && !tileState(unit, ctx);
const tileColor = (unit, ctx) => ({ correct: '#16a34a', wrong: '#dc2626' }[tileState(unit, ctx)] || unit.color);
// Nach einer Antwort zeigen auch die richtige und die falsch getippte Schicht ihren Namen
const isNamed = (unit, ctx) => ctx.columns[unit.level] === 'label' || Boolean(ctx.solved[unit.id] || tileState(unit, ctx));

// Inhalt eines Felds; in hohen Feldern bleibt er beim Scrollen im Blick
function inTile(content, narrow, tall) {
  if (narrow) return <span className={STICKY}>{content}</span>;
  return tall ? <span className="sticky bottom-3 top-3 flex min-w-0 flex-1 items-center gap-1.5">{content}</span> : content;
}

function tapTile(unit, ctx) {
  if (ctx.explore) ctx.explore.onOpen(unit);
  else if (isNamed(unit, ctx)) ctx.onInfo(unit.id);
  else if (!ctx.feedback) ctx.onPick(unit.id);
}

function Tile({ unit, ctx, className, narrow, thin }) {
  if (ctx.explore) return <ExploreTile unit={unit} explore={ctx.explore} className={className} narrow={narrow} thin={thin} px={ctx.px} />;
  const state = tileState(unit, ctx);
  const bg = tileColor(unit, ctx);
  const named = isNamed(unit, ctx);

  const content = (
    <>
      {named && (
        <span className={`max-w-full break-words font-semibold leading-tight hyphens-auto ${narrow || thin ? 'text-[11px]' : 'text-[15px]'}`} lang="de">{unit.name}</span>
      )}
      {state === 'wrong' && <X className={`flex-shrink-0 ${thin ? 'h-3 w-3' : 'h-5 w-5'}`} strokeWidth={3} aria-label="falsch" />}
    </>
  );
  const shared = {
    'data-tile': unit.id,
    className: `flex items-center border-b border-black/10 text-left transition-[background-color,opacity] duration-200 ${isDimmed(unit, ctx) ? 'opacity-40' : ''} ${narrow ? 'justify-center px-1.5 text-center' : 'gap-1.5 px-3'} ${className}`,
    style: { backgroundColor: bg, color: contrastColor(bg) },
  };
  return (
    <button type="button" onClick={() => tapTile(unit, ctx)}
      aria-label={named ? undefined : `Schicht bis vor ${unit.start_ma.toLocaleString('de-DE')} Millionen Jahren`} {...shared}>
      {inTile(content, narrow, ctx.px && !thin)}
    </button>
  );
}

function ExploreTile({ unit, explore, className, narrow, thin, px }) {
  const content = <span className="max-w-full hyphens-auto break-words" lang="de">{unit.name}</span>;
  return (
    <button type="button" data-tile={unit.id} onClick={() => explore.onOpen(unit)}
      className={`flex items-center border-b border-black/10 font-semibold leading-tight ${narrow ? 'justify-center px-1.5 text-center text-[11px]' : `gap-1.5 px-3 text-left ${thin ? 'text-[11px]' : 'text-[15px]'}`} ${className}`}
      style={{ backgroundColor: unit.color, color: contrastColor(unit.color) }}>
      {inTile(content, narrow, px && !thin)}
    </button>
  );
}
