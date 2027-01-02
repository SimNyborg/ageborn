/**
 * Opponent selection against the AI ladder (DESIGN A6.8, A6.3, A6.10, A7.4, A8, A9.1).
 *
 * Every opponent is an AI and is labeled so (`OpponentSpec.isAI` is always true, A7.1). The one
 * exception is presentation: a Ladder match from Home's Battle (`online`) shows its bot as a generated online
 * player (owner decision 2026-10-07, `onlinePlayer.ts`). That bot is a **recruit** (item 55 design-1): a
 * Commander's brain, seed, tier and level roll with a plan drawn from what a player of that arena plausibly
 * owns (`recruitPlan`, numbers in `content/recruits.ts`) and card levels spread around its level
 * (`recruitLevels`); never The Warden, never a General's War Plan, never a disclosure (design-2).
 *
 * - **Ladder.** Tier from the hidden MMR inside the arena's tier range (`mmr.ts`). After 3 ladder
 *   losses in a row the next opponent is one tier lower (minimum 0) and flagged `warmUp` ("Warm-up
 *   match"). The first ladder match is Captain Kettle (A8 match 3). In Arena 8 The Warden appears in
 *   1 of 5 matches. Otherwise a named General whose tier range holds the tier appears 30% of the time
 *   and a procedural AI Commander ("AI · Name") fills the rest (A7.4).
 * - **Bot level follows the arena**, not the player: every bot card plays at the arena's bot level;
 *   each Commander rolls −1 / 0 / +1 (25 / 50 / 25%) from its seed. Arena 1 bots use Commons and
 *   Rares, Epics from Arena 2. A bot fields its age's Legendary only when the player's loadout for
 *   that age holds one, at the player's level of it. The Warden is the only exception: all five
 *   Legendaries at L9, disclosed on the VS screen (A7.4).
 * - **The level step** (item 58 change 3 step 6, behind `DEPTH_B_LIVE`, off): on the Ladder the tier and the bot's
 *   card level are picked together (`levelStep.ts`), within ±2 of the arena's level and never above
 *   `economy.maxLevel`; the step's level replaces the Commander's ±1 roll, which still draws so the seeded stream
 *   after it is unchanged. The Warden keeps his fixed tier and level; the other modes are untouched.
 * - **Conquest.** The board General at its fixed tier and level, with its personal War Plan, Full War.
 * - **Daily Challenge.** The day's General, modifier and seed at the chosen difficulty's tier,
 *   Standard War at L7 (A15.7).
 * - **Skirmish.** The chosen General (or Echo of You, the player's own plan) at the chosen tier and
 *   format; "Standard levels" puts every card at L7 (the app sets the player's side the same way).
 * - **Tutorial.** Match 1 is Old Grogg (Training match), match 2 Pip Quickstep at tier 0 (A8).
 * - **Seven troops (A18.9).** Every bot plan has 7 troop slots like the player's: General plans carry
 *   seven, the rarity allowance refills every empty or disallowed slot from the allowed cards of that
 *   age, and a shorter plan (Echo of an older save) is padded with empty slots.
 *
 * Opponents are deterministic in the save: previewing and starting the same match give the same spec.
 * A Commander's `generalId` is `commander:<personality General>:<favourite card>`; the app builds its
 * bot profile from it with {@link commanderInfo}.
 */
import type { AgeId, CardId, FormatId, Loadout, MatchResultInput, OpponentSpec, Rarity, SaveDoc, SideConfig, SkirmishOptions, WarPathMatch } from '@/contracts';
import { commanderName, isReleased, levelChapter, LEVEL_STEP_LADDER, type ArenaDef, type Content, type DailyDifficulty, type GeneralDef, type GeneralId } from '@/content';
import { recruits, type RecruitTables } from '@/content/recruits';
import { chanceBp, DEPTH_B_LIVE, fnv1a32, pick, pickWeighted, seedSfc32, type Sfc32State } from '@/core';
import { TURRET_SLOTS, UNIT_SLOTS } from './advisor';
import { formatAges } from './formats';
import { starterLoadout, activePlan, planAverageLevelCenti } from './warplan';
import { levelStepArena, pickTierAndLevel } from './levelStep';
import { dailyDrawAt, defaultDailyDifficulty } from './daily';
import { ladderTier } from './mmr';
import { COMMANDER_ID_PREFIX, FIRST_LADDER_GENERAL, GENERAL_SHARE_BP, META_FLAGS, TUTORIAL_MATCH2 } from './rules';
import { ageCards, arenaOf, inArenaPool, RARITY_INDEX } from './tables';
import type { LocalTime } from './time';
import { levelDef, levelTier, nextLevelId, warPathOf } from './warPath';
import { botLook } from './cosmetics';

