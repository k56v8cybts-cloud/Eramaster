import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Rückmeldung am unteren Rand. Richtig: verschwindet von selbst. Falsch: nur ein kurzer Satz und
// „Weiter"; grob richtig: zusätzlich die genaue Lösung. Wer mehr wissen will, tippt auf die Felder des Spielfelds.
export default function FeedbackBar({ feedback, onContinue }) {
  return (
    <AnimatePresence>
      {feedback && (
        <motion.div
          key={feedback.key}
          initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 30, stiffness: 380 }}
          className="fixed inset-x-0 bottom-0 z-30 rounded-t-3xl bg-card shadow-[0_-8px_30px_rgba(0,0,0,0.25)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
          role="status"
        >
          <div className="mx-auto max-w-md px-5 py-4">
            {feedback.ok ? (
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold leading-tight text-foreground">{feedback.title}</p>
                  {feedback.subtitle && <p className="text-sm leading-tight text-muted-foreground">{feedback.subtitle}</p>}
                </div>
                {feedback.points > 0 && <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                  className="text-lg font-bold tabular-nums text-accent">+{feedback.points}</motion.span>}
              </div>
            ) : (
              <>
                <p className="text-center font-display text-xl font-bold text-foreground">
                  {feedback.coarse ? feedback.title : feedback.near ? 'Knapp daneben' : 'Leider falsch'}
                  {feedback.points > 0 && <span className="ml-2 tabular-nums text-accent">+{feedback.points}</span>}
                </p>
                {feedback.coarse && <p className="mt-0.5 text-center text-base text-foreground">{feedback.subtitle}</p>}
                <button onClick={onContinue} autoFocus className="mt-3 h-12 w-full rounded-2xl bg-foreground text-base font-semibold text-background">Weiter</button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
