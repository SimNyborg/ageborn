/**
 * Fitting a tray card's name (ui-plan 3.3 "a long name wraps to two lines or scales down to 11 px, never ellipsis";
 * item 55, T-U8): the name keeps its letters' shape. It wraps between words, shrinks evenly (never only sideways) down
 * to the 11 px floor, and at the floor a word wider than the card breaks once with a hyphen at a syllable-like joint
 * ("Long-bowman", "Sharp-shooter"). A name that still needs more than two lines is not drawn on the card at all; the
 * card's label and its long-press tip still name it.
 *
 * The tray never mixes named and nameless cards (the orchestrator's decision, item 55 job 6): at a card width where
 * any name a tray can hold would be hidden, no card shows its name (`trayNamesOff` in `Tray.tsx`), as the genre's
 * battle cards show only the portrait and the cost. Every name that cannot fit the tightest tray at 844 x 390 (seven
 * troops, both powers and the Fort button: a 43 px name box at the 11 px floor) carries a short tray name
 * (`hud.trayName.<id>`, the name with a word dropped), so 844 x 390 and up show names with every deck
 * (`test/trayNames.test.ts` walks every troop; REVIEW job 10); the narrower cards of 800 x 360 and 667 x 375 show none.
 */

/** Width of `text` at `px` CSS px in the name's face and weight. */
export type MeasureText = (text: string, px: number) => number;

export interface NameFit {
  /** Font size in CSS px. */
  px: number;
  /** The lines to draw, top to bottom (a broken word ends its first line with a hyphen). */
  lines: string[];
  /** True when no size from `base` down to `floor` fits the name in `maxLines` lines. */
  hidden: boolean;
}