export interface OpponentOptions {
  format?: FormatId;
  conquestGeneral?: string;
  skirmish?: SkirmishOptions;
  daily?: { difficulty: DailyDifficulty };
  warPath?: WarPathMatch;
  /**
   * A Ladder request from Home's Battle, shown as the found online player (owner decision 2026-10-07). The
   * Warden never comes through the search (item 55 design-2), and the spec carries no disclosure: a found
   * player is presented as a player, and every disclosure belongs to a labelled AI.
   */
  online?: boolean;
}

type Plan = Partial<Record<AgeId, Loadout>>;

/** The General's definition, or null for unknown ids. */
export function generalDef(t: Content, id: string): GeneralDef | null {
  return (t.generals.list as Record<string, GeneralDef | undefined>)[id] ?? null;
}

/** Builds a Commander's `generalId`. */
export function commanderId(personalityOf: GeneralId, favoriteCard: CardId | null): string {
  return `${COMMANDER_ID_PREFIX}:${personalityOf}:${favoriteCard ?? ''}`;
}

/** The personality General and favourite card of a procedural Commander, or null for other ids. */
export function commanderInfo(generalId: string): { personalityOf: string; favoriteCard: CardId | null } | null {
  const [prefix, personalityOf, favorite] = generalId.split(':');
  if (prefix !== COMMANDER_ID_PREFIX || !personalityOf) return null;
  return { personalityOf, favoriteCard: favorite ? favorite : null };
}

/** A6.8 "new players": the bot mistake-rate bonus for this save's next match, in bp. */
export function newPlayerMistakeBonusBp(s: SaveDoc, t: Content): number {
  const np = t.arenas.ladder.newPlayer;
  return s.matchesPlayed < np.matches ? np.mistakeBonusBp : 0;
}

/**
 * True when the bot of a `mode` match gets A6.8's new-player mistakes: only during the onboarding
 * matches (`newPlayer.matches`, 2 since the owner feedback of 2026-09-28) and never in Skirmish or
 * Quick Battle, where the player picks the difficulty.
 */
export function newPlayerMistakesApply(s: SaveDoc, mode: MatchResultInput['mode'], t: Content): boolean {
  return mode !== 'skirmish' && mode !== 'warPath' && newPlayerMistakeBonusBp(s, t) > 0;
}

/** The player's Legendary per age in the active plan (for the A6.8 Legendary allowance). */
function playerLegendaries(s: SaveDoc, t: Content, ages: readonly AgeId[]): Partial<Record<AgeId, CardId>> {
  const plan = activePlan(s);
  const out: Partial<Record<AgeId, CardId>> = {};
  for (const age of ages) {
    const id = plan?.loadouts[age]?.units.find((u) => u !== null && t.units[u]?.rarity === 'legendary');
    if (id) out[age] = id;
  }
  return out;
}

/** Every unit (summon sources included) and turret at `level`; Legendaries at their own level. */
export function levelsFor(t: Content, level: number, legendary: Readonly<Record<CardId, number>> = {}): Record<CardId, number> {
  const out: Record<CardId, number> = {};
  for (const id of Object.keys(t.units).sort()) out[id] = t.units[id]?.rarity === 'legendary' ? (legendary[id] ?? level) : level;
  for (const id of Object.keys(t.turrets).sort()) out[id] = level;
  return out;
}

function clampLevel(t: Content, level: number): number {
  return Math.max(1, Math.min(t.economy.maxLevel, level));
}

/** A loadout's troops at the A18.9 slot count (an older or shorter plan plays its missing slots as empty). */
function padUnits(ids: readonly (CardId | null)[]): (CardId | null)[] {
  return Array.from({ length: UNIT_SLOTS }, (_, i) => ids[i] ?? null);
}

function fill(ids: (CardId | null)[], pool: readonly CardId[], upTo: number = ids.length): (CardId | null)[] {
  const out = [...ids];
  for (let i = 0; i < out.length && i < upTo; i += 1) {
    if (out[i] !== null) continue;
    const next = pool.find((c) => !out.includes(c));
    if (next) out[i] = next;
  }
  return out;
}

/**
 * The cards a bot of this arena may field (A6.8): at most `maxRarity`, never a Legendary (those follow the
 * player's), shown and released, and a content-wave card only from the arena that drops it (X0: a player there
 * could own it, `cardArena`).
 */
function allowedCard(t: Content, maxRarity: Rarity, arenaIndex: number | null): (id: CardId) => boolean {
  const cap = RARITY_INDEX[maxRarity];
  return (id) => {
    const d = t.units[id] ?? t.turrets[id];
    return !!d && d.rarity !== 'legendary' && RARITY_INDEX[d.rarity] <= cap && !(t.units[id]?.hidden ?? false) && isReleased(t, id) && inArenaPool(t, id, arenaIndex);
  };
}

/** The age's Legendary in place of an Epic (else the last slot) when the player brings one (A6.8). */
function withLegendary(t: Content, age: AgeId, u: (CardId | null)[], legendaries: Partial<Record<AgeId, CardId>>): (CardId | null)[] {
  const legendary = legendaries[age] ? ageCards(t, age).units.find((id) => t.units[id]?.rarity === 'legendary') : undefined;
  if (!legendary || u.includes(legendary)) return u;
  const epic = u.findIndex((id) => id !== null && t.units[id]?.rarity === 'epic');
  const out = [...u];
  out[epic >= 0 ? epic : out.length - 1] = legendary;
  return out;
}

