// Einführung „Die Erdgeschichte an einem Tag": 4,6 Mrd. Jahre auf 24 Stunden umgerechnet.
// Erst drei Schätzfragen (QUESTIONS), dann die frei drehbare Uhr mit Ereignissen, die sich
// über den ganzen Tag verteilen (EVENTS). Die Zeiten kommen, wo es geht, aus denselben Daten wie im Rest der App.

import { getByLevel } from './geoUtils';
import { BIG_FIVE_ITEMS } from './bigFiveData';
import { MILESTONES, getMa } from './milestonesData';
import { CREATURES } from './creaturesData';
import { readJson, writeJson } from './storage';
import { bild } from './bilder.js';

const EARTH_MA = Math.max(...getByLevel('eon').map((e) => e.start_ma));
export const MINUTE = 60;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

// ----- Umrechnen -----

// Alter in Ma ↔ Sekunden seit Mitternacht (0 = Entstehung der Erde, DAY = heute)
export const secondsAt = (ma) => (1 - ma / EARTH_MA) * DAY;
const maOf = (seconds) => (seconds / DAY) * EARTH_MA;

// Äon zu einem Alter in Ma
const EONS = getByLevel('eon');
export const eonAt = (ma) => EONS.find((e) => ma <= e.start_ma && ma > e.end_ma) || EONS.find((e) => e.end_ma === 0);

const pad = (n, len = 2) => String(n).padStart(len, '0');

// "05:44", mit precision 's' "23:59:54", mit 'ms' "23:59:59,914"
export function clockText(seconds, precision) {
  const ms = precision === 'ms' ? Math.round(seconds * 1000) : Math.floor(seconds + 1e-6) * 1000;
  const s = Math.floor(ms / 1000);
  const hm = `${pad(Math.floor(s / HOUR))}:${pad(Math.floor(s / MINUTE) % 60)}`;
  if (!precision) return hm;
  return `${hm}:${pad(s % 60)}${precision === 'ms' ? `,${pad(ms % 1000, 3)}` : ''}`;
}

// Abstand zweier Uhrzeiten: "3 h und 24 min", "24 min", mit exact auch "9 min und 59,914 s"
export function gapText(seconds, exact) {
  if (exact && seconds < HOUR) {
    const min = Math.floor(seconds / MINUTE);
    const s = `${(seconds - min * MINUTE).toLocaleString('de-DE', { maximumFractionDigits: 3 })}\u00a0s`;
    return min > 0 ? `${min}\u00a0min und ${s}` : s;
  }
  const total = Math.round(seconds / MINUTE);
  const h = Math.floor(total / 60);
  const min = total % 60;
  return [h > 0 && `${h}\u00a0h`, (min > 0 || h === 0) && `${min}\u00a0min`].filter(Boolean).join(' und ');
}

// Eine Zeitspanne in Ma ausgeschrieben: "3,5 Milliarden", "87 Millionen", "5.300"
function amount(ma) {
  const num = (n, digits) => n.toLocaleString('de-DE', { maximumFractionDigits: digits });
  if (ma >= 1000) return `${num(ma / 1000, 1)}\u00a0Milliarden`;
  if (ma >= 1) return `${num(ma, ma < 10 ? 1 : 0)}\u00a0Millionen`;
  return num(Math.round(ma * 10_000) * 100, 0);
}

// Abstand auf der Uhr in echten Jahren: "652 Millionen Jahre"
export const yearsText = (seconds) => `${amount(maOf(seconds))} Jahre`;

// "vor 3,5 Milliarden Jahren"
export const agoText = (ma) => `vor ${amount(ma)} Jahren`;

// ----- Schätzfragen -----

// hit/near: bis zu diesem Abstand ist es ein Treffer bzw. knapp
export const QUESTIONS = [
  { id: 'life', ma: 3500, hit: 30 * MINUTE, near: 4 * HOUR,
    question: 'Um wie viel Uhr entstand das Leben?', answer: 'Das Leben entstand etwa um',
    fact: 'In den Urmeeren leben die ersten Lebewesen: winzige Einzeller ohne Zellkern. Ihre ältesten Spuren sind Stromatolithen, Kalkpolster aus Bakterien. Fast drei Milliarden Jahre bleibt das Leben danach mikroskopisch klein.' },
  { id: 'dinos', ma: 66, hit: 10 * MINUTE, near: 2 * HOUR,
    question: 'Um wie viel Uhr starben die Dinosaurier aus?', answer: 'Die Dinosaurier starben aus um',
    fact: 'Ein etwa 10\u00a0km großer Asteroid schlägt in Mexiko ein. Staub verdunkelt den Himmel, die Nahrungsketten brechen zusammen. Von den Dinosauriern überleben nur die Vögel. Jetzt beginnt die Zeit der Säugetiere.' },
  { id: 'oetzi', ma: 0.0053, hit: MINUTE, near: 30 * MINUTE, precision: 'ms',
    question: 'Um wie viel Uhr lebte Ötzi, der Mann aus dem Eis?', answer: 'Ötzi lebte um',
    fact: 'Ein Mann stirbt hoch oben in den Ötztaler Alpen. Das Gletschereis bewahrt ihn, bis Wanderer ihn 1991 finden. Auf unserer Uhr lebte Ötzi nur eine Zehntelsekunde vor Mitternacht.' },
].map((q) => ({ ...q, at: secondsAt(q.ma) }));

