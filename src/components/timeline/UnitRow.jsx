import React from 'react';
import { contrastColor, LEVEL_LABEL } from '@/lib/geoUtils';

// Eine Zeile der Zeitskala: Farbleiste (Äon | Ära) – Feld der Einheit – Altersangabe an der Unterkante.
// Kompakt wächst das Feld mit seinem Inhalt (children); im Maßstab (px je Ma) ist die Höhe genau die Dauer.
export const THIN_PX = 26; // flachere Felder: kleine Schrift, Tippfläche reicht etwas ins nächste Feld
export const THIN_TAP = "relative z-[1] after:absolute after:inset-x-0 after:top-0 after:h-9 after:content-['']";

const UnitRow = React.forwardRef(function UnitRow({ row, first, color, onClick, minHeight = 64, px = 0, dimmed, trailing, children }, ref) {
  const { unit, eon, era } = row;
  const bg = color || unit.color;
  const height = (unit.start_ma - unit.end_ma) * px;
  const thin = px > 0 && height < THIN_PX;
  const Name = onClick ? 'button' : 'span'; // nur antippbar, wenn das Feld auch etwas tut
  return (
    <div ref={ref} data-tile={unit.id} data-span={`${unit.start_ma} ${unit.end_ma}`} className="flex">
      <div className="w-1.5 flex-shrink-0" style={{ backgroundColor: eon.color }} />
      <div className="w-1.5 flex-shrink-0" style={{ backgroundColor: (era || eon).color }} />
      <div
        onClick={onClick}
        className={`flex min-w-0 flex-1 flex-col justify-center border-b border-black/10 px-4 ${px ? '' : 'py-3'} ${thin ? THIN_TAP : ''} transition-[background-color,opacity] duration-200 ${onClick ? 'cursor-pointer' : ''} ${dimmed ? 'opacity-40' : ''}`}
        style={{ ...(px ? { height } : { minHeight }), backgroundColor: bg, color: contrastColor(bg) }}
      >
        <div className={`flex items-center gap-2 ${px && !thin ? 'sticky bottom-3 top-3' : ''}`}>
          <Name type={onClick ? 'button' : undefined} className={`text-left font-semibold ${thin ? 'text-[11px] leading-none' : 'text-[15px] leading-tight'}`}>
            {unit.name}
            {unit.level !== 'period' && <span className="ml-1.5 text-xs font-normal opacity-80">{LEVEL_LABEL[unit.level]}</span>}
          </Name>
          {trailing && <span className="ml-auto">{trailing}</span>}
        </div>
        {children}
      </div>
      <AgeGutter startMa={unit.start_ma} first={first && !thin} />
    </div>
  );
});
export default UnitRow;

// Altersangabe am rechten Rand; die Zahl sitzt genau auf der Grenze zum nächsten Feld
export function AgeGutter({ startMa, first }) {
  return (
    <div className="relative w-14 flex-shrink-0">
      {first && <span className="absolute inset-x-0 top-1 text-center text-[11px] text-muted-foreground">heute</span>}
      <span className="absolute inset-x-0 bottom-0 z-[1] translate-y-1/2 text-center text-[11px] tabular-nums text-muted-foreground">
        {startMa.toLocaleString('de-DE')}
      </span>
    </div>
  );
}
