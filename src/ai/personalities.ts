/**
 * Personalities of the AI Generals (DESIGN A7.4) and the `BotProfile` builder.
 *
 * The numbers (weights, counter weight, signature cards, which personality a General has) are content
 * (`content.generals`, WP1). This module holds the rules each personality adds on top of the shared
 * utility brain (A7.2): its opening build, group leanings and signature behaviours. The AI layer may
 * not import `src/content` (DESIGN B2), so it reads the General table through the contract's untyped
 * `CompiledContent.generals` slot with a runtime shape check, and falls back to the Balanced brain.
 */
import type { AgeId, BotProfile, CardId, CompiledContent, FortKind, RoleGroup } from '@/contracts';
import { BP } from '@/core';
import type { SigStyle } from './signatures';

export type PersonalityId =
  | 'tutorial'
  | 'balanced'
  | 'rusher'
  | 'turtle'
  | 'greedy'
  | 'artillery'
  | 'counters'
  | 'counterPicker'
  | 'powerTiming'
  | 'boss'
  | 'mirror'
  | 'ambush';

export type Weights = BotProfile['weights'];

/** Rules a personality adds to the shared utility brain (DESIGN A7.4 "Signature"). */
export interface Personality {
  id: PersonalityId;
  /** Multiplier on the counter term of train scores in bp (Rook ×1.5). */
  counterWeightBp: number;
  /** Added to train scores per role group, in bp of score (Kettle leans on Infantry, Pip on Heavies). */
  groupBiasBp: Partial<Record<RoleGroup, number>>;
  /** Signature cards get `signatureBiasBp` on train and turret scores (Boomsworth's artillery). */
  signatureCards: readonly CardId[];
  signatureBiasBp: number;
  /** Kettle: an all-in push before each evolve. */
  allInBeforeEvolve: boolean;
  /**
   * War Council style (A18.5.8): bp added to a research pick's score, keyed by pick id, track or
   * `troops.<class>`; −10,000 on a pick id means "never".
   */
  researchBiasBp: Readonly<Record<string, number>>;
  /** Rook (A18.5.8): research counters the enemy's scouted classes, not only the ones on the lane. */
  researchScouted: boolean;
  /** Ledger: Economy income research (the Treasury) to this level by `treasuryRushByMs`, over the tier's max. */
  treasuryRushLevel: number;
  treasuryRushByMs: number;
  /** Push gate factor before Overdrive in bp (A7.2 default 1.3; Moss holds out until Overdrive). */
  pushGateBp: number;
  /** Moss: her signature Hold (A7.4) works at her tiers II-IV, below the A7.3 Hold tier (V). */
  holdAnyTier: boolean;
  /** Tempest: banks the power for evolve moments (the foe's and its own). */
  powerForEvolveMoments: boolean;
  /** Added to the power ROI bar, bp (A2.9.9: Baroness Ledger is cost-averse, +2,000). */
  powerBarBp: number;
  /** "Bait, then wave" from this tier (A2.9.9: VII; Tempest's signature from V). */
  baitFromTier: number;
  /** Old Grogg: never evolves. */
  neverEvolves: boolean;
  /** Old Grogg: scripted brain instead of the utility AI. */
  scripted: boolean;
  /** The default opening build (DESIGN A7.2 Openings), in the `openings.ts` step language. */
  opening: readonly string[];
  /**
   * Fort style (A16.14.7). `fortPrefer`: the General's preferred kinds, first choice first; they join the
   * tier's kind list (never below tier II) and lead the bot's Fort card pick (`botFortCard`), within the
   * source filter (the wall when the filter forbids them). `fortNever`: kinds the General never places.
   */
  fortPrefer: readonly FortKind[];
  fortNever: readonly FortKind[];
  /** Mama Moss: keeps 2 walls or traps up whenever legal and an enemy army is on the lane. */
  fortEager: boolean;
  /** Rook: answers every scouted enemy fort with Heavies, siege and artillery (the structure row, lane-wide). */
  fortAnswer: boolean;
  /**
   * The General's signature style (DESIGN A18.17.11 "Generals"), bp of score on a card's train score by its
   * signature facts; it applies only on content with a signature drop in play (`signatures.ts` `sigStyleBonus`).
   */
  sigStyle: SigStyle;
  /**
   * Turret paths (queue item 12 prototype, `paths.ts`): bp added to the turret weight of a turret-rank candidate
   * (Moss ranks eagerly), and Generals who never rank a turret (Kettle spends on troops).
   */
  turretRankBiasBp: number;
  neverRanksTurrets: boolean;
  /**
   * Lady Angler's three rules (the Samurai Age's build, item15-samurai-age.md 7.1; `brain.ts` `ambushStance`,
   * `ambushBank` and the drop check in `powerChoice`). `lure`: when a foe Heavy, charger or Legendary comes near her
   * front she falls back for a moment, then holds again. `ambushDrop`: her drop or rally power (Reed Beds) waits for the foe's
   * front to pass mid-lane with shooters behind it, then goes at once (a rally only with a front troop in contact). `evolvePush`: she banks while the foe is about to evolve and
   * pushes right after it does. False everywhere else, so no live General plays them.
   */
  lure: boolean;
  ambushDrop: boolean;
  evolvePush: boolean;
}

