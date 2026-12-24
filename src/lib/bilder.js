// Alle Bilder liegen im Ordner public/bilder und werden von der eigenen Seite geladen.
// Für die iPhone-App lässt sich mit VITE_BILDER_BASIS eine andere Adresse davorsetzen
// (z. B. https://era-master.com), damit die Bilder nicht im App-Paket stecken müssen.
const BASIS = (import.meta.env && import.meta.env.VITE_BILDER_BASIS) || '';

export const bild = (datei) => `${BASIS}/bilder/${datei}`;
