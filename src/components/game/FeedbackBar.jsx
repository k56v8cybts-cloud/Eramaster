import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

// Rückmeldung am unteren Rand. Richtig: verschwindet von selbst. Falsch: bleibt, bis man weitertippt.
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
            <div className="flex items-center gap-3">
              <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-white ${feedback.ok ? 'bg-green-600' : 'bg-red-600'}`}>
                {feedback.ok ? <Check className="h-5 w-5" strokeWidth={3} /> : <X className="h-5 w-5" strokeWidth={3} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold leading-tight text-foreground">{feedback.title}</p>
                {feedback.subtitle && <p className="text-sm leading-tight text-muted-foreground">{feedback.subtitle}</p>}
              </div>
              {feedback.points > 0 && (
                <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                  className="text-lg font-bold tabular-nums text-accent">+{feedback.points}</motion.span>
              )}
            </div>
            {!feedback.ok && (
              <>
                {feedback.fact && <p className="mt-3 text-sm leading-relaxed text-foreground">{feedback.fact}</p>}
                <button onClick={onContinue} autoFocus className="mt-4 h-12 w-full rounded-2xl bg-foreground text-base font-semibold text-background">Weiter</button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
