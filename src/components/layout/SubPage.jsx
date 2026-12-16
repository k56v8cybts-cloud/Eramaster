import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// Unterseite mit Zurück-Pfeil (Profil, Einstellungen)
export default function SubPage({ title, backTo, action, children }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col bg-background" style={{ height: '100dvh' }}>
      <header className="pt-safe shrink-0 border-b border-border">
        <div className="mx-auto flex h-14 max-w-md items-center gap-2 px-2">
          <button onClick={() => navigate(backTo)} aria-label="Zurück" className="flex h-10 w-10 items-center justify-center rounded-full text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-semibold text-foreground">{title}</h1>
          <div className="ml-auto">{action}</div>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