/**
 * A plan limited to the arena's rarity allowance (A6.8): cards above `maxRarity` are replaced by
 * allowed cards of the same age, and the age's Legendary joins where the player brings one.
 */
export function allowedPlan(
  t: Content,
  plan: Plan | null,
  ages: readonly AgeId[],
  maxRarity: Rarity,
  legendaries: Partial<Record<AgeId, CardId>>,
  arenaIndex: number | null = null,
): Plan {
  const allowed = allowedCard(t, maxRarity, arenaIndex);
  const out: Plan = {};
  for (const age of ages) {
    const src = plan?.[age] ?? starterLoadout(t, age);
    const { units, turrets } = ageCards(t, age);
    // A18.9 (owner request 2026-10-07): bots field seven troops like the player. A card above the
    // allowance is replaced, and every empty slot is filled, from the allowed cards of that age.
    const u = withLegendary(t, age, fill(padUnits(src.units).map((id) => (id !== null && allowed(id) ? id : null)), units.filter(allowed)), legendaries);
    const tu = fill(src.turrets.map((id) => (id !== null && allowed(id) ? id : null)), turrets.filter(allowed));
    out[age] = { units: u, turrets: tu, powers: { ...src.powers } };
  }
  return out;
}

/**
 * A General's personal plan for the ages of a format (the starter loadout where it has none). The release
 * gate: a troop or turret whose art has not shipped leaves its slot empty (compile already keeps such cards
 * out of every General plan; this also guards Echo's copy of the player's plan). Powers and forts are
 * gated by the power and fort match rules.
 */
function fullPlan(t: Content, plan: Plan | null, ages: readonly AgeId[]): Plan {
  const out: Plan = {};
  const keep = (id: CardId | null): CardId | null => (id !== null && isReleased(t, id) ? id : null);
  for (const age of ages) {
    const l = plan?.[age] ?? starterLoadout(t, age);
    out[age] = { ...l, units: padUnits(l.units).map(keep), turrets: l.turrets.map(keep) };
  }
  return out;
}

/** Levels of the Legendaries a ladder bot mirrors: the player's own levels (A6.8). */
function mirroredLegendaryLevels(s: SaveDoc, legendaries: Partial<Record<AgeId, CardId>>): Record<CardId, number> {
  const out: Record<CardId, number> = {};
  for (const age of Object.keys(legendaries).sort() as AgeId[]) {
    const id = legendaries[age];
    if (id) out[id] = s.collection[id]?.level ?? 1;
  }
  return out;
}

function side(label: string, loadouts: Plan, levels: Record<CardId, number>, skins: Record<string, string> = {}): SideConfig {
  return { label, isBot: true, loadouts, levels, skins };
}

interface SpecParts {
  generalId: string;
  displayName: string;
  tier: number;
  level: number;
  format: FormatId;
  side: SideConfig;
  seed: number;
  warmUp?: boolean;
  modifiers?: string[];
  disclosures?: string[];
  standardLevels?: boolean;
  teaches?: string;
}

function spec(p: SpecParts): OpponentSpec {
  return {
    generalId: p.generalId,
    displayName: p.displayName,
    isAI: true,
    tier: p.tier,
    level: p.level,
    format: p.format,
    side: p.side,
    modifiers: p.modifiers ?? [],
    seed: p.seed,
    warmUp: p.warmUp ?? false,
    disclosures: p.disclosures ?? [],
    ...(p.standardLevels ? { standardLevels: true } : {}),
    ...(p.teaches ? { teaches: p.teaches } : {}),
  };
}

function seedOf(s: SaveDoc, parts: string): number {
  return fnv1a32(`opponent:${s.createdAt}:${s.matchesPlayed}:${parts}`);
}

/** A named General on the ladder or in the Daily Challenge (rarity allowance applied, except The Warden). */
function ladderGeneral(s: SaveDoc, t: Content, g: GeneralDef, tier: number, arena: ArenaDef, format: FormatId, seed: number, extra: Partial<SpecParts> = {}): OpponentSpec {
  const ages = formatAges(t, format);
  // Item 58 step 6: the level step's level when the Ladder picked one (`extra.level`), else the arena's.
  const level = clampLevel(t, extra.level ?? arena.botLevel);
  let loadouts: Plan;
  let legendaryLevels: Record<CardId, number>;
  if (g.legendaryLevel !== null) {
    // The Warden: his whole plan, every Legendary at his own level (A7.4, disclosed).
    loadouts = fullPlan(t, g.warPlan, ages);
    legendaryLevels = Object.fromEntries(Object.keys(t.units).filter((id) => t.units[id]?.rarity === 'legendary').map((id) => [id, g.legendaryLevel ?? level]));
  } else {
    const legendaries = playerLegendaries(s, t, ages);
    loadouts = allowedPlan(t, g.warPlan, ages, arena.botMaxRarity, legendaries, arena.index - 1);
    legendaryLevels = mirroredLegendaryLevels(s, legendaries);
  }
  return spec({
    generalId: g.id,
    displayName: g.nameKey,
    tier,
    level,
    format,
    side: side(g.nameKey, loadouts, levelsFor(t, level, legendaryLevels)),
    seed,
    disclosures: g.disclosureKeys,
    ...extra,
  });
}

