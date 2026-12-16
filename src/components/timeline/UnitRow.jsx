import React from 'react';
import { contrastColor, LEVEL_LABEL } from '@/lib/geoUtils';

// Eine Zeile der Zeitskala: Farbleiste (Äon | Ära) – Feld der Einheit – Altersangabe an der Unterkante.
// Das Feld wächst mit seinem Inhalt (children).
const UnitRow = React.forwardRef(function UnitRow({ row, first, color, onClick, minHeight = 64, dimmed, trailing, children }, ref) {
  const { unit, eon, era } = row;
  const bg = color || unit.color;
  const Name = onClick ? 'button' : 'span'; // nur antippbar, wenn das Feld auch etwas tut
  return (
    <div ref={ref} data-tile={unit.id} className="flex">
      <div className="w-1.5 flex-shrink-0" style={{ backgroundColor: eon.color }} />
      <div className="w-1.5 flex-shrink-0" style={{ backgroundColor: (era || eon).color }} />
      <div
        onClick={onClick}
        className={`flex min-w-0 flex-1 flex-col justify-center border-b border-black/10 px-4 py-3 transition-all duration-200 ${onClick ? 'cursor-pointer' : ''} ${dimmed ? 'opacity-40' : ''}`}
        style={{ minHeight, backgroundColor: bg, color: contrastColor(bg) }}
      >
        <div className="flex items-center gap-2">
          <Name type={onClick ? 'button' : undefined} className="text-left text-[15px] font-semibold leading-tight">
            {unit.name}
            {unit.level !== 'period' && <span className="ml-1.5 text-xs font-normal opacity-80">{LEVEL_LABEL[unit.level]}</span>}
          </Name>
          {trailing && <span className="ml-auto">{trailing}</span>}
        </div>
        {children}
      </div>
      <AgeGutter startMa={unit.start_ma} first={first} />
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
