import React, { useState } from 'react';
import { User, Trash2, LogOut, Moon, Sun, Monitor, Cloud, Loader2, FileText, ShieldCheck, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import GoogleSignIn from '@/components/GoogleSignIn';
import LegalContent from '@/components/LegalContent';
import InstallCard from '@/components/InstallCard';
import SubPage from '@/components/layout/SubPage';
import { IS_APP, LOGIN_AVAILABLE } from '@/lib/plattform';
import { getTheme, setTheme } from '@/lib/theme';

const themeOptions = [
  { id: 'system', label: 'System',  icon: Monitor },
  { id: 'light',  label: 'Hell',    icon: Sun },
  { id: 'dark',   label: 'Dunkel',  icon: Moon },
];

export default function Settings() {
  const { user, isAuthenticated, syncing, logout, resetCloudProgress } = useAuth();
  const [confirmReset, setConfirmReset] = useState(false);
  const [theme, setThemeState] = useState(getTheme);
  const [legalPage, setLegalPage] = useState(null); // 'impressum' | 'datenschutz' | null

  const chooseTheme = (id) => {
    setTheme(id);
    setThemeState(id);
  };

  const handleResetData = async () => {
    if (!confirmReset) { setConfirmReset(true); return; }
    try {
      await resetCloudProgress();
    } catch {
      // ignore
    }
    Object.keys(localStorage)
      .filter((k) => k.startsWith('geozeit_'))
      .forEach((k) => localStorage.removeItem(k));
    window.location.href = '/';
  };

  return (
    <SubPage title="Einstellungen" backTo="/profil">
    <div className="px-5 pt-5 pb-12 max-w-md mx-auto flex flex-col gap-4">
      {/* Konto */}
      <div className="rounded-3xl bg-card p-5 flex flex-col gap-4">
        {isAuthenticated ? (
          <>
            <div className="flex items-center gap-4">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="" className="w-14 h-14 rounded-full shrink-0 object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <User className="h-7 w-7 text-primary" />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-semibold text-foreground truncate">{user?.full_name || 'Angemeldet'}</p>
                <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              {syncing ? (
                <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Fortschritt wird synchronisiert…</>
              ) : (
                <><Cloud className="h-3.5 w-3.5" /> Dein Fortschritt wird in deinem Konto gespeichert.</>
              )}
            </div>
            <Button variant="outline" className="w-full gap-2 select-none" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Abmelden
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <User className="h-7 w-7 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Nicht angemeldet</p>
                <p className="text-sm text-muted-foreground">Fortschritt nur auf diesem Gerät</p>
              </div>
            </div>
            {LOGIN_AVAILABLE && (
              <>
                <p className="text-sm text-muted-foreground">
                  Melde dich mit Google an, um deinen Fortschritt zu sichern und auf allen Geräten zu nutzen.
                </p>
                <GoogleSignIn className="h-11 rounded-md border border-input bg-background text-sm font-medium text-foreground" errorClass="text-destructive" />
              </>
            )}
          </>
        )}
      </div>

      {/* Erscheinungsbild */}
      <div className="rounded-3xl bg-card p-5">
        <p className="text-sm font-semibold text-foreground mb-3">Erscheinungsbild</p>
        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => chooseTheme(id)}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-colors select-none ${
                theme === id ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:bg-muted'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Daten */}
      <div className="rounded-3xl bg-card p-5 flex flex-col gap-3">
        <p className="text-sm font-semibold text-foreground mb-1">Daten</p>
        <Button
          variant={confirmReset ? 'destructive' : 'outline'}
          className="w-full gap-2 select-none"
          onClick={handleResetData}
        >
          <Trash2 className="h-4 w-4" />
          {confirmReset ? 'Wirklich zurücksetzen?' : 'Alle Daten zurücksetzen'}
        </Button>
        {confirmReset && (
          <p className="text-xs text-muted-foreground text-center">
            Löscht Punkte, Sterne, Abzeichen und Lernstand{isAuthenticated ? ' – auch in deinem Konto' : ''}. Nochmal tippen zum Bestätigen.
          </p>
        )}
      </div>

      {/* App installieren / offline */}
      {!IS_APP && <InstallCard />}

      {/* Rechtliches */}
      <div className="rounded-3xl bg-card p-2">
        <p className="text-sm font-semibold text-foreground px-3 pt-2 pb-1">Rechtliches</p>
        <button
          onClick={() => setLegalPage('impressum')}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-muted transition-colors select-none"
        >
          <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-sm text-foreground flex-1 text-left">Impressum</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </button>
        <button
          onClick={() => setLegalPage('datenschutz')}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-muted transition-colors select-none"
        >
          <ShieldCheck className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-sm text-foreground flex-1 text-left">Datenschutzerklärung</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        </button>
      </div>

      <LegalContent page={legalPage} onClose={() => setLegalPage(null)} />
    </div>
    </SubPage>
  );
}
