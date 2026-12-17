import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// Unterseite mit Zurück-Pfeil. fill: breiter, und der Inhalt füllt die Höhe und scrollt selbst.
export default function SubPage({ title, backTo, action, fill, children }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <header className={`pt-safe shrink-0 ${fill ? '' : 'border-b border-border'}`}>
        <div className={`mx-auto flex h-14 items-center gap-2 px-2 ${fill ? 'max-w-2xl' : 'max-w-md'}`}>
          <button onClick={() => navigate(backTo)} aria-label="Zurück" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-semibold text-foreground">{title}</h1>
          <div className="ml-auto">{action}</div>
        </div>
      </header>
      <main className={fill ? 'relative flex min-h-0 flex-1 flex-col' : 'flex-1 overflow-y-auto'}>{children}</main>
    </div>
  );
}
