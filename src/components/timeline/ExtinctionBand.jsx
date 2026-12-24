import React from 'react';
import { Skull } from 'lucide-react';

// Massenaussterben als dunkles Band auf dem Zeitstrahl
export default function ExtinctionBand({ title, onClick }) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="flex min-h-11 w-full items-center gap-2.5 bg-[#2b0f16] px-4 py-2 text-left text-white"
    >
      <Skull className="h-4 w-4 flex-shrink-0" />
      <span className="text-[13px] font-semibold leading-tight">{title}</span>
    </button>
  );
}
