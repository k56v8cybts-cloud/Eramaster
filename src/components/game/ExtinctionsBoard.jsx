import React from 'react';
import { LEAF_ROWS } from '@/lib/geoUtils';
import { BIG_FIVE_ITEMS } from '@/lib/bigFiveData';
import UnitRow from '@/components/timeline/UnitRow';
import ExtinctionBand from '@/components/timeline/ExtinctionBand';
import { ScaleRuler } from '@/components/timeline/ScaleParts';

const ROWS = LEAF_ROWS.filter((r) => r.eon.id === 'phanerozoic');
const BOUNDARY_EVENTS = Object.fromEntries(BIG_FIVE_ITEMS.filter((e) => e.type === 'boundary').map((e) => [e.ma, e.id]));
const EVENT_NAME = Object.fromEntries(BIG_FIVE_ITEMS.map((e) => [e.id, e.fullName]));

const BOUNDARIES = ROWS.map((r) => r.unit.start_ma);

// Spielfeld für die Massenaussterben: fünf markierte Stellen auf dem Zeitstrahl.
// Stellen mit Namen öffnen beim Antippen ihre Infotafel.
export default function ExtinctionsBoard({ solved, feedback, onPick, onInfo, px = 0 }) {
  const band = (id, className) => (
    <ExtinctionBand tileId={id} className={className}
      title={solved[id] || feedback?.tiles[id] ? EVENT_NAME[id] : null}
      state={feedback?.tiles[id] || (solved[id] ? 'correct' : 'default')}
      onClick={() => { if (solved[id] || feedback?.tiles[id]) onInfo(id); else if (!feedback) onPick(id); }} />
  );
  if (px) { // im Maßstab liegt jedes Band genau auf seinem Alter
    return (
      <div className="pb-4">
        <div className="relative">
          {ROWS.map((row, i) => <UnitRow key={row.unit.id} row={row} first={i === 0} px={px} />)}
          <ScaleRuler px={px} total={BOUNDARIES[BOUNDARIES.length - 1]} boundaries={BOUNDARIES} />
          {BIG_FIVE_ITEMS.map((e) => (
            <div key={e.id} className="absolute left-0 right-14 z-[2] -translate-y-1/2" style={{ top: e.ma * px }}>{band(e.id)}</div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="pb-4">
      {ROWS.map((row, i) => {
        const boundaryId = BOUNDARY_EVENTS[row.unit.start_ma];
        return (
          <React.Fragment key={row.unit.id}>
            <UnitRow row={row} first={i === 0} minHeight={48}>
              {EVENT_NAME[row.unit.id] && band(row.unit.id, 'mt-2 rounded-lg')}
            </UnitRow>
            {boundaryId && <div className="pr-14">{band(boundaryId)}</div>}
          </React.Fragment>
        );
      })}
    </div>
  );
}
