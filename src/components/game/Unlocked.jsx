import React, { useEffect, useState } from 'react';
import StageCore from '@/components/StageCore';

// Auf dem Ergebnisbildschirm: Die Schlösser der neuen Stufe und der weiteren Spiele gehen auf.
export default function Unlocked({ stage, bonus }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 1300); // nach den Sternen
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col gap-2.5">
      {stage && <Row game={stage} open={open} label="Freigeschaltet" lockedLabel="Nächste Stufe" large />}
      {bonus.map((g) => <Row key={g.id} game={g} open={open} label={`Mit ${g.needs} Sternen freigeschaltet`} lockedLabel={`Ab ${g.needs} Sternen`} />)}
    </div>
  );
}

function Row({ game, open, label, lockedLabel, large }) {
  return (
    <div className={`flex items-center gap-4 rounded-3xl ring-2 transition-colors duration-700 ${large ? 'p-4' : 'px-4 py-2.5'} ${open ? 'bg-card' : 'bg-muted/40'} ${open && large ? 'ring-primary' : 'ring-transparent'}`}>
      <StageCore stageId={game.id} locked={!open} className={large ? 'h-16 w-14' : 'h-11 w-14'} />
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-medium transition-colors duration-700 ${open ? 'text-primary' : 'text-muted-foreground'}`}>{open ? label : lockedLabel}</p>
        <p className={`font-display font-bold leading-tight transition-colors duration-700 ${large ? 'text-2xl' : 'text-lg'} ${open ? 'text-foreground' : 'text-muted-foreground'}`}>{game.title}</p>
      </div>
    </div>
  );
}
