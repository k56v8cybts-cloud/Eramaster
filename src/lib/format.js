// Deutsche Zeitangaben. Eingabe immer in Ma (Millionen Jahre vor heute).

// Zahl und Einheit: ["4,6", "Mrd. "], ["252", "Mio. "], ["400.000", ""]
function parts(ma) {
  if (ma >= 1000) return [(ma / 1000).toLocaleString('de-DE', { maximumFractionDigits: 2 }), 'Mrd. '];
  if (ma < 1) return [Math.round(ma * 1_000_000).toLocaleString('de-DE'), ''];
  return [ma.toLocaleString('de-DE', { maximumFractionDigits: ma < 10 ? 1 : 0 }), 'Mio. '];
}

// "vor 252 Mio. Jahren", "vor 252 bis 201 Mio. Jahren", "vor 2,6 Mio. Jahren bis heute"
export function ago(start, end = start) {
  const [a, unitA] = parts(start);
  if (start === end) return `vor ${a} ${unitA}Jahren`;
  if (end === 0) return `vor ${a} ${unitA}Jahren bis heute`;
  const [b, unitB] = parts(end);
  return `vor ${a}${unitA === unitB ? '' : ` ${unitA.trim()}`} bis ${b} ${unitB}Jahren`;
}

// Ausgeschrieben für „Was ist älter?":
// "vor etwa 145 Millionen Jahren", "von vor etwa 145 Millionen Jahren bis vor etwa 66 Millionen Jahren"
export function agoInWords(start, end = start) {
  const point = (ma) => {
    if (ma < 1) return `vor etwa ${Math.round(ma * 1_000_000).toLocaleString('de-DE')} Jahren`;
    return `vor etwa ${ma.toLocaleString('de-DE', { maximumFractionDigits: ma >= 100 ? 0 : 1 })} Millionen Jahren`;
  };
  if (start === end) return point(start);
  return `von ${point(start)} bis ${end === 0 ? 'heute' : point(end)}`;
}

// Kurzform für Lineal und Ränder: "250 Ma", "1,2 Ga"
export function shortAge(ma) {
  if (ma >= 1000) return `${(ma / 1000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} Ga`;
  return `${Math.round(ma)} Ma`;
}
