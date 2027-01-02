/**
 * The app flow for Phase 1 (DESIGN A8, A9 flow, B11): title (the live battlefield with one Play
 * button) → battle → result (staged rewards) → next onboarding match, Quick Battle or a replay.
 *
 * It owns the current route, the save and the onboarding step as signals. Screens only read those
 * and call the actions here. Phase 2 moves the meta screens onto WP9's router (`ui/router.ts`) and
 * inserts the capsule show (WP10) at the capsule steps; this controller keeps the battle, result and
 * replay parts.
 */
import { signal, type ReadonlySignal, type Signal } from '@preact/signals';
import type { Difficulty } from '@/content';
import type { AgeId, FormatId, MatchResultInput, ReplayDoc, RewardStep, SaveDoc, Sim } from '@/contracts';
import { BATTLE_LINES } from '@/audio/announcer';
import { STAGES } from '@/tutorial';
import type { WaitingCaption } from '@/tutorial/hints';
import type { MetaRules } from '@/meta';
import { AgePicker } from './agePick';
import { createBattle, type BattleHandle } from './battle';
import { finishMatch } from './flow';
import { clearOpenMatch, markOpenMatch } from './abandon';
import { difficultyTier, quickBattle, tutorialMatch1, tutorialMatch2, type MatchSetup, type SetupLabels } from './matchSetup';
import { ONBOARDING_STEPS, afterOnboardingMatch, completeStep, homeStep, onboardingStep, type OnboardingStep } from './onboarding';
import type { Services } from './services';
import type { FrameScheduler, SessionView, VisibilitySource } from './session';

export interface ResultState {
  setup: MatchSetup;
  /**
   * The finished battle, kept alive behind the result so its last frame stays on screen (dimmed);
   * disposed when the player leaves the result.
   */
  battle?: BattleHandle;
  input: MatchResultInput;
  replay: ReplayDoc;
  rewards: RewardStep[];
}

export type AppRoute =
  /** The title screen: the next onboarding match waits behind the Play button (A8 0:00). */
  | { id: 'title'; battle: BattleHandle | null }
  | { id: 'battle'; battle: BattleHandle }
  | { id: 'result'; result: ResultState }
  | { id: 'replay'; replay: ReplayDoc };

/**
 * Quick Battle opponent on the title's dev panel (C3 Checkpoint A). Its tier comes from the picked
 * difficulty (Normal, tier IV, by default; owner feedback 2026-09-28). Home's Mode select has its
 * own Quick Battle card.
 */
export const QUICK_BATTLE_GENERAL = 'kettle';

/** How long the end of a match plays (base collapse, slow motion, coins) before the result. */
export const END_DELAY_MS = 2500;

/** "3-2-1 Fight!" before a non-tutorial battle: each number shows this long (audit #21). */
export const COUNTDOWN_STEP_MS = 700;
/** How long "Fight!" stays after the battle has started. */
export const COUNTDOWN_FIGHT_MS = 650;
/**
 * The countdown steps on the battle's frames; if none takes a step this long after it is due (a hidden page draws no
 * frames), a timer takes it.
 */
export const COUNTDOWN_LATE_MS = 400;

/**
 * The longest a battle waits for its decks' unit sheets before its clock starts anyway (G7: they load
 * per match; the VS warm-up usually has them in already). A sheet still missing then draws its fallback.
 */
export const ART_WAIT_MS = 15_000;

export interface AppControllerOptions {
  save: SaveDoc | null;
  /** Builds the battle view (the battle screen owns the canvas). */
  createView?: (sim: Sim) => SessionView | null;
  scheduler?: FrameScheduler | null;
  visibility?: VisibilitySource | null;
  /** Dev autopilot (`?dev=1&autopilot=1`). */
  autopilot?: boolean;
  /** Waits before the result screen; tests pass an immediate one. */
  delay?: (ms: number) => Promise<void>;
  /** A fresh seed for each non-scripted match. */
  seed?: () => number;
  /** "3-2-1 Fight!" before Quick Battles and other non-tutorial matches (off in tests and on autopilot). */
  countdown?: boolean;
  /**
   * Phase 2b: once onboarding is done the start screen is WP9's Home (an opaque screen), so the
   * title builds no waiting battle behind it (main.tsx sets this; the Phase 2a tests do not). Since
   * the owner feedback of 2026-09-28 Home is also the start screen while match 2 is next.
   */
  homeScreen?: boolean;
}

