/**
 * The utility bot controller (DESIGN B10, A7.2, A7.3). It receives only delayed observations, runs the
 * brain every decision interval, enforces the tier's action cap, and remembers its own recent commands
 * so every command it returns is legal when it runs.
 *
 * Timing: the session hands `onTick` the observation from `snapshotDelayTicks` ago (B6, B10), so the
 * controller's clock is `obs.tick + snapshotDelayTicks`, and a command returned now runs one tick later
 * (the session stamps `sim.tick + 1`).
 */
import type { AgeId, BotController, BotProfile, Command, CompiledContent, EmoteId, Observation, Side } from '@/contracts';
import { BP, chanceBp, seedSfc32, type Sfc32State } from '@/core';
import { describeAction, toCommand, type BotAction } from './actions';
import { cardBook, type CardBook } from './book';
import { Brain, type BrainConfig, type DecisionTrace } from './brain';
import type { CutBaitTally } from './firstCut';
import { EmotePolicy } from './emotes';
import { LeadDriver } from './lead';
import { Ledger } from './ledger';
import { BotMemory } from './memory';
import { personalityFor, readGeneral, weightsBp, type Personality, type Weights } from './personalities';
import { counterDepthSpan, tierWithSwitchesOff, type AiRuleId, type HomeTraceEntry, type RuleKit } from './rules';
import { step4aCounterSpan, tierParams, type TierParams } from './tiers';
import { buildView, type View } from './view';

/** Decision traces kept for the dev viewer. */
const TRACE_KEEP = 40;

/** An emote the bot's side saw, for a future `Observation.foe.lastEmote` (docs/requests/wp3-observation-emotes.md). */
interface ObservedEmote {
  emote: EmoteId;
  tick: number;
}

/** Extra controller surface for the session, tools and the dev viewer (beyond `BotController`). */
export interface AiBotController extends BotController {
  readonly side: Side;
  readonly profile: Readonly<BotProfile>;
  readonly tier: Readonly<TierParams>;
  readonly personality: Readonly<Personality>;
  /** The player emoted (A7.2 emote rule). The session relays emotes the bot's side can see. */
  hearEmote(emote: EmoteId, tick: number): void;
  /** Recent decisions, newest last. */
  readonly traces: readonly DecisionTrace[];
  /** The estimated foe gold, milli (A7.1 gold estimator). */
  readonly foeGoldEstimate: number;
}

export function botSeed(seed: number, side: Side, stream: string): Sfc32State {
  // DESIGN A7.2: the bot RNG is seeded from hash(matchSeed, side).
  return seedSfc32(`bot:${seed}:${side}:${stream}`);
}

export class UtilityController implements AiBotController {
  readonly snapshotDelayTicks: number;
  readonly tier: TierParams;
  readonly personality: Personality;
  readonly traces: DecisionTrace[] = [];
  private readonly book: CardBook;
  private readonly rng: Sfc32State;
  private readonly memory: BotMemory;
  private readonly ledger: Ledger;
  private readonly brain: Brain;
  private readonly emotes: EmotePolicy;
  private nextDecision = 0;
  /** Lead a troop (queue item 28 prototype): created on the first observation that allows leading. */
  private lead: LeadDriver | null = null;
  private readonly leadSeed: Sfc32State;
  /** Item 58 experiment rules (`rules.ts`, `createBotWithRules`); null in the game. */
  private readonly kit: RuleKit | null;
  /** `ab-counter`: the counter depth's two rows and the upper row's chance, drawn per decision. */
  private readonly depthSpan: { lo: number; hi: number; hiBp: number } | null;
  /** The brain's config, kept so an evolve can swap the weights (item 55 design-4, Ada & Ivo). */
  private readonly brainCfg: BrainConfig;
  /** The General's weights by age (Ada & Ivo); empty for every other General and every Commander. */
  private readonly ageWeights: Partial<Record<AgeId, Weights>>;
  /** The age whose weights the brain plays (−1 before the first observation). */
  private weightsAge = -1;

  constructor(
    readonly profile: BotProfile,
    readonly side: Side,
    seed: number,
    content: CompiledContent,
    exp?: { kit: RuleKit; tierOff: readonly AiRuleId[] },
  ) {
    this.book = cardBook(content);
    this.kit = exp?.kit ?? null;
    // With rules the brain gets its own copy of the tier row (the `ab-*` switches change it); without, the plain row.
    this.tier = exp ? tierWithSwitchesOff(tierParams(profile.tier), exp.tierOff) : tierParams(profile.tier);
    // `ab-counter` (step 3's A/B) or `depth-b` (step 4a): a counter depth drawn per decision; a fixed one needs no draw.
    // (`ab-counter` draws on every decision, as phase A measured it; `depth-b` only where the tier has two depths.)
    const span = exp?.kit.rules.depthB ? step4aCounterSpan(profile.tier, exp.kit.rules.depthBArena1) : null;
    this.depthSpan = exp?.kit.rules.abCounter ? counterDepthSpan(profile.tier) : span && span.hiBp > 0 ? span : null;
    this.personality = personalityFor(content, profile.generalId);
    this.snapshotDelayTicks = this.tier.snapshotDelayTicks;
    // `seedSide`: the tools' paired mirrors swap the two bots' streams (BotProfile, F1d); the game never sets it
    const streams = profile.seedSide ?? side;
    this.rng = botSeed(seed, streams, 'brain');
    this.memory = new BotMemory(this.book);
    this.ledger = new Ledger(this.book);
    this.emotes = new EmotePolicy(botSeed(seed, streams, 'emote'));
    this.leadSeed = botSeed(seed, streams, 'lead');
    const openings = profile.openings.length > 0 ? profile.openings : this.personality.opening;
    // A Commander (a found player, or a labelled one) copies the Twins' brain, not Ada and Ivo: no swap. Its profile
    // says so (`BotProfile.commander`); a favourite card is no sign, since a Commander may have none (release review D5).
    this.ageWeights = profile.commander ? {} : (readGeneral(content, profile.generalId)?.ageWeights ?? {});
    this.brainCfg = {
      book: this.book,
      tier: this.tier,
      persona: this.personality,
      weights: weightsBp(profile.weights),
      mistakeBonusBp: Math.max(0, Math.trunc(profile.mistakeBonusBp)),
      openings,
      ...(this.kit ? { kit: this.kit } : {}),
    };
    this.brain = new Brain(this.brainCfg, this.rng);
  }

