import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { refreshBadges } from '@/lib/badges';
import { getProgress } from '@/lib/progress';

// Meldet neue Abzeichen und Ränge mit einem kurzen Banner am oberen Rand.
// Geprüft wird bei Punktgewinn, Seitenwechsel, nach dem Cloud-Abgleich und alle paar Sekunden,
// aber nicht während einer Runde: Was dort verdient wurde, erscheint danach.

const SHOW_MS = 3500;
const CHECK_MS = 3000;
const IN_ROUND = /^\/(spiel|ueben\/runde|einfuehrung)/;

export default function Celebrations() {
  const { pathname } = useLocation();
  const [queue, setQueue] = useState([]);
  const rankRef = useRef(getProgress().rankIndex);
  const current = queue[0];

  useEffect(() => {
    if (IN_ROUND.test(pathname)) return undefined;
    const check = () => {
      const news = refreshBadges().map((b) => ({ key: b.id, label: 'Neues Abzeichen', title: b.name, color: b.color, icon: b.icon }));
      const { rank, rankIndex } = getProgress();
      if (rankIndex > rankRef.current) news.unshift({ key: `rank-${rank.id}`, label: 'Neuer Rang', title: rank.name, color: rank.color });
      rankRef.current = rankIndex;
      if (news.length) setQueue((q) => [...q, ...news]);
    };
    // Fortschritt, der nur aus der Cloud dazukommt, ist kein neuer Rang
    const afterSync = () => { rankRef.current = getProgress().rankIndex; check(); };

    check();
    const timer = setInterval(check, CHECK_MS);
    window.addEventListener('geozeit-progress', check);
    window.addEventListener('geozeit-synced', afterSync);
    return () => {
      clearInterval(timer);
      window.removeEventListener('geozeit-progress', check);
      window.removeEventListener('geozeit-synced', afterSync);
    };
  }, [pathname]);

  useEffect(() => {
    if (!current) return undefined;
    const timer = setTimeout(() => setQueue((q) => q.slice(1)), SHOW_MS);
    return () => clearTimeout(timer);
  }, [current]);

  const Icon = current?.icon;
  return (
    <div className="pt-safe pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center" aria-live="polite">
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.key}
            initial={{ y: -80, opacity: 0 }} animate={{ y: 12, opacity: 1 }} exit={{ y: -80, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 260 }}
            className="flex items-center gap-3 rounded-2xl bg-foreground py-2.5 pl-2.5 pr-5 text-background shadow-xl"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: current.color }}>
              {Icon && <Icon className="h-5 w-5 text-white" />}
            </span>
            <span>
              <span className="block text-xs opacity-75">{current.label}</span>
              <span className="block text-sm font-semibold">{current.title}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