const VOWELS = new Set('aeiouyAEIOUY');
/** Letter pairs that are one sound, so a break between them reads wrong ("Sear-chlight"). */
const DIGRAPHS = new Set(['ch', 'sh', 'th', 'ph', 'gh', 'ck', 'wh', 'qu', 'ng']);
/** Pairs that start a syllable together, so a word breaks before them, not inside ("Para-troopers", "Fire-starter"). */
const ONSETS = new Set(['bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'sc', 'sk', 'sl', 'sm', 'sn', 'sp', 'st', 'sw', 'tr', 'tw', 'wr']);
/** Digraphs that start a syllable too, so a word may break before them after a vowel ("Ele-phant"); not "ng" or "ck". */
const ONSET_DIGRAPHS = new Set(['ch', 'sh', 'th', 'ph', 'wh']);

/**
 * Where a word may break, best first: after an existing hyphen; then before the agent suffix "-eer" when a stem of
 * seven letters or more ends in a consonant, so the stem stays whole ("Javelin|eer", never "Jave|lineer"; REVIEW job 8;
 * a short stem keeps the syllable rule: "Engi|neer", "Volun|teer"); then between two consonants that are neither one
 * sound nor a syllable's start ("Long|bowman", "Sharp|shooter", "Watch|towers"); then after a vowel, before a
 * syllable's start ("Para|troopers", "Ele|phant") or a lone consonant ("Pala|din"). Among equals, the break nearest
 * the middle.
 * Each part keeps three letters or more.
 */
export function breakPoints(word: string): number[] {
  const n = word.length;
  const lower = word.toLowerCase();
  const cons = (c: string | undefined): boolean => c !== undefined && /[a-z]/.test(c) && !VOWELS.has(c);
  const vowel = (c: string | undefined): boolean => c !== undefined && VOWELS.has(c);
  const scored: { i: number; score: number }[] = [];
  if (n - 3 >= 7 && lower.endsWith('eer') && cons(lower[n - 4])) scored.push({ i: n - 3, score: 50 });
  for (let i = 3; i <= n - 3; i++) {
    const a = lower[i - 1];
    const b = lower[i];
    const c = lower[i + 1];
    const pair = `${a}${b}`;
    let rank: number;
    if (a === '-') rank = 0;
    else if (cons(a) && cons(b) && !DIGRAPHS.has(pair) && !ONSETS.has(pair)) rank = 1;
    else if (vowel(a) && cons(b) && ((cons(c) && (ONSETS.has(`${b}${c}`) || ONSET_DIGRAPHS.has(`${b}${c}`))) || vowel(c))) rank = 2;
    else continue;
    // the second part should start like a syllable: not with two consonants that never start one ("Cros-sbow")
    const awkward = cons(b) && cons(c) && !ONSETS.has(`${b}${c}`) && !DIGRAPHS.has(`${b}${c}`) ? 50 : 0;
    scored.push({ i, score: rank * 100 + awkward + Math.abs(n / 2 - i) });
  }
  return scored.sort((x, y) => x.score - y.score).map((x) => x.i);
}

/** Splits `word` at its best break whose two parts both fit (the first with its hyphen), or null. */
export function splitWord(word: string, fits: (part: string) => boolean): [string, string] | null {
  for (const i of breakPoints(word)) {
    const head = word.slice(0, i);
    const left = head.endsWith('-') ? head : `${head}-`;
    const right = word.slice(i);
    if (fits(left) && fits(right)) return [left, right];
  }
  return null;
}

/** Greedy lines for `words` at one size; a word wider than `avail` breaks only when `hyphenate`. Null: cannot fit. */
function pack(words: readonly string[], fits: (s: string) => boolean, hyphenate: boolean): string[] | null {
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!fits(w)) {
      if (!hyphenate) return null;
      const parts = splitWord(w, fits);
      if (!parts) return null;
      if (cur) lines.push(cur);
      lines.push(parts[0]);
      cur = parts[1];
      continue;
    }
    const joined = cur ? `${cur} ${w}` : w;
    if (fits(joined)) cur = joined;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * The largest size from `base` down to `floor` at which `name` fits `avail` px in at most `maxLines` lines: first
 * whole words at `base`, then the even shrink that makes the widest word fit, then the floor with a hyphen where a
 * word still does not fit.
 */
export function fitCardName(name: string, measure: MeasureText, avail: number, base: number, floor = 11, maxLines = 2): NameFit {
  const words = name.split(' ').filter(Boolean);
  if (words.length === 0 || avail <= 0) return { px: base, lines: words, hidden: words.length > 0 };
  const sizes = [base];
  if (base > floor) {
    const widest = Math.max(...words.map((w) => measure(w, base)));
    const shrink = Math.floor(((base * avail) / widest) * 2) / 2;
    if (shrink < base && shrink > floor) sizes.push(shrink);
    sizes.push(floor);
  }
  for (const px of sizes) {
    const lines = pack(words, (s) => measure(s, px) <= avail, px === floor);
    if (lines && lines.length <= maxLines) return { px, lines, hidden: false };
  }
  return { px: floor, lines: words, hidden: true };
}

/** A troop's tray name: its name, and the shorter one the tray may use instead (`hud.trayName.<id>`). */
export function trayNames(t: (key: string) => string, u: { id: string; nameKey: string }): [string, string | null] {
  const shortKey = `hud.trayName.${u.id}`;
  const short = t(shortKey);
  return [t(u.nameKey), short && short !== shortKey ? short : null];
}

/** The name as the tray draws it: the full name where it fits in two lines, else its short name, else none. */
export function fitTrayName(names: [string, string | null], measure: MeasureText, avail: number, base: number): NameFit {
  const full = fitCardName(names[0], measure, avail, base);
  return full.hidden && names[1] ? fitCardName(names[1], measure, avail, base) : full;
}

/** The troops a tray can hold (summons, levies, forts and hidden cards left out). */
export interface TrayTroop {
  id: string;
  nameKey: string;
  hidden?: boolean;
  summon?: unknown;
  levy?: unknown;
  fort?: unknown;
}

/** The ids of the troops a tray can hold whose tray name cannot fit `avail` px from `base` down to the 11 px floor. */
export function trayNamesHidden(units: readonly TrayTroop[], t: (key: string) => string, measure: MeasureText, avail: number, base: number): string[] {
  return units.filter((u) => !u.hidden && !u.summon && !u.levy && !u.fort && fitTrayName(trayNames(t, u), measure, avail, base).hidden).map((u) => u.id);
}