/** A procedural AI Commander (A7.4): seeded personality, name, favourite card, level roll and plan. */
function commander(s: SaveDoc, t: Content, rng: Sfc32State, tier: number, arena: ArenaDef, format: FormatId, seed: number, extra: Partial<SpecParts> = {}): OpponentSpec {
  const ages = formatAges(t, format);
  const personality = pick(rng, t.generals.commanderPersonalities);
  // The Commander belongs to one of this war's ages (queue item 55, T-C8); the same four draws as before.
  const name = commanderName(rng, t.names, ages);
  const roll = t.arenas.ladder.levelRollBp;
  const delta = [-1, 0, 1][pickWeighted(rng, [roll.minus, roll.zero, roll.plus])] ?? 0;
  // Item 58 step 6: the level step replaces the ±1 roll; the roll still draws, so the stream after it is unchanged.
  const level = clampLevel(t, extra.level ?? arena.botLevel + delta);
  const legendaries = playerLegendaries(s, t, ages);
  const loadouts = allowedPlan(t, generalDef(t, personality)?.warPlan ?? null, ages, arena.botMaxRarity, legendaries, arena.index - 1);
  const units = ages.flatMap((age) => loadouts[age]?.units ?? []).filter((id): id is CardId => id !== null);
  const favorite = units.length > 0 ? pick(rng, units) : null;
  return spec({
    generalId: commanderId(personality, favorite),
    displayName: name,
    tier,
    level,
    format,
    side: side(name, loadouts, levelsFor(t, level, mirroredLegendaryLevels(s, legendaries))),
    seed,
    ...extra,
  });
}

/**
 * The ownership weights for an age of an arena (item 55 design-1): the table's, with that arena's override on top
 * in the ages from its `fromAge` on (every age without one).
 */
function ownershipAt(t: Content, arena: ArenaDef, age: AgeId): RecruitTables['ownership'] {
  const o = recruits.byArena[arena.index];
  const applies = o !== undefined && (o.fromAge === undefined || t.order.ages.indexOf(age) >= t.order.ages.indexOf(o.fromAge));
  return applies ? { ...recruits.ownership, ...o.ownership } : recruits.ownership;
}

/** A card's ownership weight for a recruit (item 55 design-1; `content/recruits.ts`), with the brain's lean. */
function recruitWeight(t: Content, id: CardId, own: RecruitTables['ownership'], lean: (typeof recruits.lean)[string] | undefined): number {
  const u = t.units[id];
  const d = u ?? t.turrets[id];
  if (!d || d.rarity === 'legendary') return 0;
  const base = d.starter === true ? own.starter : own[d.rarity];
  const pct = u ? (lean?.troops[u.group] ?? 100) : (lean?.turrets?.[d.rarity] ?? 100);
  return base * pct;
}

/** Draws up to `n` distinct cards from `pool` by weight (no replacement); `keep` narrows each draw. */
function drawCards(rng: Sfc32State, pool: readonly CardId[], weight: (id: CardId) => number, n: number, taken: readonly CardId[], keep: (id: CardId, chosen: readonly CardId[]) => boolean = () => true): CardId[] {
  const out: CardId[] = [];
  while (out.length < n) {
    const chosen = [...taken, ...out];
    const left = pool.filter((id) => !chosen.includes(id) && keep(id, chosen) && weight(id) > 0);
    if (left.length === 0) break;
    const i = pickWeighted(rng, left.map(weight));
    out.push(left[i >= 0 ? i : 0]!);
  }
  return out;
}

/**
 * A found player's War Plan (item 55 design-1): a recruit with a collection of its own. For each age of the
 * window, seven troops drawn by weight from the arena's allowed pool (the starter kit most often, Epics up to the
 * arena's cap), one of each core role group the pool has first, leaning by the brain it plays, and its favourite
 * card always in its own age; two turrets the same way; the brain General's powers. Never a General's list: the
 * draw, not `pool.find`, fills the slots. Seeded by the match, so the search, VS, the battle and the replay agree.
 */
