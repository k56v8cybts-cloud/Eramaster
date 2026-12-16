import React, { useMemo } from 'react';
import { LEAF_ROWS } from '@/lib/geoUtils';
import UnitRow from '@/components/timeline/UnitRow';

const STATE_COLOR = { correct: '#16a34a', wrong: '#dc2626' };

// Spielfeld mit beschrifteten Einheiten. Gelöstes sammelt sich im Feld, das Feld wächst mit.
export default function UnitsBoard({ tasks, solved, feedback, onPick }) {
  // lückenloser Ausschnitt der Zeitskala, der alle Lösungen enthält
  const rows = useMemo(() => {
    const used = new Set(tasks.flatMap((t) => t.answers));
    const hits = LEAF_ROWS.map((r) => used.has(r.unit.id));
    return LEAF_ROWS.slice(hits.indexOf(true), hits.lastIndexOf(true) + 1);
  }, [tasks]);

  return (
    <div className="pb-4">
      {rows.map((row, i) => (
        <UnitRow key={row.unit.id} row={row} first={i === 0} minHeight={56} dimmed={feedback && !feedback.tiles[row.unit.id]}
          color={STATE_COLOR[feedback?.tiles[row.unit.id]]} onClick={() => onPick(row.unit.id)}>
          {solved[row.unit.id] && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {solved[row.unit.id].map((t) => (
                <span key={t.id} className="rounded-full bg-card px-2.5 py-1 text-xs font-medium leading-tight text-foreground">{t.title}</span>
              ))}
            </div>
          )}
        </UnitRow>
      ))}
    </div>
  );
}
