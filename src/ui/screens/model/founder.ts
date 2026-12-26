/**
 * The founder reward as the screens show it (queue item 35, design item35 6.4-6.6). Everything here reads only the
 * content and the save; nothing shows while the switch is off (`founderShown`), and a save that is not a Founder
 * sees nothing at all but the one line in Settings › About.
 *
 * The UI may not import meta (B2 layering), so the wall's progress and the skin pool are derived here from the
 * content the same way `meta/founder.ts` derives them; `founder.test.ts` in the screens' tests checks they agree.
 */
import type { Content } from '@/content/types';
import type { FounderSave, SaveDoc, SkinId } from '@/contracts';
import { isReleased } from '@/content/release';

/** The flag of the one-time welcome card (meta's `FOUNDER_NOTICE_FLAG`). */
export const FOUNDER_WELCOME_FLAG = 'notice.founder';

/** True when the founder switch is on (open or closed): the About line shows, and Founders see their wall. */
export function founderShown(content: Content): boolean {
  return content.founder.phase !== 'off' && content.founder.closesAt !== null;
}

/** The save's founder state when the screens may show it, else null. */
export function founderOf(s: Pick<SaveDoc, 'founder'>, content: Content): FounderSave | null {
  return founderShown(content) && s.founder ? s.founder : null;
}

/** The founder look ids (banner, frame, title). */
export function founderLooks(content: Content): { banner: string; frame: string; title: string } {
  return { banner: content.founder.banner.id, frame: content.founder.frame.id, title: content.founder.title.id };
}

export interface FounderWallView {
  hands: number;
  total: number;
  /** Counting wins still needed for the next hand (0 when the wall is full). */
  left: number;
  skinPending: boolean;
  /** The picked skin, when one was picked. */
  skin: SkinId | null;
}

export function founderWallView(f: FounderSave, content: Content): FounderWallView {
  const next = content.founder.hands[f.hands];
  const skin = f.skin !== null && f.skin !== 'pending' && f.skin !== 'dust' ? f.skin : null;
  return { hands: f.hands, total: content.founder.hands.length, left: next ? Math.max(0, next.wins - f.wins) : 0, skinPending: f.skin === 'pending', skin };
}

/** The skins the third hand offers: released Wardrobe skins of the pick's rarity the save does not own. */
export function founderSkinChoices(s: Pick<SaveDoc, 'skins'>, content: Content): SkinId[] {
  const owned = new Set(s.skins.owned);
  return content.order.skins.filter((id) => {
    const d = content.skins[id];
    return d !== undefined && d.rarity === content.founder.skinRarity && d.inCratePool && isReleased(content, id) && !owned.has(id);
  });
}

/**
 * The close date as the copy says it ("1 March 2027"): `closesAt` is the end of that day in UTC-12, so the day is
 * read in that zone (`Etc/GMT+12`; the IANA sign is reversed). Empty while no date is set.
 */
export function founderCloseDate(content: Content, locale: string): string {
  const at = content.founder.closesAt;
  if (at === null) return '';
  // No-break spaces keep the date on one line, so a narrow column never splits it as "March 1, / 2027".
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Etc/GMT+12' })
    .format(new Date(at))
    .replace(/\s/g, '\u00a0');
}

/** "March 2027": the month and year the save became a Founder (`since`, the save's start), in the player's zone. */
export function founderSince(f: FounderSave, locale: string): string {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(new Date(f.since));
}

/** True when the welcome card is due: a Founder whose flag is up, once Home has unlocked Customize. */
export function founderWelcomeDue(s: SaveDoc, content: Content, customizeOpen: boolean): boolean {
  return founderOf(s, content) !== null && s.flags[FOUNDER_WELCOME_FLAG] === true && customizeOpen;
}

/**
 * The frame the save wears as the avatar's ring: a Codex or service frame, or the founder frame while the switch is
 * on (it is not a `cosmetics.frames` row, so a lookup there alone would drop it). `'none'` otherwise.
 */
export function wornFrame(s: Pick<SaveDoc, 'profile' | 'founder'>, content: Content): string {
  const id = s.profile.frame;
  if (content.cosmetics.frames.some((f) => f.id === id)) return id;
  if (founderOf(s, content) !== null && id === content.founder.frame.id) return id;
  return 'none';
}

/** True when this title id is the Founder title (its ribbon has its own look, `ochre`). */
export function isFounderTitle(content: Content, id: string): boolean {
  return id === content.founder.title.id;
}

/** The founder looks this save owns and may wear (Customize's Special rows); none for a save that is not a Founder. */
export function founderSpecial(s: Pick<SaveDoc, 'founder' | 'cosmetics'>, content: Content): { banner: string | null; frame: string | null; title: string | null } {
  if (founderOf(s, content) === null) return { banner: null, frame: null, title: null };
  const own = (id: string): string | null => (s.cosmetics.owned.includes(id) ? id : null);
  return { banner: own(content.founder.banner.id), frame: own(content.founder.frame.id), title: own(content.founder.title.id) };
}