/** A7.2: "The bot Charges past mid-lane only when myArmy ≥ 1.3 × D". */
export const DEFAULT_PUSH_GATE_BP = 13000;

const BASE: Personality = {
  id: 'balanced',
  counterWeightBp: BP,
  groupBiasBp: {},
  signatureCards: [],
  signatureBiasBp: 0,
  allInBeforeEvolve: false,
  researchBiasBp: {},
  researchScouted: false,
  treasuryRushLevel: 0,
  treasuryRushByMs: 0,
  pushGateBp: DEFAULT_PUSH_GATE_BP,
  holdAnyTier: false,
  powerForEvolveMoments: false,
  powerBarBp: 0,
  baitFromTier: 7,
  neverEvolves: false,
  scripted: false,
  opening: ['train:infantry', 'train:ranged', 'train:infantry|train:ranged'],
  fortPrefer: [],
  fortNever: [],
  fortEager: false,
  fortAnswer: false,
  sigStyle: {},
  turretRankBiasBp: 0,
  neverRanksTurrets: false,
  lure: false,
  ambushDrop: false,
  evolvePush: false,
};

/** Personality rules by id. Content supplies the weights, counter weight and signature cards. */
const RULES: Record<PersonalityId, Omit<Personality, 'counterWeightBp' | 'signatureCards' | 'neverEvolves' | 'scripted'>> = {
  // Old Grogg: the brain is scripted.ts; these only matter if a script is missing.
  tutorial: { ...BASE, id: 'tutorial', opening: [] },
  // Pip Quickstep: "Opens Ranged then Infantry, then leans on Heavies". Pip is the only General with
  // this personality; the plain Balanced brain is `mirror`.
  balanced: { ...BASE, groupBiasBp: { heavy: 1500 }, opening: ['train:ranged', 'train:infantry', 'train:infantry|train:ranged'] },
  // Captain Kettle: "Infantry spam, all-in before each evolve".
  rusher: {
    ...BASE,
    id: 'rusher',
    groupBiasBp: { infantry: 2500 },
    allInBeforeEvolve: true,
    // A18.5.8: Infantry Rush, never Forage
    researchBiasBp: { 'troops.infantry': 6000, 'troops.infantry.rush': 6000, 'economy.forage': -BP },
    opening: ['train:infantry', 'train:infantry', 'train:infantry|train:ranged', 'train:infantry'],
    // A16.14.7: camps.
    fortPrefer: ['camp'],
    // A18.17.11: raids and charges.
    sigStyle: { raider: 1500, momentum: 2000 },
    // Queue item 12 prototype: the gold goes to troops, never to turret ranks.
    neverRanksTurrets: true,
  },
  // Mama Moss: "Early turrets, Hold, pushes in Overdrive".
  // A16.14.7: walls and traps first, 2 alive whenever legal.
  turtle: {
    ...BASE,
    id: 'turtle',
    pushGateBp: 20000,
    holdAnyTier: true,
    researchBiasBp: { defences: 15000 },
    opening: ['turret', 'train:ranged', 'train:infantry', 'mount|train:ranged'],
    fortPrefer: ['wall', 'trap'],
    fortEager: true,
    // A18.17.11: walls and shooters.
    sigStyle: { cover: 2500, shooter: 1000 },
    // Queue item 12 prototype: ranks her turrets early (and her defences bias takes the walls).
    turretRankBiasBp: 8000,
  },
  // Baroness Ledger: "Treasury 3 by 2:30, evolves first, weak before 1:00".
  greedy: {
    ...BASE,
    id: 'greedy',
    treasuryRushLevel: 3,
    treasuryRushByMs: 150000,
    // A2.9.9: cost-averse with powers.
    powerBarBp: 2000,
    // A18.5.8: Economy first (Guildhall is Economy III, v1.1: joins the bias with its pick)
    researchBiasBp: { economy: 8000 },
    opening: ['train:infantry', 'treasury', 'train:ranged', 'treasury|train:infantry'],
    // A16.14.7: never towers (price). Queue item 42: the Mint first (live content has none: her wall as before).
    fortPrefer: ['mint'],
    fortNever: ['tower'],
    // A18.17.11: Hardened heavies.
    sigStyle: { hardened: 2500 },
  },
  // Sgt. Boomsworth: "Trebuchet, Bronze Cannon, Howitzer, Grenadier".
  // A16.14.7: towers.
  artillery: {
    ...BASE,
    id: 'artillery',
    signatureBiasBp: 2500,
    researchBiasBp: { command: 6000, 'troops.ranged': 6000 },
    opening: ['train:infantry', 'train:ranged', 'turret', 'train:ranged|train:infantry'],
    fortPrefer: ['tower'],
    // A18.17.11: artillery (siege range).
    sigStyle: { siegeRange: 2500 },
  },
  // Ada & Ivo: balanced counters.
  counters: { ...BASE, id: 'counters', opening: ['train:infantry', 'train:ranged', 'train:antiArmor|train:heavy'] },
  // Rook: "Counter weight ×1.5, switches within seconds" (the weight comes from content).
  // A18.5.8: "counters your scouted classes".
  // A16.14.7: answers scouted forts with Heavies, siege and artillery.
  // A18.17.11: Shatter and braced answers to the scouted families.
  counterPicker: {
    ...BASE,
    id: 'counterPicker',
    researchScouted: true,
    opening: ['train:ranged', 'train:infantry', 'train:infantry|train:antiArmor'],
    fortAnswer: true,
    sigStyle: { answers: 3000 },
  },
  // Madame Tempest: "Banks powers for evolve moments and clumps".
  powerTiming: {
    ...BASE,
    id: 'powerTiming',
    powerForEvolveMoments: true,
    // A7.4 signature: "Times powers to evolves; baits your power, then waves".
    baitFromTier: 5,
    // A18.5.8: Signal Fires, Reserve Charge (Command III, v1.1: joins the bias with its pick)
    researchBiasBp: { 'command.signal_fires': 12000 },
    opening: ['train:infantry', 'train:ranged', 'train:ranged|train:infantry', 'turret'],
    // A18.17.11: War Cries and supports.
    sigStyle: { warCry: 2500, support: 1000 },
  },
  // The Warden: all-round boss with Legendaries.
  // A16.14.7: the Warden uses any kind.
  boss: { ...BASE, id: 'boss', opening: ['train:infantry', 'train:ranged', 'train:heavy', 'turret|treasury'], fortPrefer: ['tower', 'wall', 'camp', 'trap'] },
  // Echo of You: "Plays your own active War Plan with the Balanced brain".
  mirror: { ...BASE, id: 'mirror' },
  // Lady Angler (the Samurai Age's build, item15-samurai-age.md 7.1): "Lure and ambush". She holds at her flag with
  // pikes and ready swords in front and guns behind (rule 1; her plan's order and the Hold at any tier), gives ground to
  // a big troop (2), drops her ambush behind the foe's shooters (3) and pushes right after the foe evolves (4). Walls and
  // traps; covers and shooters. The shared opening and research: a front-line opening and a defences research bias
  // lost a third of her wins against Pip at tier VI (w2.medieval, 40 matches: 5 against 13 for the Balanced rules).
  ambush: {
    ...BASE,
    id: 'ambush',
    holdAnyTier: true,
    fortPrefer: ['wall', 'trap'],
    sigStyle: { cover: 1500, shooter: 1500 },
    lure: true,
    ambushDrop: true,
    evolvePush: true,
  },
};