  /** `trace` rule: the threatened-gate decisions so far (empty without the rule). */
  get homeTrace(): readonly HomeTraceEntry[] {
    return this.brain.homeTrace;
  }

  /** Item 15 4.8: the bait episodes and their endings (the firing rows, `first-cut-bait`); all 0 with the rule off. */
  get cutTally(): Readonly<CutBaitTally> {
    return this.brain.cutTally;
  }

  get foeGoldEstimate(): number {
    return this.memory.estimator.gold;
  }

  hearEmote(emote: EmoteId, tick: number): void {
    this.emotes.hear(emote, tick);
  }

  onTick(obs: Observation): Command[] {
    if (obs.side !== this.side || obs.phase === 'ended') return [];
    if (obs.me.ageIndex !== this.weightsAge) this.swapWeights(obs);
    this.memory.observe(obs);
    this.ledger.sync(obs);
    const heard = (obs.foe as { lastEmote?: ObservedEmote | null }).lastEmote;
    if (heard) this.emotes.hear(heard.emote, heard.tick);

    const now = obs.tick + this.snapshotDelayTicks;
    const out: BotAction[] = [];
    const decision = now >= this.nextDecision;
    if (decision) {
      // While a lead runs the macro decisions come a quarter slower: the attention a person pays (6.8).
      this.nextDecision = now + (this.lead?.leading ? Math.trunc((this.tier.decisionTicks * 5) / 4) : this.tier.decisionTicks);
      if (this.canAct(now)) {
        const view = buildView(obs, now, this.book, this.ledger);
        if (this.depthSpan && this.kit) this.tier.counterDepth = chanceBp(this.kit.rng, this.depthSpan.hiBp) ? this.depthSpan.hi : this.depthSpan.lo;
        const trace = this.brain.decide(view, this.memory, this.rng);
        this.keep(trace);
        if (this.kit?.rules.trace) this.brain.closeHomeTrace(trace);
        if (trace.action) out.push(trace.action);
      } else if (this.kit?.rules.trace) {
        this.brain.traceCapped(buildView(obs, now, this.book, this.ledger), this.memory);
      }
    }
    const canEmote = this.canAct(now, out.length) && now >= this.ledger.lastEmoteTick + this.book.econ.emoteCooldownTicks + 1;
    const emote = this.emotes.next(obs, now, canEmote);
    if (emote) out.push({ kind: 'emote', emote });
    const cmds = out.map((a) => this.issue(a, obs, now));
    // Lead a troop (queue item 28 prototype): only in matches that allow it, on its own budget and RNG stream.
    if (obs.me.lead) {
      this.lead ??= new LeadDriver(this.book, this.side, this.profile.tier, this.leadSeed, this.snapshotDelayTicks);
      cmds.push(...this.lead.step(obs, now, decision));
    }
    return cmds;
  }

  /**
   * Item 55 design-4: a General with weights per age (Ada & Ivo) plays the set of the age it has reached, so the
   * twin in charge changes at every evolve; an age without a set keeps the profile's weights.
   */
  private swapWeights(obs: Observation): void {
    this.weightsAge = obs.me.ageIndex;
    if (Object.keys(this.ageWeights).length === 0) return;
    const age = obs.ages[obs.me.ageIndex];
    const w = age ? this.ageWeights[age] : undefined;
    this.brainCfg.weights = weightsBp(w ?? this.profile.weights);
  }

  /** The action cap (A7.3 "Max actions / 10 s") leaves room for `extra` + 1 more commands. */
  private canAct(now: number, extra = 0): boolean {
    return this.ledger.actionsInWindow(now) + extra < this.tier.maxActionsPer10s;
  }

  private issue(a: BotAction, obs: Observation, now: number): Command {
    const exec = now + 1;
    if (a.kind === 'evolve') this.ledger.recordEvolve(now, exec, obs.me.ageIndex);
    else this.ledger.record(a, now, exec);
    return toCommand(a, this.side);
  }

  private keep(trace: DecisionTrace): void {
    this.traces.push(trace);
    if (this.traces.length > TRACE_KEEP) this.traces.shift();
  }

  /** The view the brain would see for an observation now (dev viewer). */
  peekView(obs: Observation): View {
    return buildView(obs, obs.tick + this.snapshotDelayTicks, this.book, this.ledger);
  }
}

/** One-line summary of a decision for logs. */
export function traceLine(t: DecisionTrace): string {
  const why = t.mistake ? `mistake:${t.mistake}` : t.reason;
  return `${t.tick} ${describeAction(t.action)} (${why}) army ${t.myArmy}/${t.foeArmy} D ${t.defence} gate ${t.pushOk ? 'ok' : 'fail'}${
    t.goal ? ` goal ${t.goal.kind}` : ''
  } clock ${t.clockBp / BP}`;
}