export function recruitPlan(
  t: Content,
  rng: Sfc32State,
  brain: GeneralId,
  ages: readonly AgeId[],
  arena: ArenaDef,
  legendaries: Partial<Record<AgeId, CardId>>,
): { plan: Plan; favorite: CardId | null } {
  const allowed = allowedCard(t, arena.botMaxRarity, arena.index - 1);
  const lean = recruits.lean[brain];
  const ageOf = (id: CardId): AgeId | undefined => (t.units[id] ?? t.turrets[id])?.age;
  const weight = (id: CardId): number => {
    const age = ageOf(id);
    return age ? recruitWeight(t, id, ownershipAt(t, arena, age), lean) : 0;
  };
  const epicCap = recruits.epicCap[Math.min(recruits.epicCap.length - 1, Math.max(0, arena.index - 1))] ?? 0;
  const epics = (ids: readonly CardId[]): number => ids.filter((id) => t.units[id]?.rarity === 'epic').length;
  const underCap = (id: CardId, chosen: readonly CardId[]): boolean => t.units[id]?.rarity !== 'epic' || epics(chosen) < epicCap;
  // The favourite: any troop of the window the recruit could own (A7.4's small train bonus follows it).
  const troopPool = ages.flatMap((age) => ageCards(t, age).units.filter(allowed));
  const favorite = drawCards(rng, troopPool, weight, 1, [], underCap)[0] ?? null;
  const plan: Plan = {};
  for (const age of ages) {
    const { units, turrets } = ageCards(t, age);
    const pool = units.filter(allowed);
    const mine: CardId[] = favorite !== null && pool.includes(favorite) ? [favorite] : [];
    for (const group of recruits.core) {
      if (mine.some((id) => t.units[id]?.group === group)) continue;
      mine.push(...drawCards(rng, pool, weight, 1, mine, (id, chosen) => t.units[id]?.group === group && underCap(id, chosen)));
    }
    mine.push(...drawCards(rng, pool, weight, UNIT_SLOTS - mine.length, mine, underCap));
    const towers = drawCards(rng, turrets.filter(allowed), weight, TURRET_SLOTS, []);
    const src = generalDef(t, brain)?.warPlan?.[age] ?? starterLoadout(t, age);
    plan[age] = {
      units: withLegendary(t, age, padUnits(mine), legendaries),
      turrets: Array.from({ length: TURRET_SLOTS }, (_, i) => towers[i] ?? null),
      powers: { ...src.powers },
    };
  }
  return { plan, favorite };
}

/**
 * A found player's card levels (item 55 design-1): each card of its plan at its level −1, 0 or +1 (the
 * symmetric `levelSpread`, so the expected mean is the level and the gates hold); every other card, summons
 * included, at the level; Legendaries at the player's own levels (A6.8). At the floor or the top level the
 * spread is off, so the mean never drifts. The VS card shows the true mean of these levels.
 */
export function recruitLevels(t: Content, rng: Sfc32State, plan: Plan, level: number, legendary: Readonly<Record<CardId, number>>): Record<CardId, number> {
  const out = levelsFor(t, level, legendary);
  if (level <= 1 || level >= t.economy.maxLevel) return out;
  const sp = recruits.levelSpread;
  const cards = (Object.keys(plan).sort() as AgeId[]).flatMap((age) => [...(plan[age]?.units ?? []), ...(plan[age]?.turrets ?? [])]);
  for (const id of cards) {
    if (id === null || t.units[id]?.rarity === 'legendary') continue;
    out[id] = level + ([-1, 0, 1][pickWeighted(rng, [sp.minus, sp.zero, sp.plus])] ?? 0);
  }
  return out;
}

/**
 * A found player of Ranked (item 55 design-1): a Commander's brain, seed and level roll (the same draws, so the
 * difficulty holds), with a recruit's own plan and spread card levels instead of a General's War Plan.
 * `brain` forces the brain (the first Ladder match: Kettle's, A8 match 3).
 */
function recruit(s: SaveDoc, t: Content, rng: Sfc32State, tier: number, arena: ArenaDef, format: FormatId, seed: number, extra: Partial<SpecParts>, brain?: GeneralId): OpponentSpec {
  const ages = formatAges(t, format);
  const drawn = pick(rng, t.generals.commanderPersonalities);
  const personality = brain ?? drawn;
  // The VS name is the online player's (`onlinePlayer.ts`); this one only stands in before it is dressed.
  const name = commanderName(rng, t.names, ages);
  const roll = t.arenas.ladder.levelRollBp;
  const delta = [-1, 0, 1][pickWeighted(rng, [roll.minus, roll.zero, roll.plus])] ?? 0;
  // Item 58 step 6: the level step replaces the ±1 roll; the roll still draws, so the stream after it is unchanged.
  const level = clampLevel(t, extra.level ?? arena.botLevel + delta);
  const legendaries = playerLegendaries(s, t, ages);
  const { plan, favorite } = recruitPlan(t, rng, personality, ages, arena, legendaries);
  const levels = recruitLevels(t, rng, plan, level, mirroredLegendaryLevels(s, legendaries));
  return spec({
    generalId: commanderId(personality, favorite),
    displayName: name,
    tier,
    level,
    format,
    side: side(name, plan, levels),
    seed,
    ...extra,
  });
}

