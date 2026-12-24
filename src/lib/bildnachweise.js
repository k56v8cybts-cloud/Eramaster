// Bildnachweise für das Impressum: jedes Bild mit Titel, Urheber und Lizenz.
// Die Angaben kommen aus den Spieldaten, ein neues Bild taucht hier also von selbst auf.
import { CREATURES } from './creaturesData.js';
import { EVENTS } from './introData.js';
import { ALL_ITEMS } from './olderThanData.js';
import { OLDER_IMAGES } from './olderThanImages.js';
import { PERIOD_MAPS } from './paleoData.js';

// „CC BY-SA 3.0" → Adresse des Lizenztextes, bei gemeinfreien Bildern null
function licenseUrl(license) {
  if (license === 'CC0') return 'https://creativecommons.org/publicdomain/zero/1.0/deed.de';
  const m = license.match(/^CC (BY(?:-SA)?) (\d\.\d)( de)?$/);
  return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? 'de/' : ''}deed.de` : null;
}

// Originaltitel der Datei aus der Adresse auf Wikimedia Commons
const titleOf = (source) => decodeURIComponent(source.split('/File:')[1]).replace(/\.\w+$/, '').replace(/_/g, ' ');

const LICENSE_NAMES = { 'Public domain': 'gemeinfrei', Attribution: 'Nutzung mit Namensnennung erlaubt' };

function entry(name, { image, imageCredit, imageSource }) {
  const parts = imageCredit.replace(' · Wikimedia Commons', '').split(' · ');
  const license = parts.pop();
  return { image, name, title: titleOf(imageSource), source: imageSource, author: parts.join(' · '), license: LICENSE_NAMES[license] || license, licenseUrl: licenseUrl(license) };
}

const byName = (a, b) => a.name.localeCompare(b.name, 'de');

export const IMAGE_CREDITS = [
  ...CREATURES.map((c) => entry(c.name, c)),
  ...Object.entries(OLDER_IMAGES).map(([id, img]) => entry(ALL_ITEMS.find((i) => i.id === id).name, img)),
  ...EVENTS.filter((e) => e.imageSource).map((e) => entry(e.title, e)),
].sort(byName);

export const MAP_CREDITS = Object.values(PERIOD_MAPS).map((m) => ({ image: m.image, ma: m.ma, source: m.source }));