const PERSONALITY_IDS = Object.keys(RULES) as PersonalityId[];

function isPersonalityId(v: unknown): v is PersonalityId {
  return typeof v === 'string' && (PERSONALITY_IDS as string[]).includes(v);
}

/** The fields of a content `GeneralDef` (src/content/types.ts) the AI reads. */
export interface GeneralInfo {
  id: string;
  personality: PersonalityId;
  weights: Weights;
  counterWeightBp: number;
  signatureCards: CardId[];
  neverEvolves: boolean;
  scripted: boolean;
  /** Item 55 design-4: the weights of the age's twin (Ada & Ivo), by age id; empty for every other General. */
  ageWeights: Partial<Record<AgeId, Weights>>;
}

const WEIGHT_KEYS: readonly (keyof Weights)[] = ['aggr', 'turret', 'economy', 'greed', 'patience', 'legendary', 'hold'];

/** The Balanced weights (all 50), used when content has no General table (the fakes). */
export const BALANCED_WEIGHTS: Weights = { aggr: 50, turret: 50, economy: 50, greed: 50, patience: 50, legendary: 50, hold: 50 };

function readWeights(v: unknown): Weights | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  const out = { ...BALANCED_WEIGHTS };
  for (const k of WEIGHT_KEYS) {
    const w = o[k];
    if (typeof w !== 'number' || !Number.isFinite(w)) return null;
    out[k] = w;
  }
  return out;
}

