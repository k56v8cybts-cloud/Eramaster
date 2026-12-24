import React, { useRef } from 'react';
import { getByLevel } from '@/lib/geoUtils';
import { clockText, DAY, HOUR, MINUTE, secondsAt } from '@/lib/introData';

// Zifferblatt wie bei einer echten Uhr: 12 Stunden je Umdrehung. An einem Erdgeschichte-Tag läuft
// der Stundenzeiger also zweimal herum, der Minutenzeiger 24-mal. Der Ring außen zeigt die Äonen
// der laufenden Runde: AM (0 bis 12 Uhr) oder PM (12 bis 24 Uhr).
//   time       Zeigerstellung in Sekunden seit Mitternacht
//   onTurn     macht die Zeiger drehbar (Stundenzeiger grob, Minutenzeiger fein); onRelease beim Loslassen
//   guess      Schätzung: gestrichelter Zeiger und Bogen bis zur Lösung
//   markers    [{ id, at, active?, seen? }] kleine Punkte auf dem Ring
//   highlight  hebt das Äon unter dem Zeiger hervor, statt den Ring bis zum Zeiger zu füllen

const TURN = 12 * HOUR;
const EONS = getByLevel('eon').map((e) => ({ id: e.id, color: e.color, from: secondsAt(e.start_ma), to: secondsAt(e.end_ma) }));
const R = 140; // Mitte des Äonen-Rings
const RING = 20;
const HOUR_HAND = 66;
const MINUTE_HAND = 112;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const roundOf = (s) => (s < TURN ? 0 : 1);
const point = (seconds, r, period = TURN) => {
  const a = ((seconds % period) / period) * 2 * Math.PI;
  return [Math.sin(a) * r, -Math.cos(a) * r];
};
const arc = (from, to, r) => {
  if (to - from >= TURN - 1) return `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`; // ganze Runde
  const [x1, y1] = point(from, r);
  const [x2, y2] = point(to, r);
  return `M${x1} ${y1}A${r} ${r} 0 ${to - from > TURN / 2 ? 1 : 0} 1 ${x2} ${y2}`;
};
const wrap = (turns) => turns - Math.round(turns); // kürzester Weg, -½ bis +½ Umdrehung

// Drehen mit Finger oder Maus. Außen am Minutenzeiger angefasst: fein (eine Runde = 1 Stunde),
// sonst am Stundenzeiger (eine Runde = 12 Stunden). Ein Tipp aufs Blatt setzt den Stundenzeiger
// in der laufenden Runde dorthin. Bei 0 und 24 Uhr hält der Zeiger an.
function useTurning({ time, onTurn, onRelease }) {
  const drag = useRef(null); // { raw, last, period }
  if (!onTurn) return {};

  const polar = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    return { r: Math.hypot(x, y) / (Math.min(box.width, box.height) / 2), a: (Math.atan2(x, -y) / (2 * Math.PI) + 1) % 1 };
  };
  const turn = () => onTurn(clamp(Math.round(drag.current.raw / MINUTE) * MINUTE, 0, DAY));
  const end = () => { if (drag.current) { drag.current = null; onRelease?.(); } };
  return {
    onPointerDown: (e) => {
      const { r, a } = polar(e);
      if (r < 0.12) return; // in der Mitte ist die Richtung beliebig
      e.currentTarget.setPointerCapture(e.pointerId);
      if (r >= 0.55 && Math.abs(wrap(a - (time % HOUR) / HOUR)) < 0.05) {
        drag.current = { raw: time, last: a, period: HOUR };
      } else if (Math.abs(wrap(a - (time % TURN) / TURN)) < 0.07) {
        drag.current = { raw: time, last: a, period: TURN };
      } else {
        drag.current = { raw: roundOf(time) * TURN + a * TURN, last: a, period: TURN };
        turn();
      }
    },
    onPointerMove: (e) => {
      if (!drag.current) return;
      const { r, a } = polar(e);
      if (r < 0.12) return;
      const { raw, last, period } = drag.current;
      drag.current = { raw: clamp(raw + wrap(a - last) * period, -TURN / 2, DAY + TURN / 2), last: a, period };
      turn();
    },
    onPointerUp: end,
    onPointerCancel: end,
    onKeyDown: (e) => {
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 60, PageDown: -60 }[e.key];
      if (!step) return;
      e.preventDefault();
      onTurn(clamp(Math.round(time / MINUTE + step) * MINUTE, 0, DAY));
    },
    role: 'slider',
    tabIndex: 0,
    'aria-label': 'Uhrzeit einstellen',
    'aria-valuemin': 0,
    'aria-valuemax': DAY / MINUTE,
    'aria-valuenow': Math.round(time / MINUTE),
    'aria-valuetext': `${clockText(time)} Uhr`,
  };
}

