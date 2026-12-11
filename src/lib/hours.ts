import type { Bengkel } from './db';

const WIB_OFFSET_MS = 7 * 3600 * 1000;
const DAY_SEC = 86400;
const NBSP = String.fromCharCode(160);

export type Timing = {
  open: boolean | null;
  closeInSec: number | null;
  opensInSec: number | null;
  opensToday: boolean;
  spanSec: number | null;
  elapsedSec: number | null;
};

const UNKNOWN: Timing = {
  open: null,
  closeInSec: null,
  opensInSec: null,
  opensToday: false,
  spanSec: null,
  elapsedSec: null,
};

export function secondsOfDayWib(ms: number) {
  return Math.floor((((ms + WIB_OFFSET_MS) % (DAY_SEC * 1000)) + DAY_SEC * 1000) % (DAY_SEC * 1000) / 1000);
}

export function wibDate(ms: number) {
  const shifted = new Date(ms + WIB_OFFSET_MS);
  return {
    day: shifted.getUTCDay(),
    date: shifted.getUTCDate(),
    month: shifted.getUTCMonth(),
    year: shifted.getUTCFullYear(),
  };
}

export function clockSeconds(clock: string | null | undefined) {
  if (!clock) return null;
  const [h, m] = clock.split('.').map(Number);
  if (!Number.isFinite(h)) return null;
  return h * 3600 + (m || 0) * 60;
}

export function timingOf(shop: Bengkel, ms: number): Timing {
  const from = clockSeconds(shop.opens);
  const to = clockSeconds(shop.closes);
  if (from === null || to === null || from === to) return UNKNOWN;
  const sec = secondsOfDayWib(ms);
  const overnight = to < from;
  const open = overnight ? sec >= from || sec < to : sec >= from && sec < to;
  const span = overnight ? DAY_SEC - from + to : to - from;
  if (open) {
    const since = sec >= from ? sec - from : DAY_SEC - from + sec;
    return { open, closeInSec: span - since, opensInSec: null, opensToday: false, spanSec: span, elapsedSec: since };
  }
  const opensToday = sec < from;
  const wait = opensToday ? from - sec : DAY_SEC - sec + from;
  return { open, closeInSec: null, opensInSec: wait, opensToday, spanSec: span, elapsedSec: null };
}

export function clockText(ms: number, withSeconds = false) {
  const sec = secondsOfDayWib(ms);
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return withSeconds ? `${h}.${m}.${s}` : `${h}.${m}`;
}

export function leftText(sec: number) {
  const mins = Math.ceil(sec / 60);
  if (mins < 1) return `kurang dari 1${NBSP}menit`;
  if (mins < 60) return `${mins}${NBSP}menit`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}${NBSP}jam` : `${h}${NBSP}jam ${m}${NBSP}menit`;
}

export function countdown(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${m}:${r}` : `${m}:${r}`;
}
