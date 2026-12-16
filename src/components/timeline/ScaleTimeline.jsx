import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Check } from 'lucide-react';
import { contrastColor, getByLevel, getChildren } from '@/lib/geoUtils';
import { shortAge } from '@/lib/format';
import ContextBar from './ContextBar';

// Echter linearer Maßstab: 5 CSS-px pro Million Jahre.
const PX_PER_MA = 5;
const THIN_TILE_PX = 26; // darunter: Mini-Beschriftung
const CHIP_H = 24;       // Höhe einer Entdecken-Marke
const CHIP_GAP = 3;

const EONS = getByLevel('eon');
const ERAS = getByLevel('era');
const PERIODS = getByLevel('period');
const TOTAL_MA = Math.max(...EONS.map((e) => e.start_ma)); // 4600
const hasChildren = (u) => getChildren(u.id).length > 0;

// Spalten über die volle Breite. Einheiten ohne Untergliederung laufen bis zum rechten Rand durch.
const COLS = { eon: { left: 0, width: 22 }, era: { left: 22, width: 26 }, period: { left: 48, width: 52 } };
const tileBox = (u) => {
  const col = COLS[u.level];
  return { left: `${col.left}%`, width: `${hasChildren(u) || u.level === 'period' ? col.width : 100 - col.left}%` };
};

