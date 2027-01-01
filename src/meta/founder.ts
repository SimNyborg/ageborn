/**
 * The founder reward (queue item 35; design `docs/design-history/item35-founder-reward.md` 4.2, 5.2, 7.3).
 *
 * - **Who.** With `content.founder.phase` `'open'`, a save started at or before `closesAt` becomes a Founder at its
 *   next timer tick (or at `newSave`). Only the save's own `createdAt` is read, never the clock at the check. With
 *   `'closed'` nobody new becomes one; with `'off'` nothing here changes anything (founder data already in a save is
 *   kept untouched).
 * - **The Founders' Wall.** Each counting win (A15.5, `isCountingWin`) after the grant adds one to `founder.wins`; a
 *   hand fills at 1, 3 and 7 and grants its looks and Amber once. Old wins never count.
 * - **Never twice, never erased.** `amberPaid` records the Amber the wall has paid; a reset restores the Founder from
 *   the device keepsake with its hands and looks and no second Amber ({@link restoreFounder}). A repaired field is
 *   raised to what the owned looks prove ({@link settleFounder}).
 *
 * Pure and deterministic (B2).
 */
import type { FounderSave, RewardStep, SaveDoc, SkinId } from '@/contracts';
import type { Content, FounderHand } from '@/content';
import { isReleased } from '@/content';

/** The one-time welcome card on Home (cleared when the player closes it). */
export const FOUNDER_NOTICE_FLAG = 'notice.founder';

/** What a fresh save needs from the device keepsake to be the same Founder again (the save package's keepsake). */
export interface FounderMemory {
  since: number;
  hands: number;
  skin: FounderSave['skin'];
  amberPaid: number;
}

/** True when the founder switch shows and grants anything at all. */
export function founderOn(t: Content): boolean {
  return t.founder.phase !== 'off';
}

/** True when this save is a Founder that the screens may show (the switch is on and the save has the mark). */
export function isFounder(s: Pick<SaveDoc, 'founder'>, t: Content): boolean {
  return founderOn(t) && s.founder !== undefined;
}

/** May a save without the mark become a Founder now? Only in the open window, and only by its own start time. */
export function founderEligible(s: Pick<SaveDoc, 'createdAt' | 'founder'>, t: Content): boolean {
  const f = t.founder;
  return f.phase === 'open' && f.closesAt !== null && s.founder === undefined && s.createdAt <= f.closesAt;
}

/** The Amber the first `hands` hands pay together. */
function amberThrough(t: Content, hands: number): number {
  return t.founder.hands.slice(0, hands).reduce((a, h) => a + h.amber, 0);
}

/** Owns a banner, frame or title id (once) and marks it NEW until Customize shows it. */
function own(s: SaveDoc, id: string): SaveDoc {
  if (s.cosmetics.owned.includes(id)) return s;
  const fresh = s.cosmetics.fresh ?? [];
  return { ...s, cosmetics: { ...s.cosmetics, owned: [...s.cosmetics.owned, id], fresh: fresh.includes(id) ? fresh : [...fresh, id] } };
}

/** The looks of one hand (banner, title, frame ids; the skin is a choice). */
function looksOf(t: Content, h: FounderHand): { banner: string | null; title: string | null; frame: string | null } {
  return { banner: h.banner ? t.founder.banner.id : null, title: h.title ? t.founder.title.id : null, frame: h.frame ? t.founder.frame.id : null };
}

/** Grants a hand's looks (no Amber, nothing staged). */
function grantLooks(s: SaveDoc, t: Content, h: FounderHand): SaveDoc {
  const l = looksOf(t, h);
  let save = s;
  for (const id of [l.banner, l.title, l.frame]) if (id) save = own(save, id);
  return save;
}

/**
 * Makes an eligible save a Founder ({@link founderEligible}): writes `founder` and sets the welcome flag. Returns the
 * same save when nothing changes.
 */
export function grantFounder(s: SaveDoc, t: Content, now: number): SaveDoc {
  if (!founderEligible(s, t)) return s;
  const founder: FounderSave = { since: s.createdAt, grantedAt: now, wins: 0, hands: 0, skin: null, amberPaid: 0 };
  return { ...s, founder, flags: { ...s.flags, [FOUNDER_NOTICE_FLAG]: true } };
}