/** Named Generals that may appear on the ladder at `tier` (never Old Grogg, Echo or The Warden). */
export function ladderGenerals(t: Content, tier: number): GeneralDef[] {
  return t.generals.order
    .map((id) => t.generals.list[id])
    .filter((g): g is GeneralDef => !!g && !g.scripted && !g.mirror && g.offLadder !== true && g.legendaryLevel === null && !!g.tiers && g.tiers[0] <= tier && tier <= g.tiers[1]);
}

function generalOrCommander(s: SaveDoc, t: Content, rng: Sfc32State, tier: number, arena: ArenaDef, format: FormatId, seed: number, extra: Partial<SpecParts>): OpponentSpec {
  const named = ladderGenerals(t, tier);
  if (named.length > 0 && chanceBp(rng, GENERAL_SHARE_BP)) return ladderGeneral(s, t, pick(rng, named), tier, arena, format, seed, extra);
  return commander(s, t, rng, tier, arena, format, seed, extra);
}

function ladderOpponent(s: SaveDoc, t: Content, o: OpponentOptions): OpponentSpec {
  const arena = arenaOf(s, t);
  const rules = t.arenas.ladder;
  const format = o.format && arena.ladderFormats.includes(o.format) ? o.format : (arena.ladderFormats[0] ?? 'short');
  const warmUp = s.lossStreak >= rules.lossProtection.streak;
  // Item 58 step 6 (behind DEPTH_B_LIVE): tier and card level together, nearest rating + edge − 70, ±2 levels.
  const step = DEPTH_B_LIVE ? pickTierAndLevel(LEVEL_STEP_LADDER, { mmr: s.mmr, planAvgCenti: planAverageLevelCenti(s, t, format), ...levelStepArena(t, arena) }) : null;
  const base = step ? step.tier : ladderTier(s.mmr, arena, rules);
  const tier = warmUp ? Math.max(0, base - rules.lossProtection.tierDrop) : base;
  // One draw for every length (bug hunt 2026-10-01 #23): switching Short, Medium or Long on the plate
  // changes the war, not who you fight. The format only shapes the opponent's plan.
  const seed = seedOf(s, 'ladder');
  const rng = seedSfc32(seed);
  const extra: Partial<SpecParts> = { warmUp, ...(step ? { level: step.level } : {}) };
  const kettle = generalDef(t, FIRST_LADDER_GENERAL);
  // Item 55 design-1: a found player is a recruit with its own plan (the first one plays Kettle's brain).
  if (!s.flags[META_FLAGS.ladderPlayed] && kettle) return o.online ? recruit(s, t, rng, tier, arena, format, seed, extra, kettle.id) : ladderGeneral(s, t, kettle, tier, arena, format, seed, extra);
  const warden = generalDef(t, 'warden');
  // Item 55 design-2: the search never finds The Warden. The roll is still drawn, so an online pick re-draws
  // from the same stream exactly as a labelled-AI pick that missed him.
  if (!warmUp && warden?.tiers && chanceBp(rng, arena.wardenChanceBp) && !o.online) return ladderGeneral(s, t, warden, warden.tiers[0], arena, format, seed);
  return o.online ? recruit(s, t, rng, tier, arena, format, seed, extra) : generalOrCommander(s, t, rng, tier, arena, format, seed, extra);
}

/**
 * The Daily Challenge opponent (A15.7): the day's General with its personal War Plan at the chosen
 * difficulty's tier, the day's modifier and match seed (the same for everyone on that date and
 * difficulty), Standard War with every card on both sides at L7. A6.8's Legendary rule still applies.
 */
function dailyOpponent(s: SaveDoc, t: Content, lt: LocalTime, difficulty: DailyDifficulty): OpponentSpec {
  const ch = t.dailyModifiers.challenge;
  const draw = dailyDrawAt(t, lt);
  const g = generalDef(t, draw.generalId) ?? generalDef(t, 'pip');
  if (!g) throw new Error('meta: the content has no Daily Generals');
  const ages = formatAges(t, ch.format);
  const std = ch.standardLevel;
  // The same plan for everyone on that date (A15.7): no arena gate on content-wave cards, so the General's
  // seven troops (A18.9) do not depend on the player's arena (with the gate, a low arena refilled them
  // differently). The Epic cap and the Legendary rule still apply.
  const loadouts = allowedPlan(t, g.warPlan, ages, 'epic', playerLegendaries(s, t, ages), null);
  return spec({
    generalId: g.id,
    displayName: g.nameKey,
    tier: ch.difficulties[difficulty],
    level: std,
    format: ch.format,
    side: side(g.nameKey, loadouts, levelsFor(t, std)),
    seed: draw.matchSeed,
    modifiers: [draw.modifier],
    disclosures: g.disclosureKeys,
    standardLevels: true,
  });
}

