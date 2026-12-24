/**
 * Dates (item 41 design 4.5, 4.6). A Daily date is a `YYYY-MM-DD` game day that starts at 04:00 local time. A date is
 * open from its 04:00 at UTC+14 to its end (the next day's 04:00) at UTC−12: from 14:00 UTC the day before to 16:00 UTC
 * the day after. Seasons are calendar months of the date key.
 */
const DAY = 86_400_000;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Ms at 00:00 UTC of a date key, or null for anything that is not a real date. */
export function dateStartUtc(date: string): number | null {
  const m = DATE_RE.exec(date);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return new Date(t).toISOString().slice(0, 10) === date ? t : null;
}

export function dateOf(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** The open window of a date: [opens, closes) in ms (4.6). */
export function openWindow(date: string): { opens: number; closes: number } | null {
  const t = dateStartUtc(date);
  if (t === null) return null;
  // 04:00 at UTC+14 is 14:00 UTC the day before; 04:00 the next day at UTC−12 is 16:00 UTC the day after
  return { opens: t - 10 * 3_600_000, closes: t + DAY + 16 * 3_600_000 };
}

export function isOpen(date: string, now: number): boolean {
  const w = openWindow(date);
  return w !== null && now >= w.opens && now < w.closes;
}

/** The dates open at `now` (two or three). */
export function openDates(now: number): string[] {
  const today = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
  return [-1, 0, 1].map((d) => dateOf(today + d * DAY)).filter((d) => isOpen(d, now));
}

/** Day boards a reader may open: the open dates and a few days back (the board stays readable after it closes). */
export function readableDate(date: string, now: number, daysBack: number): boolean {
  const t = dateStartUtc(date);
  if (t === null) return false;
  const w = openWindow(date) as { opens: number; closes: number };
  return now >= w.opens && now < w.closes + daysBack * DAY;
}

/** `YYYY-MM` of a date key. */
export function seasonOf(date: string): string {
  return date.slice(0, 7);
}

export function validSeason(key: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(key);
}

/** The season before `key`. */
export function previousSeason(key: string): string {
  const [y, m] = key.split('-').map(Number) as [number, number];
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

/** When a season freezes: two days after its last date closes (4.5). */
export function seasonFreezeAt(key: string): number {
  const [y, m] = key.split('-').map(Number) as [number, number];
  const lastDate = dateOf(Date.UTC(y, m, 1) - DAY);
  return (openWindow(lastDate) as { closes: number }).closes + 2 * DAY;
}

/** The next 00:00 UTC after `now` (the free plan's daily reset). */
export function nextUtcMidnight(now: number): number {
  return (Math.floor(now / DAY) + 1) * DAY;
}

export function utcDay(now: number): string {
  return dateOf(now);
}
