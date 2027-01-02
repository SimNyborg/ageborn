/**
 * Starts a battle from a `MatchSetup` (DESIGN B11 BattleSession): creates the sim, the opponent's
 * brain, the optional dev autopilot, the session, the tutorial director and the event-log hooks.
 * The view is created by the caller's factory (the battle screen owns the Pixi canvas), so this
 * module runs headless in tests and dev tools.
 */
import { signal, type ReadonlySignal, type Signal } from '@preact/signals';
import { BALANCED_BRAIN_ID, botProfile } from '@/ai';
import type { BotController, BotProfile, CompiledContent, SaveDoc, Side, Sim } from '@/contracts';
import { fnv1a32 } from '@/core';
import { createGroggBrain, createTutorialAutopilot, MATCH1_TURRET_GRANT_TICK, TutorialDirector, type TutorialPrompt } from '@/tutorial';
import { SIG_CAPTION, SignatureCaptions, type WaitingCaption } from '@/tutorial/hints';
import { createFallbackBot } from './fallbackBot';
import type { MatchSetup } from './matchSetup';
import type { Services } from './services';
import { DefeatCauseTracker } from './defeatCause';
import { HeavyGapDetector } from './heavyGap';
import { HeldLineDetector } from './heldLine';
import { LeadHints, pageLeadOn, withLead } from './leadSwitch';
import { GuardedStory, MatchStoryRecorder } from './matchStory';
import { matchStoryHere } from './matchStorySwitch';
import { isLiveMatch, LiveMatch, withoutEmotes } from './live/match';
import { TrickleDetector } from './trickle';
import { BattleSessionImpl, type BattleSpeed, type FrameScheduler, type SessionBot, type SessionView, type VisibilitySource } from './session';

export interface BattleOptions {
  save: SaveDoc | null;
  /** Builds the view for the new sim (null or omitted = headless). */
  createView?: (sim: Sim) => SessionView | null;
  scheduler?: FrameScheduler | null;
  visibility?: VisibilitySource | null;
  /** Dev autopilot plays the player's side (`?dev=1&autopilot=1`, B13). */
  autopilot?: boolean;
  speed?: BattleSpeed;
  /** Adaptive hints (A8) on; default true for real players. */
  hints?: boolean;
  /** First-seen captions still waiting when the last match ended (F1): they carry into this one. */
  captionCarry?: readonly WaitingCaption[];
  /** The "Lead a troop" prototype (queue item 28): default the page's `?dev=1&lead=1` switch. */
  lead?: boolean;
  /** Record the match story (queue item 58 change 6): default on, and the page's `?dev=1&story=0` turns it off. */
  story?: boolean;
}

export interface BattleHandle {
  readonly setup: MatchSetup;
  readonly session: BattleSessionImpl;
  readonly director: TutorialDirector;
  /** The tutorial prompt on screen. */
  readonly prompt: ReadonlySignal<TutorialPrompt | null>;
  /** "3-2-1 Fight!" before the start: 3, 2, 1, 0 = "Fight!", -1 = none (the controller runs it). */
  readonly countdown: Signal<number>;
  /** A16.6: the player's "trickle" pattern; after a loss where it fired, the Result shows the wave tip. */
  readonly trickle: TrickleDetector;
  /** A9.2: the enemy fielded Heavies while the player's age had no Anti-heavy card (a loss tip names it). */
  readonly heavyGap: HeavyGapDetector;
  /** The held-line detector (HELD-LINE-TIP): its tip for the Result after a loss. */
  readonly heldLine: HeldLineDetector;
  /** Queue item 58 change 2: the facts behind a defeat's real cause (the Siege rope, their Last Stand). */
  readonly cause: DefeatCauseTracker;
  /** Queue item 58 change 6: the match story's recorder (the Result's war ledger), or null while its switch is off. */
  readonly story: GuardedStory | null;
  /** An online match's live layer (queue item 34: tempo proposals, the opponent's talk), or null offline. */
  readonly live: LiveMatch | null;
  /**
   * The first-seen signature captions (DESIGN A18.17.9): shown in the prompt bubble, one at a time, 5 s; only drop-1
   * content fires one. Their counts join the director's in `SaveDoc.tutorial.hintsShown`.
   */
  readonly captions: SignatureCaptions;
  /** The lead prototype's hints (6.15); null when the match does not allow leading. Counts join `hintsShown`. */
  readonly leadHints: LeadHints | null;
  /** The player tapped the bubble: a caption on screen goes. */
  dismissCaption(): void;
  /**
   * The screen's own teaching texts (F1: never two at once): the battle screen tells whether a HUD hint (the power's
   * "Drag onto the battlefield") is on screen; a caption waits for it, and one on screen gives way.
   */
  setTeachingProbe(probe: (() => boolean) | null): void;
  /**
   * The HUD's big moment banners (REVIEW-D3V): the battle screen tells whether one is up (`.hud-moment`); a new caption
   * waits for it (an urgent one only while its moment lasts), and one on screen gives way to it (back in the queue if
   * it was hardly read).
   */
  setMomentProbe(probe: (() => boolean) | null): void;
  /**
   * The camera (R2F, UI S3-6): the battle screen tells whether a troop is on screen; a first-seen caption counts an
   * event only while a troop it is about is in view, and starts only while one of its family is. Null: every troop is.
   */
  setViewProbe(probe: ((id: number) => boolean) | null): void;
  dispose(): void;
}