/** A General's per-age weights (item 55 design-4), skipping any age whose set is not seven numbers. */
function readAgeWeights(v: unknown): Partial<Record<AgeId, Weights>> {
  if (!v || typeof v !== 'object') return {};
  const out: Partial<Record<AgeId, Weights>> = {};
  for (const [age, w] of Object.entries(v as Record<string, unknown>)) {
    const read = readWeights(w);
    if (read) out[age as AgeId] = read;
  }
  return out;
}

/**
 * Reads one General from `content.generals` (typed as `unknown` in the contract). Returns null when
 * the content has no General table (the fakes) or no such General.
 */
export function readGeneral(content: CompiledContent, id: string): GeneralInfo | null {
  const tables = content.generals as { list?: Record<string, unknown> } | null | undefined;
  const list = tables && typeof tables === 'object' ? tables.list : undefined;
  if (!list || typeof list !== 'object' || !Object.hasOwn(list, id)) return null;
  const g = list[id] as Record<string, unknown> | null;
  if (!g || typeof g !== 'object') return null;
  const personality = isPersonalityId(g.personality) ? g.personality : 'balanced';
  const cards = Array.isArray(g.signatureCards) ? g.signatureCards.filter((c): c is string => typeof c === 'string') : [];
  return {
    id,
    personality,
    weights: readWeights(g.weights) ?? { ...BALANCED_WEIGHTS },
    counterWeightBp: typeof g.counterWeightBp === 'number' && g.counterWeightBp > 0 ? Math.trunc(g.counterWeightBp) : BP,
    signatureCards: cards,
    neverEvolves: g.neverEvolves === true,
    scripted: g.scripted === true,
    ageWeights: readAgeWeights(g.ageWeights),
  };
}

/**
 * The General id whose brain is the plain Balanced brain (all weights 50, no signature): Echo of You
 * (A7.4). The A2.14 balance runs and the tier tests use it.
 */
export const BALANCED_BRAIN_ID = 'echo';

/**
 * The personality rules for a General id, with the content-owned numbers filled in. Unknown ids (and
 * content without a General table) get the plain Balanced brain; `grogg` stays scripted.
 */