// 2 = Treffer, 1 = knapp, 0 = daneben
export const rateGuess = (q, guess) => {
  const gap = Math.abs(guess - q.at);
  return gap <= q.hit ? 2 : gap <= q.near ? 1 : 0;
};

// Überschrift nach dem Einloggen, vom besten zum schwächsten Tipp
export function guessLabel(q, guess) {
  const gap = Math.abs(guess - q.at);
  if (gap <= q.hit) return { title: 'Volltreffer!', good: true };
  if (gap <= 2 * q.hit) return { title: 'Haarscharf!', good: true };
  if (gap <= q.near / 2) return { title: 'Nicht schlecht!', good: true };
  if (gap <= q.near) return { title: 'Knapp daneben!', good: false };
  return { title: 'Naja …', good: false };
}

// Einschätzung nach allen Fragen und der passende Einstieg in die erste Stufe
export function verdict(points) {
  if (points >= 5) {
    return { text: 'Beeindruckend! Du kennst dich mit der Erdgeschichte schon gut aus.', to: '/spiel/eons', label: 'Äonen spielen' };
  }
  if (points >= 3) {
    return { text: 'Nicht schlecht! Ein Gefühl für die Erdzeit hast du schon.', to: '/spiel/eons', label: 'Äonen spielen' };
  }
  return { text: 'Überrascht? Damit bist du nicht allein. Genau dafür ist diese App da.', to: '/entdecken/eons', label: 'Äonen entdecken' };
}

// ----- Ereignisse auf der Uhr -----

const milestoneMa = (id) => getMa(MILESTONES.find((m) => m.id === id));
const picture = (id) => {
  const { image, imageCredit } = CREATURES.find((c) => c.id === id);
  return { image, imageCredit };
};
const extinctionMa = (id) => BIG_FIVE_ITEMS.find((e) => e.id === id).ma;