/** A7.2: "The bot RNG is seeded from hash(matchSeed, side)". */
export function botSeed(matchSeed: number, side: Side): number {
  return fnv1a32(`${matchSeed}:${side}`);
}

/** Tells a bot profile which controls the match locks for its side (WP3 request: no wasted commands). */
function withTrainingLocks(profile: BotProfile, setup: MatchSetup, side: Side): BotProfile {
  const t = setup.config.training;
  const stanceLocked = t?.stanceEnabled ? !t.stanceEnabled[side] : false;
  const autoLastStand = t?.manualLastStand ? !t.manualLastStand[side] : false;
  // WP3's rule tokens (`src/ai/openings.ts`), as `botProfile({ stanceLocked, autoLastStand })` adds them.
  const rules = [...(stanceLocked ? ['rule:noStance'] : []), ...(autoLastStand ? ['rule:autoLastStand'] : [])].filter((r) => !profile.openings.includes(r));
  return rules.length === 0 ? profile : { ...profile, openings: [...profile.openings, ...rules] };
}

/** The opponent's controller for a setup: Old Grogg's script or an AI General. */
export function opponentController(services: Pick<Services, 'createBot'>, setup: MatchSetup, content: CompiledContent): BotController {
  if (setup.brain.kind === 'grogg') return createGroggBrain(1);
  return services.createBot(withTrainingLocks(setup.brain.profile, setup, 1), 1, botSeed(setup.config.seed, 1), content);
}

/** The dev autopilot's tier outside the tutorial: a strong Balanced brain (A2.14) plays for you. */
export const AUTOPILOT_TIER = 5;

/**
 * The dev autopilot for the player's side (`?dev=1&autopilot=1`, B13): the tutorial autopilot in
 * onboarding matches, else the real AI (WP3's Balanced brain at tier V), which uses every control
 * (train, turrets, Modernise, evolve, powers, stance, Last Stand). With `?bots=fallback` the simple
 * stand-in plays instead.
 */
export function autopilotController(setup: MatchSetup, content: CompiledContent, services?: Pick<Services, 'createBot' | 'choice'>): BotController {
  const lastAge = Math.max(0, (content.formats[setup.config.format]?.ages.length ?? 1) - 1);
  if (setup.mode === 'tutorial') {
    return createTutorialAutopilot(content, {
      side: 0,
      turretFromTick: setup.matchNumber === 1 ? MATCH1_TURRET_GRANT_TICK : 0,
      maxAgeIndex: lastAge,
      treasury: setup.matchNumber === 2,
      secondMountFromAge: setup.matchNumber === 2 ? 1 : null,
    });
  }
  const seed = botSeed(setup.config.seed, 0);
  if (services && services.choice.bots === 'real' && hasGenerals(content)) {
    const profile = botProfile(content, { generalId: BALANCED_BRAIN_ID, tier: AUTOPILOT_TIER });
    return services.createBot(withTrainingLocks(profile, setup, 0), 0, seed, content);
  }
  return createFallbackBot({ generalId: 'autopilot', tier: AUTOPILOT_TIER, mistakeBonusBp: 0, weights: { aggr: 50, turret: 50, economy: 50, greed: 50, patience: 50, legendary: 50, hold: 50 }, openings: [] }, 0, seed, content);
}

