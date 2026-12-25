/**
 * The HUD side of "Show the stakes" (queue item 58 change 2): pure rules over the battle view's stakes snapshot
 * (`HudViewBridge.stakes`). The view draws the bands; the HUD writes the words: the Siege call, the rope's verdict
 * while Siege nears, the crack on your HP bar, and the "Last Stand" caption at a blast.
 */
import type { HudStakes, HudViewBridge } from './bridge';

/** The Siege call banner (design: 1.2 s; 2.6 s here, the phase banner's length, so its nine words can be read). */
export const STAKES_CALL_MS = 2600;
/** The "Last Stand" caption at a blast (design: 1.5 s). */
export const STAKES_BLAST_MS = 1500;

export type SiegeVerdict = 'me' | 'foe' | 'both';

/** Who the rope would take if Siege began now. */
export function siegeVerdict(s: NonNullable<HudStakes['siege']>): SiegeVerdict {
  if (s.meCrumbles && s.foeCrumbles) return 'both';
  return s.meCrumbles ? 'me' : 'foe';
}

export interface StakesHudView {
  /** The Siege call is due now (in the window, before Siege). */
  call: boolean;
  /** The rope's verdict chip, shown until Siege starts (then the HUD's Crumbling chip says it). */
  verdict: SiegeVerdict | null;
  /** Your HP bar's edge cracks. */
  crack: boolean;
}

export function stakesHudView(s: HudStakes | null): StakesHudView {
  const siege = s?.siege ?? null;
  const before = siege !== null && siege.inMs > 0;
  return { call: before, verdict: before && siege ? siegeVerdict(siege) : null, crack: siege?.crack === true };
}

/** The Overdrive banner's line with the stakes on (design: the falling gate is named where Overdrive starts). */
export function stakesBannerSub(sub: string, view: Pick<HudViewBridge, 'stakes'> | undefined): string {
  return sub === 'hud.banner.overdriveSub' && view?.stakes?.() ? 'stakes.banner.overdriveSub' : sub;
}

/**
 * First-seen captions (design 3.3 change 2, "UI and teaching"; A8 limits): each shows once per player, 5 s on screen, never
 * while another teaching text or a moment banner is on screen, and never over what it describes (the Last Stand one
 * stands outside the band, by its marker post; the Siege one under the verdict chip it explains).
 */
export type StakesCaptionId = 'lastStand' | 'siege';
/** Time on screen before a caption leaves (it runs only while the caption shows). */
export const STAKES_CAPTION_MS = 5000;
/** Time on screen before a caption counts as seen (a tap counts at once): one that left sooner shows again. */
export const STAKES_CAPTION_COUNT_MS = 2000;
/** The Siege caption waits this long after the call banner ends, so the chip is fully back (its entry is 320 ms). */
export const STAKES_CHIP_SETTLE_MS = 400;
/** How many times a caption shows in all (first-seen: once). */
export const STAKES_CAPTION_MAX = 1;
/** Where the counts live (like the power hint's `localStorage` flag; nothing in the save). */
export const STAKES_CAPTION_STORE = 'ageborn.stakes.captions';

export type CaptionCounts = Partial<Record<StakesCaptionId, number>>;

/**
 * The captions the stakes ask for now, in order: their Last Stand armed first, then the Siege window's verdict. The
 * HUD shows the first whose own place is ready (the Last Stand one needs its post in view), so a Last Stand caption
 * that cannot show does not hold back the Siege one (review round 3).
 */
export function captionsWanted(s: HudStakes | null, counts: CaptionCounts): StakesCaptionId[] {
  if (!s) return [];
  const fresh = (id: StakesCaptionId): boolean => (counts[id] ?? 0) < STAKES_CAPTION_MAX;
  const out: StakesCaptionId[] = [];
  if (s.foeLastStand === 'armed' && s.foeReach && fresh('lastStand')) out.push('lastStand');
  if (s.siege && s.siege.inMs > 0 && fresh('siege')) out.push('siege');
  return out;
}

/** The first caption the stakes ask for now, or null. */
export function captionWanted(s: HudStakes | null, counts: CaptionCounts): StakesCaptionId | null {
  return captionsWanted(s, counts)[0] ?? null;
}

/** A caption hidden this long (its post out of view) gives the slot up; one not yet seen may come back later. */
export const STAKES_CAPTION_HIDDEN_MS = 2500;

interface KeyStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function store(): KeyStore | null {
  try {
    return (globalThis as { localStorage?: KeyStore }).localStorage ?? null;
  } catch {
    return null;
  }
}

export function readCaptionCounts(s: KeyStore | null = store()): CaptionCounts {
  try {
    const raw = s?.getItem(STAKES_CAPTION_STORE);
    const v = raw ? (JSON.parse(raw) as unknown) : null;
    if (!v || typeof v !== 'object') return {};
    const out: CaptionCounts = {};
    for (const id of ['lastStand', 'siege'] as const) {
      const n = (v as Record<string, unknown>)[id];
      if (typeof n === 'number' && Number.isFinite(n) && n > 0) out[id] = Math.floor(n);
    }
    return out;
  } catch {
    return {};
  }
}

/** Counts one show (storage blocked: the caption may show again next match). */
export function noteCaption(id: StakesCaptionId, s: KeyStore | null = store()): CaptionCounts {
  const next = { ...readCaptionCounts(s), [id]: (readCaptionCounts(s)[id] ?? 0) + 1 };
  try {
    s?.setItem(STAKES_CAPTION_STORE, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

/** The Siege call's live count (whole seconds, rounded up; 30 when the call shows on time, less if it waited). */
export function callSeconds(s: HudStakes | null): number {
  const ms = s?.siege?.inMs ?? 0;
  return Math.max(1, Math.ceil(ms / 1000));
}
