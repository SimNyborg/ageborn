/**
 * The founder reward's save parts (queue item 35, design item35 7.2 and 7.4): the forgiving repair of
 * `SaveDoc.founder` and the device keepsake.
 *
 * - **Never erase.** A present but broken `founder` is repaired field by field instead of dropped, because dropping it
 *   would erase the status. Meta then raises the counts to what the save's owned looks prove (`settleFounder`).
 * - **The keepsake** (`ageborn.founder`) lives outside the two slots, so Settings › Reset progress (which removes only
 *   the slots, the backups and the replays) keeps it. A fresh save made after a reset or an unreadable save reads it
 *   and is a Founder again with the hands it had, and no Amber twice. It holds no personal data.
 *
 * Pure apart from the two storage helpers, which take the storage as an argument.
 */
import type { FounderSave } from '@/contracts';
import type { KeyValueStorage } from './storage';

/** The keepsake's storage key. Outside `SAVE_KEYS`, so `reset()` never removes it. */
export const FOUNDER_KEEPSAKE_KEY = 'ageborn.founder';

/** The device keepsake: what a fresh save needs to be the same Founder again. */
export interface FounderKeepsake {
  v: 1;
  since: number;
  hands: number;
  skin: FounderSave['skin'];
  amberPaid: number;
}

const isRecord = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x);
const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const count = (x: unknown, max = Number.MAX_SAFE_INTEGER): number | null => (typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max ? x : null);
const skinOf = (x: unknown): FounderSave['skin'] => (x === null || x === 'pending' || x === 'dust' || (typeof x === 'string' && x.length > 0) ? (x as FounderSave['skin']) : null);

/**
 * Repairs a stored `founder` value: undefined when there is none (or it is not an object, which nothing ever wrote),
 * otherwise a valid {@link FounderSave} with each broken field replaced (a bad `since` by the save's `createdAt`).
 */
export function repairFounder(raw: unknown, createdAt: number): FounderSave | undefined {
  if (!isRecord(raw)) return undefined;
  const since = finite(raw['since']) ? raw['since'] : createdAt;
  return {
    since,
    grantedAt: finite(raw['grantedAt']) ? raw['grantedAt'] : since,
    wins: count(raw['wins']) ?? 0,
    hands: count(raw['hands'], 3) ?? 0,
    skin: skinOf(raw['skin']),
    amberPaid: count(raw['amberPaid']) ?? 0,
  };
}

/** The keepsake of a Founder's state. */
export function keepsakeOf(f: FounderSave): FounderKeepsake {
  return { v: 1, since: f.since, hands: f.hands, skin: f.skin, amberPaid: f.amberPaid };
}

/** Parses a stored keepsake, or null when there is none or it cannot be read. */
export function parseKeepsake(text: string | null): FounderKeepsake | null {
  if (text === null) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw) || raw['v'] !== 1 || !finite(raw['since'])) return null;
  return { v: 1, since: raw['since'], hands: count(raw['hands'], 3) ?? 0, skin: skinOf(raw['skin']), amberPaid: count(raw['amberPaid']) ?? 0 };
}

/** Reads the device keepsake (null when there is none, it is broken or storage is unavailable). */
export function readKeepsake(storage: KeyValueStorage): FounderKeepsake | null {
  try {
    return parseKeepsake(storage.getItem(FOUNDER_KEEPSAKE_KEY));
  } catch {
    return null;
  }
}

/**
 * Writes the keepsake for a save's founder state, keeping the furthest state either one knows (a keepsake is never
 * lowered: the hands and the Amber paid only rise). Does nothing for a save that is not a Founder. Returns true when
 * it wrote.
 */
export function writeKeepsake(storage: KeyValueStorage, f: FounderSave | undefined): boolean {
  if (!f) return false;
  const old = readKeepsake(storage);
  const next = keepsakeOf(f);
  const merged: FounderKeepsake = old
    ? {
        v: 1,
        since: Math.min(old.since, next.since),
        hands: Math.max(old.hands, next.hands),
        skin: next.skin ?? old.skin,
        amberPaid: Math.max(old.amberPaid, next.amberPaid),
      }
    : next;
  if (old && JSON.stringify(old) === JSON.stringify(merged)) return false;
  try {
    storage.setItem(FOUNDER_KEEPSAKE_KEY, JSON.stringify(merged));
    return true;
  } catch {
    return false;
  }
}