/** The welcome card was closed: its flag goes, so it never comes back (the same save when it was not up). */
export function closeFounderWelcome(s: SaveDoc): SaveDoc {
  if (!s.flags[FOUNDER_NOTICE_FLAG]) return s;
  const { [FOUNDER_NOTICE_FLAG]: _closed, ...flags } = s.flags;
  return { ...s, flags };
}

/**
 * Raises a Founder's counts to what the save proves (after the schema repaired a broken field): owning the frame means
 * two hands, the banner or title one; three hands means the skin choice is at least pending; the Amber of every filled
 * hand counts as paid. Only raises; returns the same save when nothing changes.
 */
export function settleFounder(s: SaveDoc, t: Content): SaveDoc {
  const f = s.founder;
  if (!f || !founderOn(t)) return s;
  const owned = new Set(s.cosmetics.owned);
  let proven = 0;
  t.founder.hands.forEach((h, i) => {
    const l = looksOf(t, h);
    if ((l.banner && owned.has(l.banner)) || (l.title && owned.has(l.title)) || (l.frame && owned.has(l.frame))) proven = Math.max(proven, i + 1);
    if (h.skinPick && f.skin !== null) proven = Math.max(proven, i + 1);
  });
  const hands = Math.min(t.founder.hands.length, Math.max(f.hands, proven));
  const pickHand = t.founder.hands.findIndex((h) => h.skinPick) + 1;
  const skin = f.skin === null && pickHand > 0 && hands >= pickHand ? 'pending' : f.skin;
  const amberPaid = Math.max(f.amberPaid, amberThrough(t, hands));
  const wins = Math.max(f.wins, t.founder.hands[hands - 1]?.wins ?? 0);
  if (hands === f.hands && skin === f.skin && amberPaid === f.amberPaid && wins === f.wins) return s;
  let save: SaveDoc = { ...s, founder: { ...f, hands, skin, amberPaid, wins } };
  // The looks of every proven hand are owned too
  for (const h of t.founder.hands.slice(0, hands)) save = grantLooks(save, t, h);
  return save;
}

/** The founder step of the timer tick: the grant in the open window, then the settle. */
export function tickFounder(s: SaveDoc, t: Content, now: number): SaveDoc {
  if (!founderOn(t)) return s;
  return settleFounder(grantFounder(s, t, now), t);
}

/**
 * One counting win (call it only for a win `isCountingWin` accepts). For a Founder with the switch on: adds 1 to
 * `founder.wins`, fills the next hand when the wins reach it, owns its looks, pays its Amber once and stages a
 * `founder` step. Anything else returns the save unchanged with no steps.
 */
export function addFounderWin(s: SaveDoc, t: Content): { save: SaveDoc; steps: RewardStep[] } {
  const f = s.founder;
  if (!f || !founderOn(t)) return { save: s, steps: [] };
  const wins = f.wins + 1;
  let save: SaveDoc = { ...s, founder: { ...f, wins } };
  const steps: RewardStep[] = [];
  let hands = f.hands;
  let amberPaid = f.amberPaid;
  let skin = f.skin;
  let amber = s.currencies.amber;
  let dust = s.currencies.dust;
  while (hands < t.founder.hands.length && wins >= t.founder.hands[hands]!.wins) {
    const h = t.founder.hands[hands]!;
    hands += 1;
    save = grantLooks(save, t, h);
    // Amber already paid for this hand (a restored Founder) is never paid again
    const pay = Math.max(0, Math.min(h.amber, amberThrough(t, hands) - amberPaid));
    amberPaid += pay;
    amber += pay;
    let dustPaid = 0;
    if (h.skinPick && skin === null) {
      if (pickableSkins(save, t).length > 0) skin = 'pending';
      else {
        skin = 'dust';
        dustPaid = t.founder.allOwnedDust;
        dust += dustPaid;
      }
    }
    steps.push({ kind: 'founder', hand: hands, ...looksOf(t, h), skinPick: skin === 'pending' && h.skinPick === true, amber: pay, dust: dustPaid });
  }
  save = { ...save, currencies: { ...save.currencies, amber, dust }, founder: { ...save.founder!, hands, amberPaid, skin } };
  return { save, steps };
}

