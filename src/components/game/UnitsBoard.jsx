import React, { useMemo } from 'react';
import { LEAF_ROWS } from '@/lib/geoUtils';
import { X } from 'lucide-react';
import UnitRow from '@/components/timeline/UnitRow';
import { ScaleRuler } from '@/components/timeline/ScaleParts';

const STATE_COLOR = { correct: '#16a34a', wrong: '#dc2626' };

// Spielfeld mit beschrifteten Einheiten. Ein Tipp ist die Antwort, nach einem Fehler öffnet er
// die Infotafel. Gelöstes sammelt sich im Feld, das Feld wächst mit; im Maßstab (px je Ma) steht
// dort nur die Anzahl.
export default function UnitsBoard({ tasks, solved, feedback, onPick, onInfo, px = 0 }) {
  // lückenloser Ausschnitt der Zeitskala, der alle Lösungen enthält
  const rows = useMemo(() => {
    const used = new Set(tasks.flatMap((t) => t.answers));
    const hits = LEAF_ROWS.map((r) => used.has(r.unit.id));
    return LEAF_ROWS.slice(hits.indexOf(true), hits.lastIndexOf(true) + 1);
  }, [tasks]);

  const boundaries = useMemo(() => rows.map((r) => r.unit.start_ma), [rows]);

  return (
    <div className="pb-4">
      <div className="relative">
        {rows.map((row, i) => (
          <UnitRow key={row.unit.id} row={row} first={i === 0} minHeight={56} px={px} dimmed={feedback && !feedback.tiles[row.unit.id]}
            color={STATE_COLOR[feedback?.tiles[row.unit.id]]} onClick={() => (feedback ? onInfo : onPick)(row.unit.id)}
            trailing={feedback?.tiles[row.unit.id] === 'wrong' ? <X className="h-4 w-4" strokeWidth={3} aria-label="falsch" />
              : px > 0 && solved[row.unit.id] && <span className="whitespace-nowrap text-xs font-semibold leading-none">{solved[row.unit.id].length} gelöst</span>}>
            {!px && solved[row.unit.id] && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {solved[row.unit.id].map((t) => (
                  <span key={t.id} className="rounded-full bg-card px-2.5 py-1 text-xs font-medium leading-tight text-foreground">{t.title}</span>
                ))}
              </div>
            )}
          </UnitRow>
        ))}
        {px > 0 && <ScaleRuler px={px} total={boundaries[boundaries.length - 1]} boundaries={boundaries} />}
      </div>
    </div>
  );
}
