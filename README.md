# Äramaster

Ein Lernspiel rund um die geologische Erdgeschichte und Evolution.
Läuft im Browser und lässt sich als App auf den Homescreen legen (auch offline spielbar).
Spielstände liegen im Browser; wer sich freiwillig mit Google anmeldet, hat sie auf allen Geräten.

## Aufbau

| Bereich | Adresse | Code |
| --- | --- | --- |
| Spielen (Start) | `/`, `/spiel/…` | `src/pages/Play.jsx`, `PlacementGame.jsx`, `OlderThanGame.jsx` |
| Entdecken | `/entdecken`, `/entdecken/…` je Stufe | `src/pages/Discover.jsx`, `DiscoverStage.jsx`, `src/components/timeline/` |
| Üben | `/ueben` | `src/pages/Practice.jsx`, `PracticeRound.jsx` |
| Profil, Einstellungen | `/profil`, `/einstellungen` | `src/pages/Profile.jsx`, `Settings.jsx` |

Inhalte (Zeiten, Texte, Lebewesen, Meilensteine) und Spielregeln liegen in `src/lib/`.

## Lokal starten (zum Weiterentwickeln)

Voraussetzung: Node.js installiert (https://nodejs.org).

```
npm install      # einmalig, installiert Bausteine
npm run dev      # startet die App unter http://localhost:5173
```

## Veröffentlichen

```
npm run build    # erzeugt den Ordner "dist" – das ist die fertige Website
```

Den Inhalt des `dist`-Ordners kann man bei jedem statischen Web-Hoster
hochladen (z. B. Netlify, Vercel, GitHub Pages).
