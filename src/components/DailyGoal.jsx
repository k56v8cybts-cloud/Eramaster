import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { DAILY_GOAL, useProgress } from '@/lib/progress';

// Tagesziel als Balken
export default function DailyGoal() {
  const { pointsToday } = useProgress();
  const done = pointsToday >= DAILY_GOAL;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="font-medium text-foreground">{done ? 'Tagesziel geschafft' : 'Tagesziel'}</span>
        <span className="flex items-center gap-1 tabular-nums text-muted-foreground">
          {done && <Check className="h-4 w-4 self-center text-accent" strokeWidth={3} />}
          {done ? `${pointsToday} Punkte` : `${pointsToday} von ${DAILY_GOAL} Punkten`}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <motion.div className="h-full rounded-full bg-accent" initial={false}
          animate={{ width: `${Math.min(100, (pointsToday / DAILY_GOAL) * 100)}%` }} transition={{ duration: 0.6 }} />
      </div>
    </div>
  );
}
