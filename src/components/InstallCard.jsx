import React, { useState, useEffect } from 'react';
import { Download, Share, WifiOff, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Karte in den Einstellungen: App auf den Homescreen legen.
// Android/Chrome/Edge bieten einen Installations-Dialog an, auf dem iPhone geht es nur über „Teilen".

function isStandalone() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}
const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

export default function InstallCard() {
  const [prompt, setPrompt] = useState(() => window.__installPrompt || null);
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const onInstallable = () => setPrompt(window.__installPrompt || null);
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener('eramaster-installable', onInstallable);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('eramaster-installable', onInstallable);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!prompt) return;
    prompt.prompt();
    await prompt.userChoice.catch(() => {});
    window.__installPrompt = null;
    setPrompt(null);
  };

  return (
    <div className="rounded-3xl bg-card p-5 flex flex-col gap-3">
      <p className="text-sm font-semibold text-foreground">App</p>

      {installed ? (
        <p className="flex items-center gap-2 text-sm text-foreground">
          <Check className="h-4 w-4 text-green-600" /> Eramaster ist als App installiert.
        </p>
      ) : prompt ? (
        <Button variant="outline" className="w-full gap-2 select-none" onClick={install}>
          <Download className="h-4 w-4" /> Als App installieren
        </Button>
      ) : isIos() ? (
        <p className="text-sm text-muted-foreground leading-relaxed">
          Auf den Homescreen legen: In Safari unten auf <Share className="inline h-4 w-4 -mt-0.5" /> <span className="font-medium text-foreground">Teilen</span> tippen
          und dann <span className="font-medium text-foreground">„Zum Home-Bildschirm"</span> wählen.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground leading-relaxed">
          Auf den Homescreen legen: Im Browser-Menü <span className="font-medium text-foreground">„App installieren"</span> oder{' '}
          <span className="font-medium text-foreground">„Zum Startbildschirm hinzufügen"</span> wählen.
        </p>
      )}

      <p className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
        <WifiOff className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
        Funktioniert auch ohne Internet. Bilder und Karten sind offline verfügbar, sobald du sie einmal gesehen hast.
      </p>
    </div>
  );
}