const noop = (): void => undefined;

/** The countdown's announcer line by countdown value (0 = "Fight!"). */
const COUNTDOWN_LINES: readonly string[] = ['fight', 'one', 'two', 'three'];

/** The audio service's duck-typed announcer (`WebAudioService`; a fake has none, and then nothing is said). */
interface Announcer {
  announcerOn?(line: string): boolean;
  announce?(line: string): boolean;
  warmAnnouncer?(locale?: string, lines?: readonly string[]): void;
  holdAnnouncer?(line: string): () => void;
}

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export class AppController {
  readonly route: ReadonlySignal<AppRoute>;
  readonly save: ReadonlySignal<SaveDoc | null>;
  /** The onboarding step; kept in memory too, so Phase 1 (no save yet) still walks A8. */
  readonly step: ReadonlySignal<OnboardingStep>;
  /** Replays of this session, newest last (the store keeps the persistent ring). */
  readonly replays: ReadonlySignal<readonly ReplayDoc[]>;
  /** The A6.4 Age Capsule dialog: asked before a result that grants a non-scripted Age Capsule. */
  readonly agePicker = new AgePicker();
  private readonly routeSig: Signal<AppRoute>;
  private readonly saveSig: Signal<SaveDoc | null>;
  private readonly stepSig: Signal<OnboardingStep>;
  private readonly replaysSig: Signal<readonly ReplayDoc[]>;
  private readonly services: Services;
  private readonly o: AppControllerOptions;
  private seedCounter = 1;
  /** The difficulty of the last title Quick Battle, for "Play again". */
  private lastQuickDifficulty: Difficulty | undefined;
  private countdownTimer: ReturnType<typeof setTimeout> | null = null;
  /** The countdown's frame listener on the battle's session (`runCountdown`), or null. */
  private countdownFrames: (() => void) | null = null;
  /** The battle on screen whose clock waits for its decks' unit sheets (G7), or null. */
  private waitingForArt: BattleHandle | null = null;
  /** The battle on screen whose countdown (or clock) waits for its view's first frames (`BattleSession.shown`), or null. */
  private waitingForScreen: BattleHandle | null = null;
  /** First-seen captions still waiting when the last match ended (F1): the next battle shows them. */
  private captionCarry: readonly WaitingCaption[] = [];

  /** The dev autopilot for the battles started from now on (`?dev=1&autopilot=1`, or `setAutopilot`). */
  private autopilot: boolean;

  constructor(services: Services, o: AppControllerOptions) {
    this.services = services;
    this.o = o;
    this.autopilot = o.autopilot ?? false;
    this.saveSig = signal(o.save);
    this.stepSig = signal(onboardingStep(o.save));
    this.replaysSig = signal<readonly ReplayDoc[]>(services.saveStore.loadReplays());
    this.routeSig = signal<AppRoute>({ id: 'title', battle: null });
    this.route = this.routeSig;
    this.save = this.saveSig;
    this.step = this.stepSig;
    this.replays = this.replaysSig;
    this.agePicker.auto = this.autopilot;
  }

  /**
   * Dev only (`?dev=1`, e2e): the autopilot plays your side of the battles started from now on, as the
   * `autopilot=1` boot flag does, without a reload (review 2: a second page load at DPR 2 crashed CI's
   * software-rendered WebKit).
   */
  setAutopilot(on: boolean): void {
    this.autopilot = on;
    this.agePicker.auto = on;
  }

  private t(key: string): string {
    return this.services.i18n.t(key);
  }

  private nextSeed(): number {
    return this.o.seed?.() ?? (this.seedCounter++ * 7919 + 17) >>> 0;
  }

  /** Names for the sides (the player's only matters before a save exists). */
  private labels(): SetupLabels {
    return { player: this.t('app.you') };
  }

  /** The onboarding match for the current step, or null once onboarding is done. */
  onboardingSetup(): MatchSetup | null {
    switch (this.stepSig.peek()) {
      case 'match1':
        return tutorialMatch1(this.saveSig.peek(), this.services.content, this.t('general.grogg.name'), this.labels());
      case 'match2':
        return this.match2Setup();
      default:
        return null;
    }
  }

  private match2Setup(): MatchSetup {
    return tutorialMatch2(this.saveSig.peek(), this.services.content, this.t('general.pip.name'), this.nextSeed(), this.labels());
  }

  /** A14.3 music: the menu cue on the title and result screens. */
  private menuMusic(): void {
    this.services.audio.music.setCue('music.menu', { fadeMs: 600 });
  }

  /** A14.3 music: a battle starts in its first age's cue (the view takes over the evolve cues). */
  private battleMusic(battle: BattleHandle): void {
    const cfg = battle.setup.config;
    const age = cfg.content.formats[cfg.format]?.ages[0];
    const cue = age ? cfg.content.ages[age]?.musicCue : undefined;
    if (cue) this.services.audio.music.setCue(cue, { fadeMs: 600 });
  }

  /**
   * Starts a battle that is on screen (route and music), after the countdown when it has one. The clock
   * (or the countdown) waits until the decks' unit sheets are in (G7), at most `ART_WAIT_MS`, and then until the
   * battle view has drawn its first frames (`whenShown`). A battle the player paused meanwhile (`pauseBattle`)
   * starts paused then, without its countdown: Resume runs it at once, as a pause during the countdown ends the
   * countdown.
   */
  private startBattle(battle: BattleHandle): void {
    this.routeSig.value = { id: 'battle', battle };
    this.battleMusic(battle);
    this.announcerBattle(battle);
    const go = (): void => {
      const r = this.routeSig.peek();
      if (r.id !== 'battle' || r.battle !== battle) return;
      const held = battle.session.status.peek() === 'paused';
      if (!held && this.o.countdown && !this.autopilot && battle.setup.mode !== 'tutorial') this.runCountdown(battle);
      else battle.session.start();
    };
    const art = battle.session.artReady();
    if (!art) {
      this.whenShown(battle, go);
      return;
    }
    this.waitingForArt = battle;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, ART_WAIT_MS);
    });
    void Promise.race([art, timeout]).then(() => {
      if (timer !== null) clearTimeout(timer);
      // the dev fast-forward may have started it already (`startNow`)
      if (this.waitingForArt !== battle) return;
      this.waitingForArt = null;
      this.whenShown(battle, go);
    });
  }

  /**
   * Runs `start` once the battle view has drawn its first frames (`BattleSession.shown`; review job 5 S2 a), inside the
   * frame that follows them, before it is painted; or, when they are drawn already (the art waited longer, the title's
   * battle), inside the next frame. With the art waits gone (VS warms the art, a Restart finds it in), the countdown
   * started with the route: its "3" was spent under the new view's set-up frame, which holds the screen before (VS's
   * last frame) for up to 2 s on a slow phone, and showed for 0.22-0.30 s instead of 0.7 s. Starting inside a frame also
   * gives the countdown its first frame (`runCountdown`): an art wait that ends between frames, after a long task,
   * would otherwise count "3" from a frame long gone. A session driven by hand (no scheduler) starts at once. At most
   * `ART_WAIT_MS`: a hidden page draws no frames (its battle then starts paused, as before).
   */
  private whenShown(battle: BattleHandle, start: () => void): void {
    const s = battle.session;
    const shown = s.shown();
    if (!shown && s.frameTiming === null) {
      start();
      return;
    }
    this.waitingForScreen = battle;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let off: (() => void) | null = null;
    const go = (): void => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      off?.();
      off = null;
      // started already (`startNow`), or gone
      if (this.waitingForScreen !== battle) return;
      this.waitingForScreen = null;
      start();
    };
    timer = setTimeout(go, ART_WAIT_MS);
    // `shown` resolves as the view's third frame begins: its callbacks run in that frame
    if (shown) void shown.then(go);
    else off = s.onFrame(go);
  }

  /**
   * The dev fast-forward (`?dev=1`, B13) and a Retreat before the start (`retreat`): the battle on screen
   * starts at once, without waiting for its unit sheets (G7), its first frames or its countdown.
   */
  startNow(): void {
    const r = this.routeSig.peek();
    if (r.id !== 'battle') return;
    if (this.waitingForArt === r.battle || this.waitingForScreen === r.battle) {
      this.waitingForArt = null;
      this.waitingForScreen = null;
      r.battle.session.start();
      return;
    }
    this.skipCountdown();
  }

  /**
   * "3-2-1 Fight!" (audit #21): the sim waits in 'ready' (no ticks, no commands) while the numbers
   * show, so nobody is hit while still reading the screen. `countdown` goes 3, 2, 1, 0 ("Fight!",
   * the battle is running), then -1 (hidden).
   *
   * Each step is due `COUNTDOWN_STEP_MS` after the one before, counted from the frame "3" is set in, and lands on the
   * frame nearest its time, one step a frame (review job 5 S2 a): a timer's step waits for the main thread and then
   * for the frame after it, so on a slow device each number showed about a frame longer than its time, and the more so
   * the heavier the frames, which made "3" (the battle's first, heaviest frames) longer than "1". A frame-driven step
   * has no such bias. The times are the frames' own (`frameTiming`: the browser's frame timestamps, which the number's
   * CSS animation runs on), not when their callbacks ran: right after the set-up frame those ran 10-100 ms late, and a
   * "3" counted from such a frame came out that much longer. A session driven by hand (no scheduler: tests, headless
   * tools) steps on timers, as before; and a timer still steps if frames stop coming (a hidden page),
   * `COUNTDOWN_LATE_MS` after the step's gap.
   */
  private runCountdown(battle: BattleHandle): void {
    this.clearCountdown();
    const cd = battle.countdown;
    const s = battle.session;
    cd.value = 3;
    this.announceCount(3);
    // when "2", "1", "Fight!" (the battle starts) and the end are due, in ms from "3"
    const due = [COUNTDOWN_STEP_MS, 2 * COUNTDOWN_STEP_MS, 3 * COUNTDOWN_STEP_MS, 3 * COUNTDOWN_STEP_MS + COUNTDOWN_FIGHT_MS];
    let k = 0;
    /** The next step; false once the countdown is over or its battle has gone. */
    const step = (): boolean => {
      const r = this.routeSig.peek();
      // the battle has gone (its countdown was cleared with it; a stale step changes nothing)
      if (r.id !== 'battle' || r.battle !== battle) return false;
      if (k < 2) {
        cd.value = 2 - k;
        this.announceCount(cd.value);
      } else if (k === 2) {
        cd.value = 0;
        this.announceCount(0);
        battle.session.start();
      } else cd.value = -1;
      k += 1;
      if (k < due.length) return true;
      this.clearCountdown();
      return false;
    };
    const t0 = s.frameTiming?.at ?? null;
    if (t0 === null) {
      const next = (): void => {
        if (step()) this.countdownTimer = setTimeout(next, (due[k] ?? 0) - (due[k - 1] ?? 0));
      };
      this.countdownTimer = setTimeout(next, due[0] ?? 0);
      return;
    }
    // the backstop: with no frame (frames stopped), a timer takes the next step its gap plus `COUNTDOWN_LATE_MS` after
    // this one
    const late = (): void => {
      if (this.countdownTimer !== null) clearTimeout(this.countdownTimer);
      this.countdownTimer = setTimeout(
        () => {
          this.countdownTimer = null;
          if (step()) late();
        },
        (due[k] ?? 0) - (due[k - 1] ?? 0) + COUNTDOWN_LATE_MS,
      );
    };
    this.countdownFrames = s.onFrame(() => {
      const f = s.frameTiming;
      // this frame is nearer the step's time than the next one (about one more interval away) would be
      if (!f || f.at - t0 + f.ms / 2 < (due[k] ?? Infinity)) return;
      if (step()) late();
    });
    late();
  }

  /**
   * The announcer's part in a battle (P7, `audio/announcer.ts`; a no-op while it is off). A battle's lines load now, in
   * the game's language, unless VS has loaded them already ({@link warmAnnouncer}); a tutorial battle stays silent
   * (docs/requests/p7-announcer-hooks.md; review r1 ruling 10): it holds its lines until the next battle's VS or start.
   */
  private announcerBattle(battle: BattleHandle): void {
    this.releaseAnnouncer();
    if (battle.setup.mode === 'tutorial') {
      const a = this.announcer();
      const holds = BATTLE_LINES.flatMap((line) => (a.holdAnnouncer ? [a.holdAnnouncer(line)] : []));
      this.releaseAnnouncer = () => {
        for (const release of holds) release();
        this.releaseAnnouncer = noop;
      };
      return;
    }
    this.warmAnnouncer();
  }

  /**
   * A battle is next (not a tutorial one): its lines load now, in the game's language, so that "Three!" lands on the
   * countdown's first number and the result can say "Victory!". VS asks for them (`createMetaUi`): with the art in, the
   * countdown follows the battle's start at once, and the view's set-up keeps the page busy until the "3" is up, so
   * lines asked for only then were decoded too late for the first battle after a page load. What a tutorial battle held
   * is let go first, or its next battle would load nothing here.
   */
  warmAnnouncer(): void {
    this.releaseAnnouncer();
    this.announcer().warmAnnouncer?.(this.services.i18n.locale, BATTLE_LINES);
  }

  /** Releases the lines the last battle held (`announcerBattle`). */
  private releaseAnnouncer: () => void = noop;

  /** The audio service's announcer, duck-typed (not in the contract; P7, docs/requests/p7-announcer-hooks.md). */
  private announcer(): Announcer {
    return this.services.audio as Announcer;
  }

  /**
   * The announcer says the countdown's number as it appears: "Three!", "Two!", "One!", "Fight!" (0). Only where it is
   * on and speaks the game's language (`announcerOn`: the release switch and the English-only guard); Lite and Reduce
   * motion keep it, as it is sound, not motion.
   */
  private announceCount(value: number): void {
    const line = COUNTDOWN_LINES[value];
    if (line === undefined) return;
    const a = this.announcer();
    if (a.announcerOn?.(line)) a.announce?.(line);
  }

  private clearCountdown(): void {
    if (this.countdownTimer !== null) clearTimeout(this.countdownTimer);
    this.countdownTimer = null;
    this.countdownFrames?.();
    this.countdownFrames = null;
  }

  /** Ends a running countdown at once and starts the battle (pause button, dev fast-forward). */
  skipCountdown(): void {
    const r = this.routeSig.peek();
    if (r.id !== 'battle' || r.battle.countdown.peek() <= 0) return;
    this.clearCountdown();
    r.battle.countdown.value = -1;
    r.battle.session.start();
  }

  /**
   * The player's pause (the HUD's Pause button or P, the back button) on the battle on screen. During "3-2-1"
   * the countdown ends and the battle starts, paused (audit #21: the pause screen shows a running battle);
   * while its art still loads (G7) the pause menu opens at once and the battle starts paused once the art is in
   * (`BattleSession.pause` before the start, `startBattle`). A live match never pauses: it asks for its menu,
   * and its countdown runs on.
   */
  pauseBattle(battle: BattleHandle): void {
    const r = this.routeSig.peek();
    if (r.id !== 'battle' || r.battle !== battle) return;
    if (!battle.live && battle.countdown.peek() > 0) this.skipCountdown();
    battle.session.pause();
  }

  /**
   * The player's Retreat (the pause menu, a live match's menu) on the battle on screen: a loss with no rewards
   * (A2.10), open from the start (owner decision 2026-10-07). A battle that has not started yet (its art still
   * loading, G7, or its countdown running) starts now, so the Retreat lands on its first tick instead of after
   * the wait and the countdown.
   */
  retreat(battle: BattleHandle): void {
    const r = this.routeSig.peek();
    if (r.id !== 'battle' || r.battle !== battle) return;
    const s = battle.session;
    s.resume();
    if (s.status.peek() === 'ready') this.startNow();
    s.issue({ t: 'retreat', side: s.mySide });
  }

  /** Shows the title: the next onboarding match is built and waits, rendered, behind Play. */
  showTitle(): void {
    const leaving = this.routeSig.peek();
    this.disposeRoute();
    if (leaving.id === 'battle') this.services.audio.music.stop(600);
    this.menuMusic();
    // No capsules without meta (Phase 1): a capsule step completes at once. With meta the app opens
    // WP10's capsule show over an empty title (AppRoot, `capsules/`), and `finishCapsuleStep` moves on.
    const step = this.stepSig.peek();
    if ((step === 'capsule1' || step === 'capsule2') && !this.services.meta) this.completeStep(step);
    else if (step === 'capsule1' || step === 'capsule2') {
      this.routeSig.value = { id: 'title', battle: null };
      return;
    }
    // After capsule 1 the start screen is Home (WP9): nothing waits behind it. Match 2 starts from
    // Home's Battle button (owner feedback 2026-09-28).
    if (this.o.homeScreen && homeStep(this.stepSig.peek())) {
      this.routeSig.value = { id: 'title', battle: null };
      return;
    }
    // The title is the live battlefield (A8 0:00): the next onboarding match waits behind it, or the
    // training match vs Old Grogg once onboarding is done.
    const setup = this.onboardingSetup() ?? tutorialMatch1(this.saveSig.peek(), this.services.content, this.t('general.grogg.name'), this.labels());
    this.routeSig.value = { id: 'title', battle: this.build(setup) };
  }

  /** Play: starts the waiting onboarding match (one tap into match 1, A8). */
  play(): void {
    const r = this.routeSig.peek();
    const battle = r.id === 'title' ? r.battle : null;
    if (!battle) return;
    this.startBattle(battle);
  }

  /**
   * The training match vs Old Grogg (A8 match 1) from the start screen, whatever the onboarding
   * step (Phase 2a: the start screen offers it next to Quick Battle).
   */
  training(): BattleHandle {
    this.disposeRoute();
    const battle = this.build(tutorialMatch1(this.saveSig.peek(), this.services.content, this.t('general.grogg.name'), this.labels()));
    this.startBattle(battle);
    return battle;
  }

  /**
   * The next onboarding match, started at once (Home's Battle button while match 2 is next, owner
   * feedback 2026-09-28). It keeps the onboarding screens (tutorial result, capsule 2). Null when
   * no onboarding match is due.
   */
  startOnboardingMatch(): BattleHandle | null {
    const setup = this.onboardingSetup();
    if (!setup) return null;
    this.disposeRoute();
    const battle = this.build(setup);
    this.startBattle(battle);
    return battle;
  }

  /**
   * Quick Battle (C3 Checkpoint A): Short War (or another format) vs an AI General at the picked
   * difficulty (Normal, tier IV, by default).
   */
  quickBattle(format: FormatId = 'short', difficulty?: Difficulty): BattleHandle {
    this.disposeRoute();
    this.lastQuickDifficulty = difficulty;
    const setup = quickBattle(this.saveSig.peek(), this.services.content, {
      generalId: QUICK_BATTLE_GENERAL,
      displayName: this.t(`general.${QUICK_BATTLE_GENERAL}.name`),
      format,
      seed: this.nextSeed(),
      tier: difficultyTier(this.services.content, difficulty),
      ...this.labels(),
    });
    const battle = this.build(setup);
    this.startBattle(battle);
    return battle;
  }

  /** The onboarding capsule show was closed (A8): on to the next match, or Home after capsule 2. */
  finishCapsuleStep(): void {
    const step = this.stepSig.peek();
    if (step !== 'capsule1' && step !== 'capsule2') return;
    this.completeStep(step);
    this.showTitle();
  }

  /** Leaves a running battle without a result (Quit on the pause screen). */
  quit(): void {
    clearOpenMatch();
    this.showTitle();
  }

  /** Result screen "Next": the capsule step (Phase 2: WP10's show), then the next match or the title. */
  next(): void {
    this.showTitle();
    if (this.stepSig.peek() !== 'home') this.play();
  }

  /**
   * A lost onboarding match can be played again (A8 match 2: "a loss still gives rewards plus a
   * retry"). The retry is offered, not forced: "Next" moves on to capsule 2 as after a win.
   */
  canRetry(result: ResultState): boolean {
    return result.setup.mode === 'tutorial' && result.input.outcome.winner !== result.input.mySide;
  }

  /**
   * Result screen "Retry". A lost match 1 has not moved the onboarding on, so this is the same as
   * Next. A lost match 2 already paid its rewards and moved on to capsule 2; the retry is one more
   * Short War vs Pip, after which the flow continues at capsule 2.
   */
  retry(): void {
    const r = this.routeSig.peek();
    if (r.id !== 'result' || !this.canRetry(r.result)) return;
    if (this.stepSig.peek() === 'match1') {
      this.next();
      return;
    }
    this.disposeRoute();
    this.startBattle(this.build(this.match2Setup()));
  }

  /** Result screen "Play again": the same kind of match with a new seed. */
  playAgain(): void {
    const r = this.routeSig.peek();
    if (r.id !== 'result') return;
    const s = r.result.setup;
    if (s.mode === 'tutorial') {
      if (s.matchNumber === 1) this.training();
      else {
        this.disposeRoute();
        this.startBattle(this.build(this.match2Setup()));
      }
      return;
    }
    this.quickBattle(s.config.format, this.lastQuickDifficulty);
  }

  /**
   * Starts a prepared match (the meta screens' VS → battle, `UiServices.beginBattle`): the setup
   * comes from `matchSetupFor` with meta's opponent.
   */
  startSetup(setup: MatchSetup): BattleHandle {
    this.disposeRoute();
    const battle = this.build(setup);
    this.startBattle(battle);
    return battle;
  }

  /**
   * Replaces the save (meta screen actions: upgrades, plans, settings, claims) and persists it.
   * `immediate` for capsule rolls, upgrades and claims (B8).
   */
  setSave(next: SaveDoc, o: { immediate?: boolean } = {}): void {
    this.saveSig.value = next;
    this.stepSig.value = onboardingStep(next);
    void this.services.saveStore.save(next, o.immediate ? { immediate: true } : undefined);
  }

  watchReplay(replay: ReplayDoc): void {
    this.disposeRoute();
    this.routeSig.value = { id: 'replay', replay };
  }

  home(): void {
    this.showTitle();
  }

  private completeStep(step: OnboardingStep): void {
    const save = this.saveSig.peek();
    const idx = ONBOARDING_STEPS.indexOf(step);
    this.stepSig.value = ONBOARDING_STEPS[Math.min(idx + 1, ONBOARDING_STEPS.length - 1)]!;
    if (save) {
      const next = completeStep(save, step);
      this.saveSig.value = next;
      void this.services.saveStore.save(next);
    }
  }

  private build(setup: MatchSetup): BattleHandle {
    const save = this.saveSig.peek();
    // F1: first-seen captions still waiting when the last match ended show in this one (at most once: they leave here)
    const captionCarry = this.captionCarry;
    this.captionCarry = [];
    const battle = createBattle(this.services, setup, {
      save,
      captionCarry,
      createView: this.o.createView,
      scheduler: this.o.scheduler ?? null,
      visibility: this.o.visibility ?? null,
      autopilot: this.autopilot,
      // Quick Battle is a dev route: no adaptive hints.
      // A8: in-battle adaptive hints only in the onboarding matches; the detectors keep running.
      hints: setup.matchNumber >= STAGES.hintsFromMatch && setup.matchNumber <= STAGES.hintsUntilMatch && (setup.mode !== 'skirmish' || save !== null),
    });
    // A Ladder battle left by a reload counts as a Retreat (bug hunt 2026-10-01 #9, `abandon.ts`): it is
    // recorded on its first tick, right after the start countdown (owner decision 2026-10-07: Retreat is
    // open at once, so there is no free first minute); its end, whatever the outcome, clears the record.
    if (setup.mode === 'ladder' && save) {
      let marked = false;
      battle.session.onTick((_events, s) => {
        if (marked || s.state.tick < 1 || s.state.phase === 'ended') return;
        marked = true;
        markOpenMatch({ mode: 'ladder', mySide: 0, opponent: setup.opponent, durationMs: s.state.tick * 50 });
      });
    }
    battle.session.onEnd((input, replay) => {
      clearOpenMatch();
      void this.onMatchEnd(battle, input, replay);
    });
    return battle;
  }

  private async onMatchEnd(battle: BattleHandle, ended: MatchResultInput, replay: ReplayDoc): Promise<void> {
    const setup = battle.setup;
    // A War Path match tells meta which level and difficulty it was (A18.7).
    const input: MatchResultInput = setup.warPath ? { ...ended, warPath: setup.warPath } : ended;
    // the adaptive hints' counts and the signature captions' (A18.17.9), both in `SaveDoc.tutorial.hintsShown`
    const hints = { ...battle.director.hintsShown(), ...battle.captions.shown(), ...(battle.leadHints?.shown() ?? {}) };
    // a caption still waiting carries to the next match (F1; the counts stay per profile, so none is lost)
    this.captionCarry = battle.captions.waiting();
    let out: Awaited<ReturnType<typeof finishMatch>> = { save: null, rewards: [], onboarding: null };
    try {
      const age = await this.pickAgeFor(input);
      out = await finishMatch(this.services, this.saveSig.peek(), setup, input, replay, hints, age ? { age } : {});
    } catch (e) {
      // The player must never be stuck on a finished battle: show the result without rewards.
      this.services.eventLog.record('error', 'finishMatch', { message: e instanceof Error ? e.message : String(e) });
      console.error(e);
    }
    if (out.save) this.saveSig.value = out.save;
    if (setup.mode === 'tutorial') {
      const step = this.stepSig.peek();
      this.stepSig.value = out.onboarding ?? afterOnboardingMatch(step, input.outcome.winner === input.mySide);
    }
    this.replaysSig.value = this.services.saveStore.loadReplays();
    await (this.o.delay ?? wait)(END_DELAY_MS);
    // The player may have left meanwhile.
    const r = this.routeSig.peek();
    if (r.id !== 'battle' || r.battle !== battle) return;
    // The battle stays on screen, dimmed, behind the result (audit #16); leaving the result disposes it.
    this.routeSig.value = { id: 'result', result: { setup, input, replay, rewards: out.rewards, battle } };
  }

  /**
   * A6.4: when this result grants an Age Capsule (Daily first win, Conquest star 3, a full War
   * Chest), the player picks its age before meta rolls it. Null when none is due.
   */
  private async pickAgeFor(input: MatchResultInput): Promise<AgeId | null> {
    const m = this.services.meta as Partial<MetaRules> | null;
    const save = this.saveSig.peek();
    if (!save || !m || typeof m.ageCapsuleDue !== 'function' || typeof m.ageCapsuleChoices !== 'function') return null;
    if (!m.ageCapsuleDue(save, input, this.services.content, this.services.clock)) return null;
    return this.agePicker.ask(m.ageCapsuleChoices(save, this.services.content));
  }

  private disposeRoute(): void {
    this.clearCountdown();
    this.waitingForArt = null;
    this.waitingForScreen = null;
    const r = this.routeSig.peek();
    if (r.id === 'title' || r.id === 'battle') r.battle?.dispose();
    else if (r.id === 'result') r.result.battle?.dispose();
  }

  dispose(): void {
    this.disposeRoute();
  }
}
