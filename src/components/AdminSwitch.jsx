import React from 'react';
import { Lock, LockOpen } from 'lucide-react';

// Schalter „Admin" auf der Startseite (nur auf dem eigenen Rechner, siehe lib/admin.js)
export default function AdminSwitch({ on, onChange }) {
  const Icon = on ? LockOpen : Lock;
  return (
    <button type="button" role="switch" aria-checked={on} aria-label="Admin: alles freischalten" onClick={() => onChange(!on)}
      className="flex h-11 items-center gap-2 text-sm font-medium text-muted-foreground">
      <span className="max-[359px]:hidden">Admin</span>
      <span className={`flex h-8 w-[52px] items-center rounded-full p-1 transition-colors duration-200 ${on ? 'bg-primary' : 'bg-muted'}`}>
        <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-card text-foreground shadow transition-transform duration-200 ${on ? 'translate-x-5' : ''}`}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </span>
    </button>
  );
}
