// Darstellung aller Zeitstrahlen: kompakt (gleich große Felder) oder im echten Maßstab,
// bei dem eine Bildschirmhöhe immer MA_PER_SCREEN Millionen Jahren entspricht.
// Die Wahl gilt überall und bleibt gespeichert (localStorage "geozeit_massstab").

import { useLayoutEffect, useRef, useState } from 'react';
import { readJson, writeJson } from './storage';

export const MA_PER_SCREEN = 100;
const KEY = 'geozeit_massstab';

export const isRelative = () => readJson(KEY, false) === true;
export const saveRelative = (on) => writeJson(KEY, on);

// Für scrollbare Spielfelder: px = Pixel je Million Jahre, 0 = kompakt.
// Beim Umschalten bleibt dieselbe Zeit in der Bildschirmmitte; dafür tragen die Zeilen
// data-span="Beginn Ende" (in Ma).
export function useTimeScale(scrollRef) {
  const [px, setPx] = useState(0);
  const anchor = useRef(null);

  useLayoutEffect(() => {
    const measure = () => scrollRef.current.clientHeight / MA_PER_SCREEN;
    if (isRelative()) setPx(measure());
    const onResize = () => setPx((p) => {
      if (!p || !scrollRef.current) return p;
      anchor.current = readAnchor(scrollRef.current);
      return measure();
    });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [scrollRef]);

  useLayoutEffect(() => {
    if (anchor.current) restoreAnchor(scrollRef.current, anchor.current);
    anchor.current = null;
  }, [px, scrollRef]);

  const setRelative = (on) => {
    saveRelative(on);
    anchor.current = readAnchor(scrollRef.current);
    setPx(on ? scrollRef.current.clientHeight / MA_PER_SCREEN : 0);
  };
  return { px, relative: px > 0, setRelative };
}

const spans = (el) => [...el.querySelectorAll('[data-span]')].map((row) => {
  const [start, end] = row.dataset.span.split(' ').map(Number);
  return { start, end, rect: row.getBoundingClientRect() };
});
const middle = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };

// Welche Zeit steht gerade in der Mitte? (null ganz oben: dort bleibt „heute" oben)
function readAnchor(el) {
  if (el.scrollTop < 2) return null;
  const y = middle(el);
  const row = spans(el).find(({ rect }) => rect.bottom >= y);
  return row ? row.end + (row.start - row.end) * Math.max(0, (y - row.rect.top) / row.rect.height) : null;
}

function restoreAnchor(el, ma) {
  const row = spans(el).find(({ start }) => ma <= start);
  if (!row) return;
  const y = row.rect.top + row.rect.height * ((ma - row.end) / (row.start - row.end));
  el.scrollTop += y - middle(el);
}
