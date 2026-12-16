import React from 'react';
import { RANKS } from '@/lib/progress';

// Die Reise durch die Erdgeschichte als Schichtenband: links das Hadaikum, rechts heute.
export default function RankStrip({ rankIndex, rankPct, className = 'h-3' }) {
  return (
    <div className={`flex gap-px overflow-hidden rounded-full ${className}`} role="img"
      aria-label={`Rang ${rankIndex + 1} von ${RANKS.length}: ${RANKS[rankIndex].name}`}>
      {RANKS.map((r, i) => (
        <div key={r.id} className="relative flex-1 bg-muted">
          <div
            className="absolute inset-y-0 left-0 transition-[width] duration-700"
            style={{ backgroundColor: r.color, width: i < rankIndex ? '100%' : i === rankIndex ? `${Math.max(12, rankPct)}%` : 0 }}
          />
        </div>
      ))}
    </div>
  );
}
