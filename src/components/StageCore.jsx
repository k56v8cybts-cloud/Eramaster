import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Lock } from 'lucide-react';
import { LEAF_ROWS } from '@/lib/geoUtils';
import { BONUS_GAMES, PATH } from '@/lib/games';

// Eine Stufe als Bohrkern: genau die Schichten, um die es im Spiel geht, jüngste oben.
// Weitere Spiele haben eine Farbfläche mit Symbol. Verschlossen ist das Bild grau mit Schloss, beim Freischalten geht das Schloss auf und es wird farbig.

const UNIT_AT = { eon: (row) => row.eon, era: (row) => row.era || row.eon, period: (row) => row.unit };

// Gleich hohe Farbbänder als ein Verlauf mit harten Kanten (einzelne Felder ließen Haarlinien frei)
const bands = (units) => `linear-gradient(${units.map((u, i) => `${u.color} ${(i / units.length) * 100}% ${((i + 1) / units.length) * 100}%`).join(', ')})`;

const columnsOf = (stage) => {
  const levels = Object.keys(stage.columns).filter((l) => stage.columns[l] === 'target');
  return levels.map((level) => {
    const units = LEAF_ROWS.map(UNIT_AT[level]);
    return bands(levels.length > 1 ? units : [...new Set(units)]); // mehrere Spalten müssen zueinander passen
  });
};
const CORES = Object.fromEntries(PATH.map((stage) => [stage.id, columnsOf(stage)]));

export default function StageCore({ stageId, locked, done, className = 'w-14' }) {
  const { icon: Icon, color } = BONUS_GAMES.find((g) => g.id === stageId) || {};
  return (
    <span className={`relative block flex-shrink-0 ${className}`} aria-hidden="true">
      <span className={`absolute inset-0 flex overflow-hidden rounded-2xl transition-[filter,opacity] duration-1000 ${locked ? 'opacity-25 grayscale' : ''}`}>
        {Icon ? (
          <span className="flex flex-1 items-center justify-center text-white" style={{ background: color }}>
            <Icon className={`h-8 w-8 transition-opacity duration-500 ${locked ? 'opacity-0' : ''}`} />
          </span>
        ) : CORES[stageId].map((background, column) => <span key={column} className="flex-1" style={{ background }} />)}
      </span>
      <AnimatePresence initial={false}>
        {locked && (
          <motion.span key="lock" exit={{ scale: [1, 1.25, 1.7], rotate: [0, -14, 14], opacity: [1, 1, 0] }} transition={{ duration: 0.6 }}
            className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-background text-muted-foreground"><Lock className="h-4 w-4" /></span>
          </motion.span>
        )}
      </AnimatePresence>
      {done && (
        <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Check className="h-4 w-4" strokeWidth={3} />
        </span>
      )}
    </span>
  );
}
