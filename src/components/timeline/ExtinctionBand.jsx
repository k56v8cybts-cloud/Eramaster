import React from 'react';
import { Skull, X } from 'lucide-react';

// Massenaussterben als dunkles Band auf dem Zeitstrahl. In „Entdecken" mit Namen, im Spiel
// als unbekannte Stelle (title = null).
const STATE_STYLE = {
  correct: 'bg-green-600 text-white',
  wrong: 'bg-red-600 text-white',
  default: 'bg-[#2b0f16] text-white',
};

export default function ExtinctionBand({ tileId, title, state = 'default', onClick, className = '' }) {
  return (
    <button
      type="button"
      data-tile={tileId}
      onClick={(e) => { e.stopPropagation(); onClick?.(); }}
      className={`flex min-h-11 w-full items-center gap-2.5 px-4 py-2 text-left transition-colors duration-200 ${STATE_STYLE[state]} ${className}`}
    >
      <Skull className="h-4 w-4 flex-shrink-0" />
      <span className="text-[13px] font-semibold leading-tight">{title || '?'}</span>
      {state === 'wrong' && <X className="h-4 w-4 flex-shrink-0" strokeWidth={3} aria-label="falsch" />}
    </button>
  );
}
