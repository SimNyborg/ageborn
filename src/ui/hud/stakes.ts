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