/** The skins the Founders' Wall offers: released Wardrobe skins of the pick's rarity the save does not own, in content order. */
export function pickableSkins(s: Pick<SaveDoc, 'skins'>, t: Content): SkinId[] {
  const owned = new Set(s.skins.owned);
  return t.order.skins.filter((id) => {
    const d = t.skins[id];
    return d !== undefined && d.rarity === t.founder.skinRarity && d.inCratePool && isReleased(t, id) && !owned.has(id);
  });
}

export type PickFounderSkinFailure = 'off' | 'notPending' | 'notOffered';

/**
 * The hand-3 choice: owns the skin and wears it on its troop. Only while the choice is pending and only a skin
 * {@link pickableSkins} offers. When none is left (every skin owned since the hand filled), `skin` may be null to take
 * the Dust instead.
 */
export function pickFounderSkin(
  s: SaveDoc,
  t: Content,
  skin: SkinId | null,
): { ok: true; value: SaveDoc } | { ok: false; reason: PickFounderSkinFailure } {
  const f = s.founder;
  if (!founderOn(t)) return { ok: false, reason: 'off' };
  if (!f || f.skin !== 'pending') return { ok: false, reason: 'notPending' };
  const pool = pickableSkins(s, t);
  if (skin === null) {
    if (pool.length > 0) return { ok: false, reason: 'notOffered' };
    return { ok: true, value: { ...s, currencies: { ...s.currencies, dust: s.currencies.dust + t.founder.allOwnedDust }, founder: { ...f, skin: 'dust' } } };
  }
  if (!pool.includes(skin)) return { ok: false, reason: 'notOffered' };
  const def = t.skins[skin]!;
  return {
    ok: true,
    value: { ...s, skins: { owned: [...s.skins.owned, skin], equipped: { ...s.skins.equipped, [def.target]: skin } }, founder: { ...f, skin } },
  };
}

/**
 * A fresh save (after Reset progress or an unreadable save) made the same Founder again from the device's memory: the
 * mark with its start date, the hands it had with their looks, the picked skin, and `amberPaid` as it was, so no Amber
 * is paid twice. Works in every phase but `'off'`, because the person was a Founder already. A mark the fresh save
 * already got from the open window (`newSave`) is merged: the furthest hands and Amber paid and the earliest date win.
 */
export function restoreFounder(s: SaveDoc, t: Content, m: FounderMemory | null, now: number): SaveDoc {
  if (!m || !founderOn(t)) return s;
  const cur = s.founder;
  const hands = Math.max(cur?.hands ?? 0, Math.max(0, Math.min(t.founder.hands.length, Math.floor(m.hands))));
  let skin: FounderSave['skin'] = cur?.skin !== null && cur?.skin !== undefined ? cur.skin : m.skin;
  let save: SaveDoc = s;
  for (const h of t.founder.hands.slice(0, hands)) save = grantLooks(save, t, h);
  // The picked skin comes back as long as it is still a released skin (it was earned)
  if (typeof skin === 'string' && skin !== 'pending' && skin !== 'dust') {
    const def = t.skins[skin];
    if (def && isReleased(t, skin)) {
      if (!save.skins.owned.includes(skin)) save = { ...save, skins: { owned: [...save.skins.owned, skin], equipped: { ...save.skins.equipped, [def.target]: skin } } };
    } else skin = 'pending';
  }
  const founder: FounderSave = {
    since: Math.min(cur?.since ?? m.since, m.since),
    grantedAt: cur?.grantedAt ?? now,
    wins: Math.max(cur?.wins ?? 0, t.founder.hands[hands - 1]?.wins ?? 0),
    hands,
    skin,
    amberPaid: Math.max(cur?.amberPaid ?? 0, Math.max(0, Math.floor(m.amberPaid))),
  };
  // They were welcomed on this device before: the welcome card does not come back after a reset
  const { [FOUNDER_NOTICE_FLAG]: _welcomed, ...flags } = save.flags;
  return settleFounder({ ...save, founder, flags }, t);
}

/** The Founders' Wall as the screens read it. */
export interface FounderProgress {
  hands: number;
  total: number;
  /** Counting wins still needed for the next hand (0 when the wall is full). */
  left: number;
  /** True while the Rare skin waits to be picked. */
  skinPending: boolean;
}

export function founderProgress(f: FounderSave, t: Content): FounderProgress {
  const next = t.founder.hands[f.hands];
  return { hands: f.hands, total: t.founder.hands.length, left: next ? Math.max(0, next.wins - f.wins) : 0, skinPending: f.skin === 'pending' };
}
