import React, { useEffect, useMemo, useState } from 'react';
import { getByLevel } from '@/lib/geoUtils';

const EONS = getByLevel('eon');
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Lineal im rechten Rand (Breite der Altersangaben): Striche alle 10 und 100 Ma. Runde Zahlen
// stehen nur dort, wo keine Grenze (boundaries) ihr eigenes Alter zeigt.
export function ScaleRuler({ px, total, boundaries }) {
  const labels = useMemo(() => {
    const out = [];
    for (let ma = 100; ma < total; ma += 100) {
      if (!boundaries.some((b) => Math.abs(b - ma) * px < 18)) out.push(ma);
    }
    return out;
  }, [px, total, boundaries]);
  const ticks = (step) => `repeating-linear-gradient(to bottom, transparent 0 ${step * px - 1}px, currentColor ${step * px - 1}px ${step * px}px)`;
  return (
    <div className="pointer-events-none absolute right-0 top-0 w-14 text-muted-foreground" style={{ height: total * px }} aria-hidden="true">
      <div className="absolute inset-y-0 left-0 w-1 opacity-60" style={{ backgroundImage: ticks(10) }} />
      <div className="absolute inset-y-0 left-0 w-2.5" style={{ backgroundImage: ticks(100) }} />
      {labels.map((ma) => (
        <span key={ma} className="absolute inset-x-0 -translate-y-1/2 text-center text-[11px] tabular-nums opacity-70" style={{ top: ma * px }}>
          {ma.toLocaleString('de-DE')}
        </span>
      ))}
    </div>
  );
}

// Mini-Übersicht der ganzen Erdgeschichte: antippen oder ziehen springt an die Stelle.
export function MiniMap({ ma, total, height, onJump, className = '' }) {
  const jump = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onJump(clamp((e.clientY - rect.top) / rect.height, 0, 1) * total);
  };
  return (
    <div className={`absolute top-3 z-10 w-6 cursor-pointer touch-none ${className}`} style={{ height }} aria-hidden="true"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); jump(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) jump(e); }}>
      <div className="relative mx-auto h-full w-2 overflow-hidden rounded-full ring-1 ring-white/80">
        {EONS.filter((e) => e.end_ma < total).map((e) => (
          <div key={e.id} className="absolute inset-x-0"
            style={{ top: `${(e.end_ma / total) * 100}%`, height: `${((e.start_ma - e.end_ma) / total) * 100}%`, backgroundColor: e.color }} />
        ))}
        <div className="absolute inset-x-0 h-1 -translate-y-1/2 bg-white ring-1 ring-black/70" style={{ top: `${clamp(ma / total, 0, 1) * 100}%` }} />
      </div>
    </div>
  );
}

// Mini-Übersicht für ein Spielfeld in scrollRef, das bei „heute" beginnt. Nur im Maßstab und
// nur, wenn der Weg weit genug ist, dass sich Springen lohnt.
const MIN_TOTAL = 1000;
export function BoardMiniMap({ scrollRef, px }) {
  const [view, setView] = useState(null); // { ma, total, height }
  useEffect(() => {
    if (!px) { setView(null); return undefined; }
    const el = scrollRef.current;
    const update = () => {
      const spans = el.querySelectorAll('[data-span]');
      const total = Number(spans[spans.length - 1].dataset.span.split(' ')[0]);
      setView({ ma: (el.scrollTop + el.clientHeight / 2) / px, total, height: Math.min(el.clientHeight * 0.5, 420) });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    return () => el.removeEventListener('scroll', update);
  }, [scrollRef, px]);

  if (!view || view.total < MIN_TOTAL) return null;
  return (
    <MiniMap {...view} className="-right-1.5"
      onJump={(ma) => { const el = scrollRef.current; el.scrollTop = ma * px - el.clientHeight / 2; }} />
  );
}
