/**
 * The leaderboard screens' words and small state (queue item 41, design 4.3, 4.4, 5.7): call signs, places, row
 * results, the day's setup and the Daily panel's "Counts for the leaderboard" switch.
 */
import { signal } from '@preact/signals';
import type { AgeId } from '@/contracts';
import { CALL_SIGN_FIRST, type Content } from '@/content';
import { modifierNameKey } from '@/content/keys';
import type { Translate } from '../../components/kit';
import { formatClock, formatInt } from '../../components/format';
import type { BoardDay, BoardRowView, BoardUi, CallSign, RunChance } from './types';

/** The sim's tick (core TICK_MS); a row's end tick reads as the battle clock. */
const TICK_MS = 50;

/**
 * Whether the leaderboard shows at all (the Progress card, the Settings panel): once runs are open, or for a player
 * who has joined (their call sign stays reachable). A closed board with nothing to do on it is not shown (BOARD-SLOTS-3).
 */
export function boardShown(board: BoardUi | null | undefined): board is BoardUi {
  return !!board && (board.runsOpen() || board.state.value.joined !== null);
}

/** The Daily panel's switch (design 4.1): on by default, off for a warm-up. Kept for the session only. */
export const boardCounts = signal(true);

/** The age a call sign's first word belongs to (its emblem on the row). */
export function signAge(sign: Pick<CallSign, 'a'>): AgeId | null {
  return Object.hasOwn(CALL_SIGN_FIRST, sign.a) ? (CALL_SIGN_FIRST[sign.a] as AgeId) : null;
}

/** "Flint Marmot 27" in the viewer's language (the server stores word ids). */
export function signText(sign: CallSign | { a: string; b: string; n?: number }, t: Translate): string {
  const words = `${t(`callSign.first.${sign.a}`)} ${t(`callSign.second.${sign.b}`)}`;
  return sign.n !== undefined && sign.n > 0 ? `${words} ${sign.n}` : words;
}

/** "1st", "22nd", "134th" with the locale's ordinal rules. */
export function ordinal(n: number, t: Translate, locale: string): string {
  let rule = 'other';
  try {
    rule = new Intl.PluralRules(locale, { type: 'ordinal' }).select(n);
  } catch {
    /* an unknown locale reads "other" */
  }
  return t(ORDINAL_KEYS[rule] ?? 'ui.board.ordinal.other', { n: formatInt(n, locale) });
}

/** English's ordinal forms; a language with other forms ("zero", "many") falls back to "other". */
const ORDINAL_KEYS: Readonly<Record<string, string>> = {
  one: 'ui.board.ordinal.one',
  two: 'ui.board.ordinal.two',
  few: 'ui.board.ordinal.few',
  other: 'ui.board.ordinal.other',
};

/** A row's result in words: "Won 9:00 · Base 40%" or "Enemy base 30%"; a season row its days. */
export function rowResult(row: BoardRowView, t: Translate, locale: string): string {
  if (row.days !== undefined) return t('ui.board.days', { n: formatInt(row.days, locale) });
  if (row.r === 'w') return t('ui.board.won', { time: formatClock((row.tick ?? 0) * TICK_MS), pct: formatInt(row.base ?? 0, locale) });
  if (row.r) return t('ui.board.notWon', { pct: formatInt(row.foe ?? 0, locale) });
  return '';
}

/** A General's name from its id (both boards' AI General and Today's army). */
export function generalName(content: Content, id: string, t: Translate): string {
  const g = (content.generals.list as Record<string, { nameKey: string } | undefined>)[id];
  return g ? t(g.nameKey) : id;
}

/** "Saturday 14 March" for a date key, read as a calendar day (no time zone shifts it). */
export function dayLabel(date: string, locale: string): string {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
  } catch {
    return date;
  }
}

/** "March 2027" for a season key. */
export function monthLabel(month: string, locale: string): string {
  const [y, m] = month.split('-').map(Number) as [number, number];
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  } catch {
    return month;
  }
}

/** The day's setup lines: the AI General, Today's army and the modifier. */
export function dayLines(day: BoardDay, content: Content, t: Translate): { opponent: string; army: string; modifier: string } {
  return {
    opponent: day.opponent ? generalName(content, day.opponent, t) : '',
    army: day.army ? t('ui.board.army', { general: generalName(content, day.army, t) }) : '',
    modifier: day.modifier ? t(modifierNameKey(day.modifier)) : '',
  };
}

/** How long ago a copy was fetched, in calm words ("Updated 3 min ago"). */
export function ageText(fetchedAt: number, now: number, t: Translate, locale: string): string {
  const min = Math.max(0, Math.floor((now - fetchedAt) / 60_000));
  if (min < 1) return t('ui.board.updatedNow');
  if (min < 60) return t('ui.board.updatedMin', { n: formatInt(min, locale) });
  return t('ui.board.updatedHours', { n: formatInt(Math.floor(min / 60), locale) });
}

/** The Daily panel's one line about the next run, or null when nothing needs saying. */
export function chanceLine(c: RunChance, counts: boolean, t: Translate, o: { resetsAt?: number; locale: string }): { key: string; text: string; tone: 'go' | 'calm' } | null {
  if (c.kind === 'counts') {
    if (!counts) return { key: 'warmUp', text: t('ui.board.warmUp'), tone: 'calm' };
    return c.oneMore ? { key: 'oneMore', text: t('ui.board.oneMore'), tone: 'go' } : { key: 'rules', text: t('ui.board.runRules'), tone: 'go' };
  }
  if (c.kind === 'done') return { key: 'done', text: t('ui.board.practice'), tone: 'calm' };
  switch (c.why) {
    case 'slots':
      return { key: 'slots', text: t('ui.board.opensAt', { unlock: t('army.fortSlot.locked') }), tone: 'calm' };
    case 'offline':
      return { key: 'offline', text: t('ui.board.offline'), tone: 'calm' };
    case 'full': {
      const time = o.resetsAt ? new Intl.DateTimeFormat(o.locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(o.resetsAt)) : '';
      return { key: 'full', text: t('ui.board.full', { time }), tone: 'calm' };
    }
    case 'update':
      return { key: 'update', text: t('ui.board.update'), tone: 'calm' };
    default:
      return null;
  }
}
