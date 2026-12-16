import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { LEAF_ROWS } from '@/lib/geoUtils';
import UnitRow from './UnitRow';
import ExtinctionBand from './ExtinctionBand';
import ContextBar from './ContextBar';

// Kompakte Ansicht: eine Zeile je Periode, die mit ihren Inhalten wächst.
export default function CompactTimeline({ items, read, onOpen, trailing }) {
  const scrollRef = useRef(null);
  const rowRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const { byUnit, byBoundary } = useMemo(() => {
    const unitMap = {};
    const boundaryMap = {};
    items.forEach((item) => {
      if (item.topic === 'units') return;
      if (item.unitId) (unitMap[item.unitId] ||= []).push(item);
      else boundaryMap[item.ma] = item;
    });
    return { byUnit: unitMap, byBoundary: boundaryMap };
  }, [items]);

  // Bezugslinie im oberen Drittel; an Anfang und Ende wandert sie bis zur Kante,
  // damit auch die erste und die letzte Zeile aktiv werden können.
  const updateActive = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const offset = Math.max(Math.min(el.clientHeight * 0.3, el.scrollTop), el.clientHeight - (max - el.scrollTop));
    const line = el.scrollTop + (max > 0 ? offset : 0);
    const i = rowRefs.current.findIndex((r) => r && line < r.offsetTop + r.offsetHeight);
    setActiveIndex(i === -1 ? LEAF_ROWS.length - 1 : i);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { ticking = false; updateActive(); });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [updateActive]);

  useEffect(updateActive, [items, updateActive]); // ein Filter ändert die Höhen

  const active = LEAF_ROWS[activeIndex];
  return (
    <>
      <div className="mx-auto w-full max-w-2xl">
        <ContextBar units={[active.eon, active.era]} onSelect={(u) => onOpen(`unit:${u.id}`)} trailing={trailing} />
      </div>
      <div ref={scrollRef} className="hide-scrollbar relative mx-auto w-full max-w-2xl flex-1 overflow-y-auto pb-20">
        {LEAF_ROWS.map((row, i) => {
          const { unit } = row;
          const boundary = byBoundary[unit.start_ma];
          return (
            <React.Fragment key={unit.id}>
              <UnitRow ref={(el) => { rowRefs.current[i] = el; }} row={row} first={i === 0}
                onClick={() => onOpen(`unit:${unit.id}`)}
                trailing={read.has(`unit:${unit.id}`) && <Check className="h-4 w-4 opacity-70" aria-label="gelesen" />}>
                {byUnit[unit.id] && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {byUnit[unit.id].map((item) => (
                      <Chip key={item.id} item={item} read={read.has(item.id)} onOpen={onOpen} />
                    ))}
                  </div>
                )}
              </UnitRow>
              {boundary && (
                <div className="pr-14">
                  <ExtinctionBand title={boundary.title} onClick={() => onOpen(boundary.id)} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );
}

function Chip({ item, read, onOpen }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onOpen(item.id); }}
      className={`flex min-h-8 max-w-full items-center gap-2 rounded-full bg-card pr-3 text-left text-[13px] font-medium leading-tight text-foreground ${item.image ? 'pl-1' : 'pl-3'}`}
    >
      {item.image
        ? <img src={item.image} alt="" loading="lazy" className="h-6 w-6 flex-shrink-0 rounded-full bg-muted object-cover" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
        : <span className="h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: item.color }} />}
      <span className="py-1">{item.title}</span>
      {read && <Check className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" aria-label="gelesen" />}
    </button>
  );
}
