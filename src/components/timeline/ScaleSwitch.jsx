import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Rows3, Ruler } from 'lucide-react';
import { MA_PER_SCREEN } from '@/lib/timeScale';

// Schalter oben rechts: gleich große Felder ↔ echter Maßstab. Nach dem Umschalten sagt ein
// kurzer Hinweis, was man jetzt sieht.
export default function ScaleSwitch({ on, onChange }) {
  const [hint, setHint] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const toggle = () => {
    onChange(!on);
    setHint(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHint(false), 2500);
  };
  const Icon = on ? Ruler : Rows3;
  return (
    <div className="relative flex-shrink-0">
      <button type="button" role="switch" aria-checked={on} aria-label="Echter Maßstab" onClick={toggle} className="flex h-11 items-center">
        <span className={`flex h-8 w-[52px] items-center rounded-full p-1 transition-colors duration-200 ${on ? 'bg-primary' : 'bg-muted'}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-card text-foreground shadow transition-transform duration-200 ${on ? 'translate-x-5' : ''}`}>
            <Icon className="h-3.5 w-3.5" />
          </span>
        </span>
      </button>
      <AnimatePresence>
        {hint && (
          <motion.p role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="pointer-events-none absolute right-0 top-full z-40 whitespace-nowrap rounded-xl bg-foreground px-3 py-2 text-xs font-semibold text-background shadow-lg">
            {on ? `1 Bildschirm = ${MA_PER_SCREEN} Mio. Jahre` : 'Kompakte Ansicht'}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
