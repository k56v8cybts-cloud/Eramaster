import React, { useMemo } from 'react';
import { contrastColor, LEAF_ROWS, LEVEL_LABEL } from '@/lib/geoUtils';
import { POINTS } from '@/lib/progress';
import { X } from 'lucide-react';
import UnitRow from '@/components/timeline/UnitRow';
import { ScaleRuler } from '@/components/timeline/ScaleParts';

const STATE_COLOR = { correct: '#16a34a', wrong: '#dc2626' }; // 'coarse' behält seine Farbe
const COLUMN = 'w-9 flex-shrink-0'; // Spalten für Äon und Ära

// Aufeinanderfolgende Zeilen mit demselben Äon bzw. derselben Ära zusammenfassen
function groupBy(rows, level) {
  const groups = [];
  rows.forEach((row) => {
    const last = groups[groups.length - 1];
    if (last && last.unit?.id === row[level]?.id) last.rows.push(row);
    else groups.push({ unit: row[level], rows: [row] });
  });
  return groups;
}

// Spielfeld mit beschrifteten Einheiten: links die groben Ebenen (coarse: 'eon', 'era'), rechts die feinste
// Einheit. Ein Tipp ist die Antwort, nach einem Fehler öffnet er die Infotafel. Gelöstes sammelt
// sich im Feld, das Feld wächst mit; im Maßstab (px je Ma) steht dort nur die Anzahl.
export default function UnitsBoard({ tasks, coarse, solved, feedback, onPick, onInfo, px = 0 }) {
  // lückenloser Ausschnitt der Zeitskala mit allen Lösungen, auf ganze Ären erweitert
  const rows = useMemo(() => {
    const used = new Set(tasks.flatMap((t) => t.answers));
    const eras = new Set(LEAF_ROWS.filter((r) => used.has(r.unit.id)).map((r) => (r.era || r.eon).id));
    const hits = LEAF_ROWS.map((r) => eras.has((r.era || r.eon).id));
    return LEAF_ROWS.slice(hits.indexOf(true), hits.lastIndexOf(true) + 1);
  }, [tasks]);

  const boundaries = useMemo(() => rows.map((r) => r.unit.start_ma), [rows]);
  const tap = (id) => (feedback ? onInfo : onPick)(id);
  const isDimmed = (id) => feedback && !feedback.tiles[id];

  const side = (unit) => <SideTile unit={unit} state={feedback?.tiles[unit.id]} dimmed={isDimmed(unit.id)} onClick={() => tap(unit.id)} />;
  const leaf = (row) => {
    const { id } = row.unit;
    return (
      <UnitRow key={id} plain row={row} first={row === rows[0]} minHeight={56} px={px} dimmed={isDimmed(id)}
        color={STATE_COLOR[feedback?.tiles[id]]} onClick={() => tap(id)}
        trailing={feedback?.tiles[id] === 'wrong' ? <X className="h-4 w-4" strokeWidth={3} aria-label="falsch" />
          : px > 0 && solved[id] && <span className="whitespace-nowrap text-xs font-semibold leading-none">{solved[id].length} gelöst</span>}>
        {!px && solved[id] && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {solved[id].map((t) => (
              <span key={t.id} className="rounded-full bg-card px-2.5 py-1 text-xs font-medium leading-tight text-foreground">{t.title}</span>
            ))}
          </div>
        )}
      </UnitRow>
    );
  };

  return (
    <div className="pb-4">
      <div className="relative">
        {groupBy(rows, 'eon').map(({ unit: eon, rows: inEon }) => (eon.id === inEon[0].unit.id ? leaf(inEon[0]) : ( // Hadaikum: keine Ären
          <div key={eon.id} className="flex">
            {coarse.includes('eon') && side(eon)}
            <div className="min-w-0 flex-1">
              {groupBy(inEon, 'era').map(({ unit: era, rows: inEra }) => (era.id === inEra[0].unit.id ? leaf(inEra[0]) : ( // Archaikum: keine Perioden
                <div key={era.id} className="flex">
                  {side(era)}
                  <div className="min-w-0 flex-1">{inEra.map(leaf)}</div>
                </div>
              )))}
            </div>
          </div>
        )))}
        {px > 0 && <ScaleRuler px={px} total={boundaries[boundaries.length - 1]} boundaries={boundaries} />}
      </div>
    </div>
  );
}

// Schmales Feld mit senkrechtem Namen, der beim Scrollen im Blick bleibt
function SideTile({ unit, state, dimmed, onClick }) {
  const bg = STATE_COLOR[state] || unit.color;
  return (
    <button type="button" data-tile={unit.id} onClick={onClick} aria-label={unit.name}
      className={`${COLUMN} flex items-center justify-center border-b border-r border-black/10 transition-[background-color,opacity] duration-200 ${dimmed ? 'opacity-40' : ''}`}
      style={{ backgroundColor: bg, color: contrastColor(bg) }}>
      <span className="sticky bottom-3 top-3 flex items-center gap-1 whitespace-nowrap text-[13px] font-semibold leading-none" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
        {unit.name}
        {state === 'wrong' && <X className="h-4 w-4" strokeWidth={3} />}
      </span>
    </button>
  );
}

// Kopfzeile über dem Spielfeld: was welche Ebene bringt
export function UnitsHeader({ coarse, retry }) {
  const cell = (label, points, className) => (
    <span className={`text-[11px] leading-tight text-muted-foreground ${className}`}>{label} <span className="block font-semibold tabular-nums text-foreground">+{points}</span></span>
  );
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-shrink-0 pb-1.5">
      {coarse.map((level) => <React.Fragment key={level}>{cell(LEVEL_LABEL[level], retry ? 0 : POINTS[level], `${COLUMN} text-center`)}</React.Fragment>)}
      {cell('Periode', retry ? POINTS.retry : POINTS.right, 'pl-4')}
    </div>
  );
}