function conquestOpponent(s: SaveDoc, t: Content, id: string | undefined): OpponentSpec {
  const board = t.generals.conquest.board;
  const entry = board.find((b) => b.general === id) ?? board[0];
  const g = entry ? generalDef(t, entry.general) : null;
  if (!entry || !g) throw new Error('meta: the content has no Conquest board');
  const format = t.generals.conquest.format;
  const level = clampLevel(t, entry.level);
  const legendary = Object.fromEntries(Object.keys(t.units).filter((u) => t.units[u]?.rarity === 'legendary').map((u) => [u, g.legendaryLevel ?? level]));
  return spec({
    generalId: g.id,
    displayName: g.nameKey,
    tier: entry.tier,
    level,
    format,
    side: side(g.nameKey, fullPlan(t, g.warPlan, formatAges(t, format)), levelsFor(t, level, legendary)),
    seed: seedOf(s, `conquest:${g.id}`),
    disclosures: g.disclosureKeys,
  });
}

function skirmishOpponent(s: SaveDoc, t: Content, o: SkirmishOptions): OpponentSpec {
  const arena = arenaOf(s, t);
  const tier = Math.max(0, Math.min(t.arenas.ladder.maxTier, Math.trunc(o.tier)));
  const ages = formatAges(t, o.format);
  const std = t.arenas.ladder.standardLevel;
  const seed = seedOf(s, `skirmish:${o.generalId}:${tier}:${o.format}:${o.standardLevels ? 1 : 0}`);
  const echo = generalDef(t, 'echo');
  if (o.generalId === 'echo' && echo) {
    // Echo of You mirrors the active plan with the player's levels (A7.4).
    const plan = activePlan(s);
    const loadouts = fullPlan(t, plan?.loadouts ?? null, ages);
    const levels = levelsFor(t, 1);
    for (const id of Object.keys(levels)) levels[id] = o.standardLevels ? std : Math.max(1, s.collection[id]?.level ?? 1);
    const planIds = ages.flatMap((a) => [...(loadouts[a]?.units ?? []), ...(loadouts[a]?.turrets ?? [])]).filter((id): id is CardId => id !== null);
    const avg = planIds.length > 0 ? Math.trunc(planIds.reduce((n, id) => n + (levels[id] ?? 1), 0) / planIds.length) : 1;
    return spec({
      generalId: echo.id,
      displayName: echo.nameKey,
      tier,
      level: o.standardLevels ? std : avg,
      format: o.format,
      side: side(echo.nameKey, loadouts, levels, { ...s.skins.equipped }),
      seed,
      disclosures: [ECHO_DISCLOSURE_KEY],
      standardLevels: o.standardLevels,
    });
  }
  const g = generalDef(t, o.generalId);
  const general = g && !g.scripted && !g.mirror ? g : generalDef(t, 'pip');
  if (!general) throw new Error('meta: the content has no Generals');
  const level = clampLevel(t, o.standardLevels ? std : arena.botLevel);
  const legendary = Object.fromEntries(Object.keys(t.units).filter((u) => t.units[u]?.rarity === 'legendary').map((u) => [u, o.standardLevels ? std : (general.legendaryLevel ?? level)]));
  return spec({
    generalId: general.id,
    displayName: general.nameKey,
    tier,
    level,
    format: o.format,
    side: side(general.nameKey, fullPlan(t, general.warPlan, ages), levelsFor(t, level, legendary)),
    seed,
    // A6.8: The Warden still fields his Legendaries at Standard levels, so the VS screen still says
    // so (at the Standard level, not his own).
    disclosures: o.standardLevels ? (general.legendaryLevel !== null ? [WARDEN_STANDARD_DISCLOSURE_KEY] : []) : general.disclosureKeys,
    standardLevels: o.standardLevels,
  });
}

function tutorialOpponent(s: SaveDoc, t: Content): OpponentSpec {
  const grogg = generalDef(t, 'grogg');
  if (s.matchesPlayed === 0 && grogg) {
    const format: FormatId = 'tutorial';
    return spec({
      generalId: grogg.id,
      displayName: grogg.nameKey,
      tier: 0,
      level: 1,
      format,
      side: side(grogg.nameKey, { ...(grogg.warPlan ?? {}) }, levelsFor(t, 1)),
      seed: seedOf(s, 'tutorial:1'),
      disclosures: grogg.disclosureKeys,
    });
  }
  const pip = generalDef(t, TUTORIAL_MATCH2.general);
  if (!pip) throw new Error('meta: the content has no tutorial General');
  const arena = t.arenas.list[0] ?? arenaOf(s, t);
  return ladderGeneral(s, t, pip, TUTORIAL_MATCH2.tier, arena, TUTORIAL_MATCH2.format, seedOf(s, 'tutorial:2'));
}

/** The Echo of You label (A7.1, A15.3): "AI · Echo of You: an AI playing your War Plan". */
export const ECHO_DISCLOSURE_KEY = 'app.disclosure.echo';

/** The Warden's Legendaries at Standard levels (A6.8: the one exception, disclosed on VS). */
export const WARDEN_STANDARD_DISCLOSURE_KEY = 'app.disclosure.wardenStandard';