export function personalityFor(content: CompiledContent, generalId: string): Personality {
  const g = readGeneral(content, generalId);
  const id: PersonalityId = g?.personality ?? (generalId === 'grogg' ? 'tutorial' : 'mirror');
  const rules = RULES[id];
  return {
    ...rules,
    counterWeightBp: g?.counterWeightBp ?? BP,
    signatureCards: g?.signatureCards ?? [],
    neverEvolves: g?.neverEvolves ?? id === 'tutorial',
    scripted: g?.scripted ?? id === 'tutorial',
  };
}

/** Personality multiplier m = 0.5 + w / 100, in bp (DESIGN A7.2 "Weights"). */
export function weightBp(w: number): number {
  const c = w < 0 ? 0 : w > 100 ? 100 : Math.trunc(w);
  return 5000 + c * 100;
}

/** All seven multipliers of a profile, bp. */
export function weightsBp(w: Weights): Record<keyof Weights, number> {
  return {
    aggr: weightBp(w.aggr),
    turret: weightBp(w.turret),
    economy: weightBp(w.economy),
    greed: weightBp(w.greed),
    patience: weightBp(w.patience),
    legendary: weightBp(w.legendary),
    hold: weightBp(w.hold),
  };
}

export interface BotProfileOptions {
  /** The General shown to the player (or `echo`). */
  generalId: string;
  tier: number;
  /** Extra mistake rate in bp (warm-up matches, A6.8). */
  mistakeBonusBp?: number;
  /**
   * Procedural AI Commanders copy a ladder General's personality (A7.4): pass that General's id. The
   * profile then carries its weights and rules; the display name stays the session's business.
   */
  personalityOf?: string;
  /** A Commander's favourite card: it gets a small train bonus (A7.4). */
  favoriteCard?: CardId;
  /**
   * Marks the profile as a Commander's (`BotProfile.commander`). A profile with `personalityOf` is one anyway; the
   * session passes it explicitly for every `commander:` opponent, with or without a favourite card.
   */
  commander?: boolean;
  /** Replaces the personality's default opening (for example the tutorial's Old Grogg script). */
  openings?: string[];
  /** The match locks this side's stance (`MatchConfig.training.stanceEnabled`), so the bot never toggles it. */
  stanceLocked?: boolean;
  /** Last Stand is automatic-only for this side (`training.manualLastStand`), so the bot never fires it. */
  autoLastStand?: boolean;
  /**
   * The lesson the match teaches (a War Path level's `teaches`, for example `dive`): on drop-3 content the bot fields
   * that lesson's card once an age (`rule:teach:<lesson>`; `sig3.ts` `epicAsk`). Absent: none.
   */
  teaches?: string;
  /** Item 58 phase B's floor phase-in (`BotProfile.arena`, `matchesPlayed`): the player's arena and matches played. */
  arena?: number;
  matchesPlayed?: number;
}

/**
 * Builds the `BotProfile` for a General at a tier from content (weights) and the personality rules
 * (opening). The session (WP11) and the headless tools (WP12) call this; `createBot` accepts any
 * profile, so tests may also build one by hand.
 */
export function botProfile(content: CompiledContent, o: BotProfileOptions): BotProfile {
  const source = o.personalityOf ?? o.generalId;
  const g = readGeneral(content, source);
  const p = personalityFor(content, source);
  const openings = [...(o.openings ?? p.opening)];
  if (o.favoriteCard) openings.push(`favorite:${o.favoriteCard}`);
  if (o.stanceLocked) openings.push('rule:noStance');
  if (o.autoLastStand) openings.push('rule:autoLastStand');
  if (o.teaches) openings.push(`rule:teach:${o.teaches}`);
  return {
    generalId: source,
    tier: o.tier,
    mistakeBonusBp: Math.max(0, Math.trunc(o.mistakeBonusBp ?? 0)),
    weights: g ? { ...g.weights } : { ...BALANCED_WEIGHTS },
    openings,
    ...(o.arena !== undefined ? { arena: Math.max(1, Math.trunc(o.arena)) } : {}),
    ...(o.matchesPlayed !== undefined ? { matchesPlayed: Math.max(0, Math.trunc(o.matchesPlayed)) } : {}),
    // Release review D5: a Commander is told apart by this flag, not by its favourite card (it may have none).
    ...(o.commander || o.personalityOf !== undefined ? { commander: true } : {}),
  };
}
