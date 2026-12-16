import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { contrastColor, LEVEL_LABEL } from '@/lib/geoUtils';

// Mitlaufende Anzeige: In welchem Äon und welcher Ära bin ich gerade? Antippen öffnet die Lernkarte.
export default function ContextBar({ units, onSelect, trailing }) {
  return (
    <div className="flex h-10 items-center gap-1 px-4">
      {units.filter(Boolean).map((u, i) => (
        <React.Fragment key={u.level}>
          {i > 0 && <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />}
          <motion.button
            key={u.id}
            onClick={() => onSelect(u)}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
            aria-label={`${LEVEL_LABEL[u.level]} ${u.name}`}
            className="min-w-0 truncate rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: u.color, color: contrastColor(u.color) }}
          >
            {u.name}
          </motion.button>
        </React.Fragment>
      ))}
      <span className="ml-auto flex-shrink-0 pl-2 text-xs tabular-nums text-muted-foreground">{trailing}</span>
    </div>
  );
}
