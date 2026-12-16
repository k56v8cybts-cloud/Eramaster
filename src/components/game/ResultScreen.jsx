import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Star } from 'lucide-react';
import DailyGoal from '@/components/DailyGoal';

// Abschluss einer Runde: Sterne (oder eine große Zahl), Punkte, Tagesziel, nächster Schritt.
export default function ResultScreen({ title, subtitle, stars, bigNumber, celebrate, points, note, primary, secondary }) {
  useEffect(() => {
    if (!celebrate) return undefined;
    const timer = setTimeout(() => confetti({
      particleCount: 90, spread: 75, startVelocity: 38, origin: { y: 0.45 }, disableForReducedMotion: true,
      colors: ['#F2F91D', '#FD9A52', '#7FC64E', '#34B2C9', '#812B92', '#F04028'],
    }), stars ? 900 : 250);
    return () => { clearTimeout(timer); confetti.reset(); }; // nichts fällt in den nächsten Bildschirm
  }, [celebrate, stars]);

  return (
    <div className="flex flex-col overflow-y-auto bg-background" style={{ height: '100dvh' }}>
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col px-6 pb-8 pt-16">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          {stars !== undefined && (
            <div className="mb-6 flex items-end gap-2" role="img" aria-label={`${stars} von 3 Sternen`}>
              {[1, 2, 3].map((n) => (
                <motion.span key={n} className={n === 2 ? 'mb-4' : ''}
                  initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.15 + n * 0.22, type: 'spring', stiffness: 260, damping: 13 }}>
                  <Star className={`${n === 2 ? 'h-20 w-20' : 'h-16 w-16'} ${n <= stars ? 'text-accent' : 'text-muted'}`} fill="currentColor" strokeWidth={1} />
                </motion.span>
              ))}
            </div>
          )}
          {bigNumber !== undefined && (
            <motion.p initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 14 }}
              className="font-display text-8xl font-bold leading-none tabular-nums text-foreground">{bigNumber}</motion.p>
          )}
          <h1 className="mt-2 font-display text-3xl font-bold text-foreground">{title}</h1>
          {subtitle && <p className="mt-2 text-base text-muted-foreground">{subtitle}</p>}
          {points > 0 && <p className="mt-4 text-xl font-bold tabular-nums text-accent">+{points} Punkte</p>}
        </div>

        <div className="mt-8"><DailyGoal /></div>
        {note && <p className="mt-5 rounded-2xl bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">{note}</p>}

        <div className="mt-6 flex flex-col gap-2">
          <button onClick={primary.onClick} className="h-14 w-full rounded-2xl bg-primary text-base font-semibold text-primary-foreground">{primary.label}</button>
          {secondary.map((b) => (
            <button key={b.label} onClick={b.onClick} className="h-12 w-full rounded-2xl text-base font-medium text-foreground">{b.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
