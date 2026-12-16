import React from 'react';
import { NavLink } from 'react-router-dom';
import { Play, Compass, Brain } from 'lucide-react';

const TABS = [
  { to: '/', label: 'Spielen', icon: Play },
  { to: '/entdecken', label: 'Entdecken', icon: Compass },
  { to: '/ueben', label: 'Üben', icon: Brain },
];

export default function BottomNav() {
  return (
    <nav className="shrink-0 border-t border-border bg-background" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
      <div className="mx-auto flex h-16 max-w-md">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) => `flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
            {({ isActive }) => (
              <>
                <span className={`flex h-7 w-14 items-center justify-center rounded-full transition-colors ${isActive ? 'bg-primary/15' : ''}`}>
                  <Icon className="h-5 w-5" fill={isActive ? 'currentColor' : 'none'} fillOpacity={0.25} />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
