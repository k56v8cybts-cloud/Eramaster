import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import SubPage from '@/components/layout/SubPage';

// Alles neben den Spielen: Zeitstrahl, Karteikasten, Profil. Immer offen, ohne Sterne.
export default function More() {
  return (
    <SubPage title="Mehr" backTo="/">
      <div className="mx-auto flex max-w-md flex-col gap-8 px-5 pb-12 pt-6">
        <Group title="Lernen">
          <Row to="/entdecken" title="Zeitstrahl" subtitle="Die ganze Erdgeschichte zum Antippen" />
          <Row to="/ueben" title="Üben" subtitle="Wiederholen, was noch nicht sitzt" />
        </Group>
        <Group title="Du">
          <Row to="/profil" title="Profil" subtitle="Rang, Abzeichen, Einstellungen" />
        </Group>
      </div>
    </SubPage>
  );
}

function Group({ title, children }) {
  return (
    <section>
      <h2 className="px-1 text-sm font-medium text-muted-foreground">{title}</h2>
      <div className="mt-2 divide-y divide-border overflow-hidden rounded-3xl bg-card">{children}</div>
    </section>
  );
}

function Row({ to, title, subtitle }) {
  return (
    <Link to={to} className="flex min-h-[68px] items-center gap-3 px-5 py-3 active:bg-muted">
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold leading-tight text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <ChevronRight className="h-5 w-5 flex-shrink-0 text-muted-foreground/50" />
    </Link>
  );
}