export default function DayClock({ time, onTurn, onRelease, guess = null, markers = [], highlight = false, className = '' }) {
  const turning = useTurning({ time, onTurn, onRelease });
  const round = roundOf(time);
  const start = round * TURN;
  const segments = EONS.map((e) => ({ ...e, from: Math.max(e.from, start), to: Math.min(e.to, start + TURN) })).filter((e) => e.to > e.from);
  const current = EONS.find((e) => time >= e.from && (time < e.to || e.to >= DAY));
  const [hx, hy] = point(time, HOUR_HAND);
  const [mx, my] = point(time, MINUTE_HAND, HOUR);
  const [gx, gy] = point(guess ?? 0, HOUR_HAND);

  return (
    <svg viewBox="-160 -160 320 320" {...turning} aria-hidden={onTurn ? undefined : true}
      className={`group block aspect-square outline-none ${onTurn ? 'cursor-grab touch-none active:cursor-grabbing' : ''} ${className}`}>
      <circle r="159" fill="#12151f" />
      <circle r="157" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="4" className="opacity-0 group-focus-visible:opacity-100" />

      {segments.map((e) => (highlight ? (
        <path key={e.id} d={arc(e.from, e.to, R)} fill="none" stroke={e.color} strokeWidth={e.id === current.id ? RING + 6 : RING}
          strokeOpacity={e.id === current.id ? 1 : 0.3} style={{ transition: 'stroke-opacity 0.3s, stroke-width 0.3s' }} />
      ) : (
        <g key={e.id} fill="none" stroke={e.color} strokeWidth={RING}>
          <path d={arc(e.from, e.to, R)} strokeOpacity="0.25" />
          {time > e.from && <path d={arc(e.from, Math.min(e.to, time), R)} />}
        </g>
      )))}

      {Array.from({ length: 60 }, (_, i) => {
        const hour = i % 5 === 0;
        const [x1, y1] = point(i * 60, 125, HOUR);
        const [x2, y2] = point(i * 60, hour ? 114 : 120, HOUR);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={hour ? 0.8 : 0.3} strokeWidth={hour ? 2.5 : 1.2} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const h = i || 12;
        const main = h % 3 === 0;
        const [x, y] = point(h * HOUR, 96);
        return (
          <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#fff" fillOpacity={main ? 0.95 : 0.55}
            fontSize={main ? 26 : 17} fontWeight={main ? 700 : 600} className="select-none">{h}</text>
        );
      })}
      <text y="50" textAnchor="middle" dominantBaseline="central" fill="#fff" fillOpacity="0.6" fontSize="16" fontWeight="700" letterSpacing="1" className="select-none">
        {round === 0 ? 'AM' : 'PM'}
      </text>

      {guess !== null && (
        <g stroke="#fbbf24" fill="none">
          <path d={arc(Math.min(guess, time), Math.max(guess, time), 74)} strokeWidth="5" strokeOpacity="0.9" />
          <line x2={gx} y2={gy} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 11" />
        </g>
      )}
      <line x2={mx} y2={my} stroke="#fff" strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round" />
      <line x2={hx} y2={hy} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
      {onTurn && <circle cx={hx} cy={hy} r="12" fill="#fff" stroke="#12151f" strokeWidth="3" />}
      <circle r="8" fill="#fff" />

      {markers.filter((m) => roundOf(m.at) === round).sort((a, b) => Boolean(a.active) - Boolean(b.active)).map((m) => {
        const [x, y] = point(m.at, R);
        return (
          <circle key={m.id} cx={x} cy={y} r={m.active ? 11 : 5} fill={m.active || m.seen ? '#fbbf24' : '#fff'} stroke="#12151f" strokeWidth={m.active ? 3 : 2}
            style={{ transition: 'r 0.2s ease-out, fill 0.2s' }} />
        );
      })}
    </svg>
  );
}
