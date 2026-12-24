import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Thermometer, Leaf, Sparkles } from 'lucide-react';
import { markRead } from '@/lib/discovery';
import PaleoPanel from '@/components/geo/PaleoPanel';

const INFO_ROWS = [
  { key: 'climate', label: 'Klima', icon: Thermometer },
  { key: 'life', label: 'Leben', icon: Leaf },
  { key: 'events', label: 'Ereignisse', icon: Sparkles },
];
const SWIPE_PX = 70;

// Lernkarte von unten. Mit Wischen, Pfeilen oder Tasten geht es chronologisch durch alle
// Einträge in items (die gerade gefilterte Liste des Zeitstrahls). Bei nur einem Eintrag ohne Blättern.
export default function LearnSheet({ items, openId, onOpen, onClose }) {
  const index = items.findIndex((i) => i.id === openId);
  const item = items[index];
  const [dir, setDir] = useState(0);
  const scrollRef = useRef(null);

  const go = (delta) => {
    const next = items[index + delta];
    if (!next) return;
    setDir(delta);
    onOpen(next.id);
  };

  useEffect(() => {
    if (!openId) return;
    markRead(openId);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [openId]);

  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <AnimatePresence>
      {item && (
        <motion.div key="backdrop" className="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={item.title}
            className="flex w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-card"
            style={{ maxHeight: '86dvh' }}
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}>
            <div className="h-1.5 flex-shrink-0 transition-colors duration-300" style={{ backgroundColor: item.color }} />

            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
              <motion.div
                key={item.id}
                initial={dir ? { opacity: 0, x: dir * 48 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}
                drag="x" dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={0.25}
                onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > SWIPE_PX) go(info.offset.x < 0 ? 1 : -1); }}
                className="px-5 pb-6 pt-4" style={{ touchAction: 'pan-y' }}
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-muted-foreground">{item.badge}</p>
                    <h2 className="font-display text-2xl font-bold leading-tight text-foreground">{item.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">{item.when}</p>
                  </div>
                  <button onClick={onClose} aria-label="Schließen" className="-mr-2 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-muted-foreground">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {item.image && (
                  <figure className="mt-4">
                    <img src={item.image} alt={item.title} draggable={false} className={`max-h-60 w-full rounded-2xl object-contain ${item.impact ? 'bg-white' : 'bg-muted'}`}
                      onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }} />
                    <figcaption className="mt-1 text-[11px] text-muted-foreground">Bild: {item.imageCredit}</figcaption>
                  </figure>
                )}

                {item.impact && <h3 className="mt-4 font-display text-lg font-bold text-foreground">{item.topic === 'creatures' ? 'Was war das?' : 'Was geschah?'}</h3>}
                <p className={`${item.impact ? 'mt-1' : 'mt-4'} text-base leading-relaxed text-foreground`}>{item.text}</p>
                {item.impact && (
                  <>
                    <h3 className="mt-4 font-display text-lg font-bold text-foreground">Welchen Einfluss hatte es?</h3>
                    <p className="mt-1 text-base leading-relaxed text-foreground">{item.impact}</p>
                  </>
                )}

                {item.unit && (
                  <>
                    <dl className="mt-5 flex flex-col gap-3.5">
                      {INFO_ROWS.map(({ key, label, icon: Icon }) => item.unit.info?.[key] && (
                        <div key={key} className="flex gap-3">
                          <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                          <div>
                            <dt className="text-sm font-semibold text-foreground">{label}</dt>
                            <dd className="text-sm leading-relaxed text-muted-foreground">{item.unit.info[key]}</dd>
                          </div>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-6"><PaleoPanel unit={item.unit} /></div>
                  </>
                )}
              </motion.div>
            </div>

            {items.length > 1 && <div className="flex flex-shrink-0 items-center justify-between border-t border-border px-3 pt-2"
              style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.5rem)' }}>
              <button onClick={() => go(-1)} disabled={index === 0} className="flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium text-foreground disabled:opacity-30">
                <ChevronLeft className="h-5 w-5" /> Jünger
              </button>
              <span className="text-xs tabular-nums text-muted-foreground">{index + 1} / {items.length}</span>
              <button onClick={() => go(1)} disabled={index === items.length - 1} className="flex h-11 items-center gap-1 rounded-full px-4 text-sm font-medium text-foreground disabled:opacity-30">
                Älter <ChevronRight className="h-5 w-5" />
              </button>
            </div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