/** The real content has General tables; the fake content does not (the fallback bot plays there). */
function hasGenerals(content: CompiledContent): boolean {
  return (content as { generals?: unknown }).generals != null;
}

/**
 * The scripted training match (the tutorial format vs Old Grogg, A8) shows no first-seen caption (F1, PLAN 10.3): what
 * it meets carries to the next match. The onboarding's later scripted matches (Short Wars, tutorial mode) show them
 * on a calm screen.
 */
export function captionsQuiet(setup: Pick<MatchSetup, 'config'>): boolean {
  return setup.config.format === 'tutorial';
}

export function createBattle(services: Services, setupIn: MatchSetup, o: BattleOptions): BattleHandle {
  // queue item 28 prototype: behind `?dev=1&lead=1`, every match but the first training match allows leading
  const setup = withLead(setupIn, o.lead ?? pageLeadOn());
  const content = setup.config.content;
  const sim = services.sim.createSim(setup.config);
  // An online opponent (queue item 34): no pause, tempo by agreement; its person talks, not the AI's emotes.
  const live = isLiveMatch(setup.config);
  // A Daily leaderboard run (item 41) plays live too, but against the labelled AI: its bot keeps its own emotes,
  // exactly as the board server re-simulates it, and there is no person layer.
  const boardRun = !!setup.board;
  const foe = opponentController(services, setup, content);
  const bots: SessionBot[] = [{ side: 1, controller: live ? withoutEmotes(foe) : foe }];
  if (o.autopilot) bots.push({ side: 0, controller: autopilotController(setup, content, services) });
  const log = services.eventLog;
  const director = new TutorialDirector(setup.script, {
    side: 0,
    adaptive: o.hints ?? true,
    shown: o.save?.tutorial.hintsShown ?? {},
    onLog: (e) => log.record(e.kind, e.id, { tick: e.tick, match: setup.matchNumber }),
  });
  const prompt = signal<TutorialPrompt | null>(null);
  const unsubscribePrompt = director.subscribe((p) => {
    prompt.value = p;
  });
  // F1: the scripted training match shows no caption (the families met there carry to match 2), and a caption waits
  // while a tutorial prompt is due or showed in the last 10 s
  const captions = new SignatureCaptions({ shown: o.save?.tutorial.hintsShown ?? {}, quiet: captionsQuiet(setup), carried: o.captionCarry ?? [] });
  let lastTeachTick = -SIG_CAPTION.quietTicks;
  let teachingProbe: (() => boolean) | null = null;
  let momentProbe: (() => boolean) | null = null;
  let viewProbe: ((id: number) => boolean) | null = null;
  // a caption gives way to the director's prompt, and leaves the bubble to it when it ends
  const leadHints = setup.config.lead ? new LeadHints(0, o.save?.tutorial.hintsShown ?? {}) : null;
  const showCaption = (tick: number): void => {
    const c = captions.caption;
    prompt.value = c ? { id: `hint.${c.id}`, textKey: c.textKey, target: null, hand: null, kind: 'hint', sinceTick: tick } : (director.prompt ?? leadHints?.prompt() ?? null);
  };
  const foils: Record<string, 'none' | 'bronze' | 'silver' | 'holo'> = {};
  for (const [card, entry] of Object.entries(o.save?.collection ?? {})) foils[card] = entry.foil;
  const session = new BattleSessionImpl({
    sim,
    mode: setup.mode,
    opponent: setup.opponent,
    mySide: 0,
    bots,
    view: o.createView?.(sim) ?? null,
    scheduler: o.scheduler ?? null,
    visibility: o.visibility ?? null,
    platform: services.platform,
    speed: o.speed ?? o.save?.settings.defaultSpeed ?? 1,
    simVersion: services.sim.simVersion,
    foils,
    live: live || boardRun,
    freeTempo: boardRun && !live,
  });
  const liveMatch = live ? new LiveMatch({ session, config: setup.config, muted: o.save?.settings.mutedEmotes === true }) : null;
  const trickle = new TrickleDetector(content, 0);
  const heavyGap = new HeavyGapDetector(setup.config, 0);
  const heldLine = new HeldLineDetector(setup.config, 0);
  const cause = new DefeatCauseTracker(0);
  const storyFault = (message: string): void => log.record('storyFault', `match${setup.matchNumber}`, { message });
  const story = (o.story ?? matchStoryHere()) ? new GuardedStory(new MatchStoryRecorder(content, 0), storyFault) : null;
  session.onTick((events, s) => {
    director.update({ state: s.state, config: s.config, events, side: 0 });
    // A18.17.9: first-seen signature captions (drop-1 content only: live content emits none of their events)
    const tick = s.state.tick;
    if (director.prompt !== null) lastTeachTick = tick;
    const hud = captions.active && teachingProbe !== null && teachingProbe();
    const cap = captions.update(
      { state: s.state, config: s.config, events, side: 0 },
      {
        otherOnScreen: director.prompt !== null || hud || (leadHints?.prompt() ?? null) !== null,
        calm: tick - lastTeachTick >= SIG_CAPTION.quietTicks && !director.dueWithin(tick, SIG_CAPTION.quietTicks),
        moment: captions.active && momentProbe !== null && momentProbe(),
        ...(viewProbe ? { inView: viewProbe } : {}),
      },
    );
    if (cap.show) log.record('hintShown', cap.show.id, { tick: s.state.tick, match: setup.matchNumber });
    if (cap.show || (cap.ended !== null && prompt.peek()?.id === `hint.${cap.ended}`)) showCaption(s.state.tick);
    if (leadHints) {
      const lh = leadHints.update(s.state, events, { otherOnScreen: director.prompt !== null || captions.caption !== null || (teachingProbe?.() ?? false) });
      if (lh.show) log.record('hintShown', lh.show, { tick: s.state.tick, match: setup.matchNumber });
      if (lh.changed) showCaption(s.state.tick);
    }
  });
  // The Result's detectors, each its own listener: the session guards listeners one by one, so a fault in the teaching
  // above or in one of these leaves the others running (R10 parity review, nit 1).
  session.onTick((_events, s) => heavyGap.update(s.state));
  session.onTick((events, s) => heldLine.update(events, s.state));
  session.onTick((events) => cause.update(events));
  if (story) session.onTick((events, s) => story.update(events, s));
  session.onTick((events, s) => {
    if (!trickle.update(events, s.state)) return;
    log.record('trickle', `match${setup.matchNumber}`, { tick: s.state.tick });
    // A16.6: onboarding matches show "Save gold, then send them together." (adaptive hints only).
    director.reportPattern('trickle');
  });
  log.record('matchStart', `match${setup.matchNumber}`, { mode: setup.mode, format: setup.config.format, opponent: setup.opponent.generalId, tier: setup.opponent.tier });
  session.onEnd((r) => {
    story?.finish(r.outcome);
    log.record('matchEnd', `match${setup.matchNumber}`, {
      winner: r.outcome.winner,
      reason: r.outcome.reason,
      ms: r.stats.durationMs,
    });
  });
  return {
    setup,
    session,
    director,
    prompt,
    countdown: signal(-1),
    trickle,
    heavyGap,
    heldLine,
    cause,
    story,
    live: liveMatch,
    captions,
    leadHints,
    dismissCaption() {
      const id = captions.dismiss();
      if (id !== null && prompt.peek()?.id === `hint.${id}`) prompt.value = director.prompt;
      else if (leadHints?.prompt() && prompt.peek()?.id === leadHints.prompt()?.id) {
        leadHints.dismiss();
        prompt.value = director.prompt;
      }
    },
    setTeachingProbe(probe) {
      teachingProbe = probe;
    },
    setMomentProbe(probe) {
      momentProbe = probe;
    },
    setViewProbe(probe) {
      viewProbe = probe;
    },
    dispose() {
      liveMatch?.dispose();
      unsubscribePrompt();
      session.dispose();
    },
  };
}
