/**
 * "Lead a troop", the queue item 28 prototype (docs/design-history/item28-unit-control.md, 6.10 and 6.15): one troop
 * at a time, walked in short bursts on a ring, with a heavy Strike on its own cooldown.
 *
 * The prototype sits behind a URL switch, `?dev=1&lead=1`, which is off for players. Unlike the signatures preview
 * (`sigSwitch.ts`) it also works on the production build, because the owner tries it on a phone from GitHub Pages;
 * nothing else changes with `dev=1` on a production build. With the switch on, every battle except the first
 * training match (the tutorial format) allows both sides to lead (`MatchConfig.lead`), and the bots lead too
 * (`src/ai/lead.ts`). With it off nothing changes: no lead block in the sim, no lead control in the HUD.
 *
 * {@link LeadHints} shows the design's one short hint in the first battle that allows leading, at a calm moment,
 * then once the bar the first time the player leads, and once the first time the opponent leads (6.15). Their
 * counts join `SaveDoc.tutorial.hintsShown`, so each shows once per player.
 */
import { LEAD_TUNING } from '@/content';
import type { MatchConfig, SimEvent, SimState } from '@/contracts';
import type { TutorialPrompt } from '@/tutorial';
import type { MatchSetup } from './matchSetup';

/** The URL flag (with `dev=1`). */
export const LEAD_PARAM = 'lead';

/** True when a URL turns the prototype on: `?dev=1&lead=1`. Works in every build (see the module note). */
export function leadFromUrl(search: string): boolean {
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get(LEAD_PARAM) === '1';
}

/** The page's switch (false outside a browser). */
export function pageLeadOn(): boolean {
  return typeof location !== 'undefined' && leadFromUrl(location.search);
}

/** The first training match (the tutorial format) never allows leading (owner answer 2026-12-24). */
export function leadAllowed(config: Pick<MatchConfig, 'format'>): boolean {
  return config.format !== 'tutorial';
}

/** The setup with leading allowed for both sides when `on` and the format allows it; else the same setup. */
export function withLead(setup: MatchSetup, on: boolean): MatchSetup {
  if (!on || !leadAllowed(setup.config) || setup.config.lead) return setup;
  return { ...setup, config: { ...setup.config, lead: { ...LEAD_TUNING } } };
}

/** Hint ids (`SaveDoc.tutorial.hintsShown` keys) and their texts. */
export const LEAD_HINTS = {
  first: 'hint.lead.first',
  bar: 'hint.lead.bar',
  foe: 'hint.lead.foe',
} as const;
type LeadHintId = (typeof LEAD_HINTS)[keyof typeof LEAD_HINTS];

/** How long a hint shows (A8: 5 s) and the calm the first one waits for, in ticks. */
export const LEAD_HINT_TICKS = 100;
/** The first hint waits until 8 s into the match and 5 s after any other teaching text. */
export const LEAD_HINT_FROM_TICK = 160;
export const LEAD_HINT_QUIET_TICKS = 100;
/**
 * The bar and foe hints wait this long after `leadStarted` (700 ms), so the take (the plume's drop, the ring's
 * ripple) plays before the caption bubble appears over the lane (review: it covered the led troop at 844 x 390).
 */
export const LEAD_HINT_AFTER_TAKE_TICKS = 14;

export interface LeadHintGate {
  /** Another teaching text is on screen (a tutorial prompt, a signature caption, a HUD hint). */
  otherOnScreen: boolean;
}

/** The lead's hints for one battle (6.15). Pure: fed every tick, it says what to show. */
export class LeadHints {
  private readonly counts: Record<string, number> = {};
  private current: { id: LeadHintId; since: number } | null = null;
  private readonly queue: { id: LeadHintId; at: number }[] = [];
  private lastOther = -LEAD_HINT_QUIET_TICKS;

  constructor(
    private readonly side: 0 | 1,
    shown: Readonly<Record<string, number>>,
  ) {
    for (const id of Object.values(LEAD_HINTS)) {
      const n = shown[id];
      if (n !== undefined && n > 0) this.counts[id] = n;
    }
  }

  /** The hint on screen as a tutorial prompt, or null. */
  prompt(): TutorialPrompt | null {
    const c = this.current;
    return c ? { id: c.id, textKey: c.id, target: null, hand: null, kind: 'hint', sinceTick: c.since } : null;
  }

  /** Shows per hint id (only these keys, so merging never undoes the director's counts). */
  shown(): Record<string, number> {
    return { ...this.counts };
  }

  /** The player tapped the bubble. */
  dismiss(): void {
    this.current = null;
  }

  /** The first hint waits until one of your ground troops is on the lane (something to tap). */
  private hasTroop(state: Readonly<SimState>): boolean {
    return state.units.some((u) => u.side === this.side && u.hp > 0 && u.mode !== 'dying' && !u.air && !u.fort);
  }

  private seen(id: LeadHintId): boolean {
    return (this.counts[id] ?? 0) > 0 || this.current?.id === id || this.queue.some((q) => q.id === id);
  }

  /**
   * Feeds one tick of a match that allows leading. Returns the hint shown this tick (to log), and whether the bubble
   * changed (a hint started or ended).
   */
  update(state: Readonly<SimState>, events: readonly SimEvent[], gate: LeadHintGate): { show: LeadHintId | null; changed: boolean } {
    const tick = state.tick;
    let changed = false;
    if (gate.otherOnScreen) this.lastOther = tick;
    for (const ev of events) {
      if (ev.e !== 'leadStarted') continue;
      const id = ev.side === this.side ? LEAD_HINTS.bar : LEAD_HINTS.foe;
      if (!this.seen(id)) this.queue.push({ id, at: tick + LEAD_HINT_AFTER_TAKE_TICKS });
      // the first hint is moot once the player leads
      if (ev.side === this.side && !this.seen(LEAD_HINTS.first)) this.counts[LEAD_HINTS.first] = 1;
    }
    const cur = this.current;
    if (cur && (tick - cur.since >= LEAD_HINT_TICKS || gate.otherOnScreen)) {
      this.current = null;
      changed = true;
    }
    if (this.current || gate.otherOnScreen || state.phase === 'ended') return { show: null, changed };
    // the bar and the foe's mark are about the moment: they show once the take has played; the first hint waits for calm
    let next: LeadHintId | null = null;
    const head = this.queue[0];
    if (head && tick >= head.at) next = (this.queue.shift() as { id: LeadHintId }).id;
    else if (head) return { show: null, changed };
    if (next === null && !this.seen(LEAD_HINTS.first) && tick >= LEAD_HINT_FROM_TICK && tick - this.lastOther >= LEAD_HINT_QUIET_TICKS && this.hasTroop(state)) next = LEAD_HINTS.first;
    if (next === null) return { show: null, changed };
    this.current = { id: next, since: tick };
    this.counts[next] = (this.counts[next] ?? 0) + 1;
    return { show: next, changed: true };
  }
}