// Ungefähr gleichmäßig über den Tag verteilt, etwa eins pro Stunde; nur am Ende etwas dichter
export const EVENTS = [
  // Hadaikum
  { id: 'earth', ma: EARTH_MA, title: 'Die Erde entsteht', text: 'Staub und Gesteinsbrocken verschmelzen zu einem glühenden Planeten.' },
  { id: 'moon', ma: 4500, title: 'Der Mond entsteht', text: 'Vermutlich rammt ein Himmelskörper, so groß wie der Mars, die junge Erde. Aus den Trümmern wird der Mond.' },
  { id: 'zircon', ma: 4400, title: 'Die ältesten Kristalle', text: 'Winzige Zirkonkristalle aus Australien sind 4,4 Milliarden Jahre alt. Sie verraten: Schon so früh gab es wohl flüssiges Wasser.' },
  { id: 'atmosphere', ma: 4200, title: 'Die Uratmosphäre', text: 'Vulkane stoßen Wasserdampf, Kohlendioxid und Stickstoff aus. Sauerstoff zum Atmen gibt es noch nicht.' },
  { id: 'rocks', ma: 4030, title: 'Die ältesten Gesteine', text: 'Der Acasta-Gneis im Norden Kanadas ist rund 4 Milliarden Jahre alt. Älteres Gestein ist auf der Erde nicht sicher bekannt.' },
  // Archaikum
  { id: 'bombardment', ma: 3900, title: 'Großes Bombardement', text: 'Vermutlich hagelt es Asteroiden auf Erde und Mond. Viele Krater auf dem Mond stammen aus dieser Zeit.' },
  { id: 'seas', ma: 3700, title: 'Gestein aus dem Urmeer', text: 'In Grönland liegen 3,7 Milliarden Jahre alte Gesteine, die sich im Wasser abgelagert haben. Es gibt also schon Meere.' },
  { id: 'life', ma: 3500, title: 'Das erste Leben', text: 'Winzige Zellen ohne Zellkern. Stundenlang bleibt das Leben mikroskopisch klein.' },
  { id: 'continents', ma: 3200, title: 'Kontinente wachsen', text: 'Aus kleinen Inseln wachsen die ersten festen Kontinentkerne. Reste davon liegen heute in Südafrika und Australien.' },
  { id: 'glaciers', ma: 2900, title: 'Die ersten Gletscher', text: 'In Südafrika gibt es Spuren der ältesten bekannten Vereisung, der Pongola-Eiszeit.' },
  { id: 'photosynthesis', ma: milestoneMa('oxy_photo'), title: 'Leben von der Sonne', text: 'Cyanobakterien gewinnen Energie aus Sonnenlicht. Dabei geben sie Sauerstoff ab.' },
  // Proterozoikum
  { id: 'oxygen', ma: milestoneMa('goe'), title: 'Sauerstoff liegt in der Luft', text: 'Er sammelt sich in der Atmosphäre. Für viele Lebewesen von damals ist er pures Gift.' },
  { id: 'iceage', ma: 2290, title: 'Die erste große Eiszeit', text: 'Der Sauerstoff zerstört das wärmende Methan in der Luft. Die Erde kühlt ab, Gletscher wachsen weit in Richtung Äquator.' },
  { id: 'impact', ma: 2020, title: 'Der größte Einschlag', text: 'Ein Asteroid schlägt im heutigen Südafrika ein. Der Vredefort-Krater ist der größte sicher nachgewiesene Krater der Erde.' },
  { id: 'nucleus', ma: 1800, title: 'Zellen mit Zellkern', text: 'Aus solchen Zellen bestehen später alle Pflanzen, Pilze und Tiere.' },
  { id: 'boring', ma: 1600, title: 'Die langweilige Milliarde', text: 'Fast eine Milliarde Jahre lang ändern sich Klima und Leben nur langsam. Forscher nennen diese Zeit scherzhaft „die langweilige Milliarde“.' },
  { id: 'algae', ma: milestoneMa('chloroplasten'), title: 'Die ersten Algen', text: 'Eine Zelle verschluckt ein Cyanobakterium, ohne es zu verdauen. Daraus wird der Chloroplast: Jetzt betreiben auch Algen Photosynthese.' },
  { id: 'sex', ma: milestoneMa('sex_repro'), title: 'Sexuelle Fortpflanzung', text: 'Zwei Lebewesen mischen ihr Erbgut. Neues entsteht jetzt viel schneller.' },
  { id: 'rodinia', ma: 1000, title: 'Superkontinent Rodinia', text: 'Fast alle Landmassen schließen sich zu einem riesigen Kontinent zusammen.' },
  { id: 'multicellular', ma: milestoneMa('vielzeller'), title: 'Die ersten Vielzeller', text: 'Zellen schließen sich zusammen und teilen sich die Arbeit.' },
  { id: 'snowball', ma: 720, title: 'Schneeball Erde', text: 'Die Erde friert fast vollständig zu. Das Eis reicht vermutlich bis zum Äquator.' },
  { id: 'animals', ma: milestoneMa('erste_tiere'), title: 'Die ersten Tiere', text: 'Wahrscheinlich sind es schwammartige Wesen am Meeresboden.' },
  // Phanerozoikum
  { id: 'cambrian', ma: 530, title: 'Kambrische Explosion', text: 'In kurzer Zeit erscheinen fast alle großen Tiergruppen.', image: bild('anomalocaris-canadensis.jpg'), imageCredit: 'Claire H. from New York City, USA · CC BY-SA 2.0 · Wikimedia Commons', imageSource: 'https://commons.wikimedia.org/wiki/File:Anomalocaris_canadensis.jpg' },
  { id: 'land', ma: milestoneMa('tetrapoden'), title: 'Fische gehen an Land', text: 'Aus Fischen mit kräftigen Flossen werden die ersten Vierbeiner.', ...picture('tiktaalik') },
  { id: 'dying', ma: extinctionMa('b_permian_triassic'), extinction: true, title: 'Das große Sterben', text: 'Das größte Massenaussterben aller Zeiten: Bis zu 96 % der Meeresarten sterben aus, auch die letzten Trilobiten.', ...picture('trilobites') },
  { id: 'birds', ma: 150, title: 'Dinosaurier lernen fliegen', text: 'Der Urvogel Archaeopteryx hat schon Federn, aber noch Zähne im Schnabel.', ...picture('archaeopteryx') },
  { id: 'dinos', ma: extinctionMa('b_cretaceous_paleogene'), extinction: true, title: 'Das Ende der Dinosaurier', text: 'Ein Asteroid beendet die Zeit der großen Dinosaurier. Danach übernehmen die Säugetiere.', ...picture('trex') },
  { id: 'humans', ma: 0.3, precision: 's', title: 'Der moderne Mensch', text: 'Seit rund 300.000 Jahren gibt es uns. Das sind keine sechs Sekunden.' },
].map((e) => ({ ...e, at: secondsAt(e.ma) }));

// Ereignis, auf das der Zeiger gerade zeigt (höchstens 25 Minuten entfernt), sonst null
export function eventAt(time) {
  const nearest = EVENTS.reduce((a, b) => (Math.abs(b.at - time) < Math.abs(a.at - time) ? b : a));
  return Math.abs(nearest.at - time) <= 25 * MINUTE ? nearest : null;
}

// Beim ersten Besuch startet die Einführung von selbst; danach liegt sie im Profil.
const SEEN_KEY = 'geozeit_intro';
export const introSeen = () => readJson(SEEN_KEY, false) === true;
export const markIntroSeen = () => writeJson(SEEN_KEY, true);
