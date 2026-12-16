import React from 'react';
import { LEAF_ROWS } from '@/lib/geoUtils';
import { BIG_FIVE_ITEMS } from '@/lib/bigFiveData';
import UnitRow from '@/components/timeline/UnitRow';
import ExtinctionBand from '@/components/timeline/ExtinctionBand';

const ROWS = LEAF_ROWS.filter((r) => r.eon.id === 'phanerozoic');
const BOUNDARY_EVENTS = Object.fromEntries(BIG_FIVE_ITEMS.filter((e) => e.type === 'boundary').map((e) => [e.ma, e.id]));
const EVENT_IDS = new Set(BIG_FIVE_ITEMS.map((e) => e.id));

// Spielfeld für die Massenaussterben: fünf markierte Stellen auf dem Zeitstrahl.
export default function ExtinctionsBoard({ solved, feedback, onPick }) {
  const band = (id, className) => (
    <ExtinctionBand tileId={id} className={className}
      title={solved[id]?.[0].title || null}
      state={feedback?.tiles[id] || (solved[id] ? 'correct' : 'default')}
      onClick={solved[id] ? undefined : () => onPick(id)} />
  );
  return (
    <div className="pb-4">
      {ROWS.map((row, i) => {
        const boundaryId = BOUNDARY_EVENTS[row.unit.start_ma];
        return (
          <React.Fragment key={row.unit.id}>
            <UnitRow row={row} first={i === 0} minHeight={48}>
              {EVENT_IDS.has(row.unit.id) && band(row.unit.id, 'mt-2 rounded-lg')}
            </UnitRow>
            {boundaryId && <div className="pr-14">{band(boundaryId)}</div>}
          </React.Fragment>
        );
      })}
    </div>
  );
}
