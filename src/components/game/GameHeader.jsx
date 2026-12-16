import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Flame } from 'lucide-react';

// Kopf aller Spiele: Schließen, Fortschritt, rechts Sterne/Serie. Ab drei Richtigen in Folge
// erscheint die Serie.
export default function GameHeader({ progress, combo = 0, onClose, children }) {
  return (
    <div className="pt-safe shrink-0">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-2 pr-4">
        <button onClick={onClose} aria-label="Spiel beenden" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-muted-foreground">
          <X className="h-5 w-5" />
        </button>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
          <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: `${progress * 100}%` }} transition={{ type: 'spring', stiffness: 140, damping: 22 }} />
        </div>
        <AnimatePresence>
          {combo >= 3 && (
            <motion.span key={combo} initial={{ scale: 1.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-0.5 text-sm font-bold tabular-nums text-accent" aria-label={`${combo} richtig in Folge`}>
              <Flame className="h-4 w-4" fill="currentColor" />{combo}
            </motion.span>
          )}
        </AnimatePresence>
        {children}
      </div>
    </div>
  );
}