/** The VS disclosure of the A6.8 new-player bonus, during the onboarding matches (A15.3). */
export const ROOKIE_DISCLOSURE_KEY = 'app.disclosure.rookie';

/** Picks the opponent for a match (see the module note). */
export function pickOpponentAt(s: SaveDoc, mode: MatchResultInput['mode'], t: Content, lt: LocalTime, o: OpponentOptions = {}): OpponentSpec {
  const spec = pickOpponentRaw(s, mode, t, lt, o);
  // Item 55 design-2: a found player carries no disclosure (each one names a labelled AI's rule). The Rookie line
  // below never applies to it anyway: Ranked opens only after the onboarding matches that carry it (A8).
  if (mode === 'ladder' && o.online) return spec.disclosures.length > 0 ? { ...spec, disclosures: [] } : spec;
  // A15.3: while the bot gets A6.8's extra mistakes, the VS screen says so. A difficulty the player
  // picked (Skirmish, Quick Battle) never gets them (owner feedback 2026-09-28).
  if (newPlayerMistakesApply(s, mode, t) && !spec.disclosures.includes(ROOKIE_DISCLOSURE_KEY)) {
    return { ...spec, disclosures: [...spec.disclosures, ROOKIE_DISCLOSURE_KEY] };
  }
  return spec;
}

function pickOpponentRaw(s: SaveDoc, mode: MatchResultInput['mode'], t: Content, lt: LocalTime, o: OpponentOptions): OpponentSpec {
  switch (mode) {
    case 'ladder':
      return ladderOpponent(s, t, o);
    case 'daily':
      return dailyOpponent(s, t, lt, o.daily?.difficulty ?? defaultDailyDifficulty(s, t));
    case 'conquest':
      return conquestOpponent(s, t, o.conquestGeneral);
    case 'skirmish':
      return skirmishOpponent(s, t, o.skirmish ?? { generalId: 'echo', tier: 0, format: 'short', standardLevels: false });
    case 'tutorial':
      return tutorialOpponent(s, t);
    case 'warPath':
      return warPathOpponent(s, t, o.warPath ?? { level: nextLevelId(s, t), difficulty: warPathOf(s).difficulty });
  }
}

/** The boss base disclosure on VS (A18.7.6). */
export const BOSS_DISCLOSURE_KEY = 'warPath.disclosure.boss';

/**
 * A War Path level (A18.7): the level's General at the level's tier for the difficulty (A18.6.2),
 * with its personal War Plan over the level's window, its cards at the level's bot level, the
 * disclosed modifiers, and for a boss the +HP base and extra turret (`sideMods`, disclosed).
 */
function warPathOpponent(s: SaveDoc, t: Content, m: WarPathMatch): OpponentSpec {
  const level = levelDef(t, m.level) ?? levelDef(t, nextLevelId(s, t));
  if (!level) throw new Error('meta: the content has no War Path');
  const g = generalDef(t, level.general) ?? generalDef(t, 'pip');
  if (!g) throw new Error('meta: the content has no Generals');
  const format = level.format;
  const bot = clampLevel(t, level.botLevel);
  const legendary = Object.fromEntries(Object.keys(t.units).filter((u) => t.units[u]?.rarity === 'legendary').map((u) => [u, g.legendaryLevel ?? bot]));
  // Item 15's merged build: a chapter's levels field the General's loadouts for that chapter (the Moon's Fleet-and-Moon)
  const chapterPlan = g.chapterPlans?.[levelChapter(level.id)];
  const plan = chapterPlan && g.warPlan ? { ...g.warPlan, ...chapterPlan } : g.warPlan;
  const opp = side(g.nameKey, fullPlan(t, plan, formatAges(t, format)), levelsFor(t, bot, legendary));
  if (level.boss) opp.sideMods = { baseHpBp: level.boss.baseHpBp, extraTurret: level.boss.extraTurret };
  // Item 15's merged build: a chapter's own free scene on the AI's half (the Moon's levels show Basalt Moon); the rest of
  // the look is the General's usual bot look (the app keeps a look the spec carries)
  const scene = t.warPath.regions.find((r) => r.age === level.region)?.chapters?.find((c) => c.id === levelChapter(level.id))?.scene;
  if (scene !== undefined) {
    const look = botLook(t, g.id);
    opp.look = { ...look, scenes: { ...(look.scenes ?? {}), [level.region]: `scene.${scene}` } };
  }
  return spec({
    generalId: g.id,
    displayName: g.nameKey,
    tier: levelTier(t, level, m.difficulty),
    level: bot,
    format,
    side: opp,
    seed: seedOf(s, `warPath:${level.id}:${m.difficulty}`),
    modifiers: [...level.modifiers],
    disclosures: [...(level.boss ? [BOSS_DISCLOSURE_KEY] : []), ...g.disclosureKeys],
    ...(level.teaches ? { teaches: level.teaches } : {}),
  });
}
