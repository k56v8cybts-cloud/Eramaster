import GEO_DATA from './geoData';

export const LEVEL_LABEL = { eon: 'Äon', era: 'Ära', period: 'Periode' };

export const getByLevel = (level) => GEO_DATA.filter((d) => d.level === level);
export const getChildren = (parentId) => GEO_DATA.filter((d) => d.parent === parentId);
export const getById = (id) => GEO_DATA.find((d) => d.id === id);

const youngestFirst = (a, b) => a.end_ma - b.end_ma;

// Verschachtelte Zeitskala, jüngste Einheit zuerst: Äon → eras → periods
export function buildTimeline() {
  return getByLevel('eon').sort(youngestFirst).map((eon) => ({
    ...eon,
    eras: getChildren(eon.id).sort(youngestFirst).map((era) => ({
      ...era,
      periods: getChildren(era.id).sort(youngestFirst),
    })),
  }));
}

// Feinste Einheiten (Periode, sonst Ära, sonst Äon) als flache Liste, jüngste zuerst
export const LEAF_ROWS = buildTimeline().flatMap((eon) => (eon.eras.length === 0
  ? [{ unit: eon, eon, era: null }]
  : eon.eras.flatMap((era) => (era.periods.length === 0
    ? [{ unit: era, eon, era }]
    : era.periods.map((period) => ({ unit: period, eon, era }))))));

// Feinste Einheit zu einem Alter; auf einer Grenze zählt die jüngere
export function leafAt(ma) {
  return LEAF_ROWS.find(({ unit }) => ma <= unit.start_ma && ma >= unit.end_ma)?.unit || null;
}

// Lesbare Textfarbe auf einer Schichtfarbe
export function contrastColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.55 ? '#1a1a2e' : '#ffffff';
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