function unitAt(units, ma) {
  return units.find((u) => ma <= u.start_ma && ma >= u.end_ma) || null;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- Statische Ebene: Kacheln + Lineal (rendert einmal) ----------

function Tile({ item, onSelect }) {
  const top = item.end_ma * PX_PER_MA;
  const height = (item.start_ma - item.end_ma) * PX_PER_MA;
  const thin = height < THIN_TILE_PX;
  const textColor = contrastColor(item.color);
  const box = tileBox(item);

  return (
    <div
      className="absolute border-b border-r border-black/10 cursor-pointer"
      style={{ top, height, left: box.left, width: box.width, backgroundColor: item.color }}
      onClick={() => onSelect(item)}
    >
      {/* Beschriftung bleibt beim Scrollen oben kleben, solange man in der Einheit ist */}
      <span
        className={`sticky block text-center font-semibold px-1 break-words ${thin ? 'text-[9px] leading-[12px] top-0' : 'text-[11px] leading-tight top-1.5 pt-1.5'}`}
        style={{ color: textColor, textShadow: '0 1px 2px rgba(0,0,0,0.15)' }}
        lang="de"
      >
        {item.name}
      </span>
    </div>
  );
}

const TilesLayer = React.memo(function TilesLayer({ onSelect, ticks }) {
  return (
    <div className="absolute inset-0">
      {EONS.map((e) => <Tile key={e.id} item={e} onSelect={onSelect} />)}
      {ERAS.map((e) => <Tile key={e.id} item={e} onSelect={onSelect} />)}
      {PERIODS.map((p) => <Tile key={p.id} item={p} onSelect={onSelect} />)}

      {/* Lineal: liegt am rechten Rand über den Kacheln */}
      <div className="absolute top-0 bottom-0 right-0 w-16 pointer-events-none">
        {ticks.map((t) => (
          <div key={t.ma} className="absolute right-0 flex items-center" style={{ top: t.ma * PX_PER_MA }}>
            {t.major && (
              <span className="absolute right-[22px] -translate-y-1/2 rounded bg-black/55 px-1 py-px text-[10px] font-semibold text-white tabular-nums whitespace-nowrap">
                {t.ma === 0 ? 'heute' : shortAge(t.ma)}
              </span>
            )}
            <span
              className="block -translate-y-1/2"
              style={{
                height: t.major ? 2 : 1,
                width: t.major ? 18 : t.medium ? 11 : 6,
                backgroundColor: 'rgba(255,255,255,0.9)',
                boxShadow: '0 0 0 0.5px rgba(0,0,0,0.45)',
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
});

// ---------- Entdecken-Ebene: Marken, die an ihrer Stelle aufploppen ----------

const DiscoverLayer = React.memo(function DiscoverLayer({ chips, activeId, revealedCount, discovered, onJump }) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {chips.map((chip, i) => {
        const revealed = i < revealedCount;
        const isActive = chip.item.id === activeId;
        const done = discovered.has(chip.item.id);
        return (
          <button
            key={chip.item.id}
            onClick={() => onJump(chip)}
            className="absolute flex items-center gap-1.5 rounded-full border bg-card pl-1.5 pr-2 text-left shadow-sm pointer-events-auto"
            style={{
              top: chip.y,
              left: '5%',
              maxWidth: '42%',
              height: CHIP_H,
              borderColor: chip.item.color,
              borderWidth: isActive ? 2 : 1,
              transform: revealed ? `scale(${isActive ? 1.06 : 1})` : 'scale(0.4)',
              opacity: revealed ? 1 : 0,
              transformOrigin: 'left center',
              transition: 'transform 0.35s cubic-bezier(.34,1.56,.64,1), opacity 0.2s',
              zIndex: isActive ? 2 : 1,
            }}
          >
            <span
              className="flex-shrink-0 w-3.5 h-3.5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: chip.item.color }}
            >
              {done && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
            </span>
            <span className="truncate text-[11px] font-semibold text-foreground">{chip.item.title}</span>
          </button>
        );
      })}
    </div>
  );
});

function DiscoverCard({ item, onOpen }) {
  return (
    <motion.button
      onClick={() => onOpen(item.id)}
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', damping: 22, stiffness: 340 }}
      className="flex w-full items-center gap-3 overflow-hidden rounded-2xl bg-card p-3 text-left shadow-xl"
    >
      {item.image
        ? <img src={item.image} alt="" className="h-16 w-16 flex-shrink-0 rounded-xl bg-muted object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        : <span className="w-1.5 flex-shrink-0 self-stretch rounded-full" style={{ backgroundColor: item.color }} />}
      <span className="min-w-0">
        <span className="block text-xs text-muted-foreground">{item.badge}, {item.when}</span>
        <span className="block font-display text-base font-semibold leading-tight text-foreground">{item.title}</span>
        <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted-foreground">{item.text}</span>
      </span>
    </motion.button>
  );
}

// Marken untereinander anordnen, ohne dass sie sich überlappen (dichte Stellen rücken leicht nach unten).
function layoutChips(items) {
  let prevBottom = -Infinity;
  return items.map((item) => {
    const y = Math.max(item.ma * PX_PER_MA - CHIP_H / 2, prevBottom + CHIP_GAP);
    prevBottom = y + CHIP_H;
    return { item, y };
  });
}

// ---------- Ansicht ----------

// Maßstabsgetreue Ansicht: 1 Mio. Jahre = 5 px. Inhalte tauchen an ihrer Stelle auf.
export default function ScaleTimeline({ items, discovered, onDiscover, onOpen, trailing }) {
  const scrollRef = useRef(null);
  const [ma, setMa] = useState(0);
  const [vh, setVh] = useState(0);
  const [revealed, setRevealed] = useState({ chips: null, count: 0 });

  const onSelect = useCallback((unit) => onOpen(`unit:${unit.id}`), [onOpen]);

  // Lineal-Striche: alle 10 Ma, 50 mittel, 100 groß + beschriftet
  const ticks = useMemo(() => {
    const arr = [];
    for (let m = 0; m <= TOTAL_MA; m += 10) arr.push({ ma: m, medium: m % 50 === 0, major: m % 100 === 0 });
    return arr;
  }, []);

  const chips = useMemo(() => layoutChips(items), [items]);

  // Scroll → aktuelles Alter, per rAF gedrosselt
  useEffect(() => {
    const el = scrollRef.current;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setMa(clamp(el.scrollTop / PX_PER_MA, 0, TOTAL_MA));
        ticking = false;
      });
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => setVh(el.clientHeight));
    ro.observe(el);
    return () => { el.removeEventListener('scroll', onScroll); ro.disconnect(); };
  }, []);

  // Welche Marke liegt gerade auf der Leselinie?
  const lineY = ma * PX_PER_MA;
  const activeChip = useMemo(() => {
    let best = null;
    let bestDist = CHIP_H / 2 + CHIP_GAP + 6;
    for (const chip of chips) {
      const d = Math.abs(chip.y + CHIP_H / 2 - lineY);
      if (d < bestDist) { best = chip; bestDist = d; }
      if (chip.y > lineY + CHIP_H * 2) break;
    }
    return best;
  }, [chips, lineY]);
  const activeId = activeChip?.item.id || null;
  useEffect(() => { if (activeId) onDiscover(activeId); }, [activeId, onDiscover]);

  // Marken ploppen auf, sobald sie in den unteren Bildschirmbereich kommen (und bleiben dann sichtbar)
  useEffect(() => {
    const limit = lineY + vh * 0.3;
    let n = 0;
    while (n < chips.length && chips[n].y <= limit) n++;
    setRevealed((prev) => {
      if (prev.chips !== chips) return { chips, count: n }; // andere Themenauswahl → neu zählen
      return n > prev.count ? { chips, count: n } : prev;
    });
  }, [chips, lineY, vh]);
  const revealedCount = revealed.chips === chips ? revealed.count : 0;

  const onJump = useCallback((chip) => {
    scrollRef.current?.scrollTo({ top: chip.y + CHIP_H / 2, behavior: 'smooth' });
  }, []);
  const jumpTo = (clientY, rect) => {
    const frac = clamp((clientY - rect.top) / rect.height, 0, 1);
    scrollRef.current.scrollTop = frac * TOTAL_MA * PX_PER_MA;
  };
  const miniH = Math.min(vh * 0.5, 420);

  return (
    <>
      <div className="mx-auto w-full max-w-2xl">
        <ContextBar units={[unitAt(EONS, ma), unitAt(ERAS, ma)]} onSelect={onSelect} trailing={trailing} />
      </div>

      <div className="relative mx-auto w-full max-w-2xl flex-1 overflow-hidden">
        <div ref={scrollRef} className="hide-scrollbar absolute inset-0 overflow-y-auto">
          {/* halbe Höhe Abstand oben/unten, damit „heute" und der Anfang der Erde auf die Leselinie passen */}
          <div className="relative" style={{ paddingTop: vh / 2, paddingBottom: vh / 2 }}>
            <div className="absolute inset-x-0 flex flex-col items-center px-8 text-center" style={{ top: Math.max(24, vh / 2 - 150) }}>
              <p className="font-display text-lg font-semibold text-foreground">Scrolle in die Vergangenheit</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Ein Bildschirm sind hier {vh ? Math.round(vh / PX_PER_MA) : '…'} Millionen Jahre.
              </p>
              <ArrowDown className="mt-3 h-5 w-5 text-muted-foreground" />
            </div>
            <div className="relative" style={{ height: TOTAL_MA * PX_PER_MA }}>
              <TilesLayer onSelect={onSelect} ticks={ticks} />
              <DiscoverLayer chips={chips} activeId={activeId} revealedCount={revealedCount} discovered={discovered} onJump={onJump} />
            </div>
          </div>
        </div>

        {/* Leselinie in Bildschirmmitte + Live-Alter */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center">
          <div className="h-0.5 flex-1 bg-foreground/80" style={{ boxShadow: '0 0 0 0.5px rgba(255,255,255,0.6)' }} />
          <span className="absolute left-1/2 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-full bg-foreground px-3 py-1 text-xs font-semibold tabular-nums text-background">
            {ma < 0.5 ? 'heute' : `vor ${shortAge(ma)}`}
          </span>
        </div>

        {/* Mini-Übersicht der 4,6 Ga, antippbar zum Springen */}
        {miniH > 0 && (
          <div
            className="absolute left-1 top-3 z-10 w-3 cursor-pointer overflow-hidden rounded-full ring-1 ring-white/80"
            style={{ height: miniH }}
            onClick={(e) => jumpTo(e.clientY, e.currentTarget.getBoundingClientRect())}
          >
            {EONS.map((e) => (
              <div key={e.id} className="absolute inset-x-0"
                style={{ top: (e.end_ma / TOTAL_MA) * miniH, height: ((e.start_ma - e.end_ma) / TOTAL_MA) * miniH, backgroundColor: e.color }} />
            ))}
            <div className="absolute inset-x-0 h-1 -translate-y-1/2 bg-white ring-1 ring-black/70" style={{ top: (ma / TOTAL_MA) * miniH }} />
          </div>
        )}

        {/* Kurzkarte zur Marke auf der Leselinie; antippen öffnet die Lernkarte */}
        <div className="absolute inset-x-3 bottom-[4.25rem] z-20">
          {activeChip && <DiscoverCard key={activeId} item={activeChip.item} onOpen={onOpen} />}
        </div>
      </div>
    </>
  );
}
