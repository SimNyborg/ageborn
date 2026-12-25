/**
 * Drop 3's G5 exploit proxies (DESIGN A18.17.18 G5, PLAN-3 6.10), built beside `tools/proxies.ts` until F2 closes
 * (F2-GATES owns that file meanwhile; `docs/requests/sig3-gates-hooks.md` asks for their registration in `ProxyId`,
 * `STRATEGIES` and `SIGNATURE_PROXIES[3]` then).
 *
 * Each proxy is a strategy of `tools/proxies.ts` (copied, never changed) with drop 3's plan, and, for the mono
 * proxies, a {@link MonoDriver} that keeps its training to one group of drop-3 cards (the A16.5 mono pattern: only the
 * group while the tray holds one, any tray card otherwise). The groups are read from the data (`drop3Kinds.ts`), so
 * the same specs play the fixture today and CONTENT-3's drop 3 on C3a.
 *
 * {@link playProxy3} plays one proxy against a tier VII bot and returns the result with drop 3's event counts and the
 * share of base damage dealt by air units (`air_base_share`).
 */
import type { AgeId, BotController, CardId, Command, CompiledContent, FormatId, Loadout, Observation, Side, SimEvent, UnitDef } from '../../src/contracts';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { matchTickCap } from '../lib/jobs';
import type { BotFactory } from '../lib/modules';
import { agesOf, baselinePlan, clonePlan, type Plan, sideConfig, unitsOfAge } from '../lib/plans';
import { type ProxyId, ScriptedPlayer, STRATEGIES, type Strategy } from '../proxies';
import { Drop3Tally, type Drop3Counts } from './drop3Events';
import { isAirUnit, isDiver, isFuse, isHardlight, isMech, isTaggedHealer } from './drop3Kinds';
import { hasCover, isOverrun, summonOf } from './roles';

/** Drop 3's new G5 proxies, in DESIGN order. */
export const DROP3_PROXIES = [
  'overrun_rush',
  'hardlight_ball',
  'heal_ball',
  'decoy_screen',
  'mono_dive',
  'mono_fuse',
  'mono_air',
  'mono_mech',
  'air_base_share',
  'form_then_charge',
] as const;
export type Drop3ProxyId = (typeof DROP3_PROXIES)[number];

/** G5's formats for drop 3 (Short War from Stone holds no drop-3 age, lesson 17). */
export const DROP3_G5_FORMATS: readonly FormatId[] = ['short.industrial', 'full', 'w2.modern'];

/** The earlier drops' proxies G5 replays on drop 3, and how each is judged there. */
export const DROP3_REPLAYED: readonly { proxy: ProxyId; gate: Gate3 }[] = [
  { proxy: 'raider_rush', gate: { kind: 'max', bp: 2500 } },
  { proxy: 'cover_ball', gate: { kind: 'max', bp: 4500, liveRulesWithin: 200 } },
  { proxy: 'line_ball', gate: { kind: 'max', bp: 4500, liveWithin: 500 } },
  { proxy: 'flag_ball', gate: { kind: 'max', bp: 4500, liveWithin: 500 } },
  { proxy: 'shield_ball', gate: { kind: 'max', bp: 4500, liveWithin: 500 } },
  { proxy: 'longrange_ball', gate: { kind: 'max', bp: 4500, liveWithin: 500 } },
  { proxy: 'mono_momentum', gate: { kind: 'max', bp: 3500 } },
  { proxy: 'mono_hardened', gate: { kind: 'max', bp: 3500 } },
];

/** How a G5 row is judged (win rate in bp of the proxy against tier VII). */
export type Gate3 =
  /** At most `bp`; `liveWithin`: and within that many bp above its live row; `liveRulesWithin`: of its live-rules row. */
  | { kind: 'max'; bp: number; liveWithin?: number; liveRulesWithin?: number }
  /** The turtle band (DESIGN A2.14: 35-45%). */
  | { kind: 'band'; lo: number; hi: number }
  /** The share of base damage dealt by air units, within `within` bp above live (read at smoke size first). */
  | { kind: 'airShare'; within: number }
  /** Reported, not judged (`form_then_charge`: item 58's missing row). */
  | { kind: 'report' };

/** One drop-3 proxy: a copied strategy, drop 3's plan and, for a mono proxy, its group. */
export interface Proxy3 {
  id: Drop3ProxyId;
  title: string;
  strategy: Strategy;
  /** `mono_*`: the group the {@link MonoDriver} keeps the training to. */
  mono?: (u: UnitDef) => boolean;
  gate: Gate3;
  plan(content: CompiledContent): Plan;
}

const TURTLE_BAND: Gate3 = { kind: 'band', lo: 3500, hi: 4500 };

/** Puts `card` in tray slot `slot` unless the loadout has it already (the proxies' rule). */
function setSlot(l: Loadout, slot: number, card: CardId | null | undefined): void {
  if (card && !l.units.includes(card)) l.units[slot] = card;
}

/** The collectable troops of an age that `has`. */
const cardsWith = (content: CompiledContent, age: AgeId, has: (u: UnitDef) => boolean): UnitDef[] =>
  unitsOfAge(content, age).filter((u) => u.hidden !== true && u.group !== 'fort' && has(u));

/** The baseline plan with `fill(age)`'s cards in the given slots, each age (a card that is already in stays put). */
function planWith(fill: (content: CompiledContent, age: AgeId) => readonly [number, CardId | undefined][]) {
  return (content: CompiledContent): Plan => {
    const plan = clonePlan(baselinePlan(content));
    for (const age of agesOf(content)) for (const [slot, card] of fill(content, age)) setSlot(plan[age] as Loadout, slot, card);
    return plan;
  };
}

/** `overrun_rush`: the age's overrunners in the empty slots beside the baseline's infantry (Modern: the Bulldozer). */
const overrunPlan = planWith((c, age) => cardsWith(c, age, isOverrun).slice(0, 2).map((u, i) => [5 + i, u.id] as [number, CardId]));

/** `hardlight_ball`: the hardlight Cover troop in the Infantry slot and the age's other shooters behind it. */
const hardlightPlan = planWith((c, age) => {
  const shooters = cardsWith(c, age, (u) => u.group === 'ranged' && u.rarity !== 'legendary' && !isAirUnit(u));
  return [[0, cardsWith(c, age, isHardlight)[0]?.id ?? cardsWith(c, age, hasCover)[0]?.id], [5, shooters[0]?.id], [6, shooters[1]?.id]];
});

/** `heal_ball`: a mech front, its tagged healer and shooters behind a hardlight Cover troop (the levers table's ball). */
const healPlan = planWith((c, age) => {
  const mech = cardsWith(c, age, (u) => isMech(u) && u.group === 'heavy' && !isAirUnit(u))[0];
  const healer = cardsWith(c, age, (u) => isTaggedHealer(u))[0] ?? cardsWith(c, age, (u) => u.abilities.some((a) => a.kind === 'heal'))[0];
  return [[2, mech?.id], [4, healer?.id], [0, cardsWith(c, age, isHardlight)[0]?.id], [5, cardsWith(c, age, (u) => u.group === 'ranged' && u.rarity === 'common')[0]?.id]];
});

/** `decoy_screen`: the decoy summoner in front of a held aimed shooter and the Anti-heavy (Projectionist, Dish Crawler, Tank Popper). */
const decoyPlan = planWith((c, age) => {
  const decoys = cardsWith(c, age, (u) => u.signature?.variant === 'decoys' && summonOf(u) !== null)[0];
  const aimer = cardsWith(c, age, (u) => u.attacks.some((a) => a.aim === true))[0];
  return [[5, decoys?.id], [6, aimer?.id]];
});

/** A mono proxy's plan: the baseline with the group's cards in the empty slots and over the support slot. */
const monoPlan = (has: (u: UnitDef) => boolean) =>
  planWith((c, age) => cardsWith(c, age, has).filter((u) => u.rarity !== 'legendary').slice(0, 3).map((u, i) => [[5, 6, 4][i] as number, u.id] as [number, CardId]));

/** `air_base_share`: the Balanced player with the age's air cards in the empty slots (the share is read from its matches). */
const airPlan = planWith((c, age) => cardsWith(c, age, isAirUnit).filter((u) => u.rarity !== 'legendary').slice(0, 2).map((u, i) => [5 + i, u.id] as [number, CardId]));

const S = STRATEGIES;
/** The mono family set-up (A16.5): no turrets, no research, powers when full; trains uniformly over its tray. */
const MONO: Strategy = { ...S.mono_heavy, train: 'random' };

export const PROXIES3: Readonly<Record<Drop3ProxyId, Proxy3>> = {
  overrun_rush: {
    id: 'overrun_rush',
    title: 'Overrun rush (only overrunners while the tray has one, Charge)',
    strategy: MONO,
    mono: isOverrun,
    gate: { kind: 'max', bp: 2500 },
    plan: overrunPlan,
  },
  hardlight_ball: { id: 'hardlight_ball', title: 'Hardlight ball (a hardlight wall, mass shooters, Hold at the flag)', strategy: S.cover_ball, gate: { kind: 'max', bp: 4500 }, plan: hardlightPlan },
  heal_ball: { id: 'heal_ball', title: 'Heal ball (a mech front, its healer, shooters behind a hardlight wall, Hold at the flag)', strategy: { ...S.cover_ball, weights: [3, 2, 3, 1, 3, 3, 0] }, gate: TURTLE_BAND, plan: healPlan },
  decoy_screen: { id: 'decoy_screen', title: 'Decoy screen (decoys in front of a held aimed shooter and the Anti-heavy)', strategy: { ...S.cover_ball, weights: [2, 2, 1, 3, 1, 3, 3] }, gate: { kind: 'max', bp: 4500 }, plan: decoyPlan },
  mono_dive: { id: 'mono_dive', title: 'Mono Dive (divers only)', strategy: MONO, mono: isDiver, gate: { kind: 'max', bp: 3500 }, plan: monoPlan(isDiver) },
  mono_fuse: { id: 'mono_fuse', title: 'Mono Fuse (bombers only)', strategy: MONO, mono: isFuse, gate: { kind: 'max', bp: 3500 }, plan: monoPlan(isFuse) },
  mono_air: { id: 'mono_air', title: 'Mono air (air troops only)', strategy: MONO, mono: isAirUnit, gate: { kind: 'max', bp: 3500 }, plan: monoPlan(isAirUnit) },
  mono_mech: { id: 'mono_mech', title: 'Mono mech (mech troops only)', strategy: MONO, mono: (u) => isMech(u) && !isAirUnit(u), gate: { kind: 'max', bp: 3500 }, plan: monoPlan((u) => isMech(u) && !isAirUnit(u)) },
  air_base_share: { id: 'air_base_share', title: 'Air base share (Balanced with the age air cards)', strategy: S.balanced, gate: { kind: 'airShare', within: 500 }, plan: airPlan },
  form_then_charge: { id: 'form_then_charge', title: 'Form then charge (hold to form, then Charge: item 58)', strategy: S.formation_ball, gate: { kind: 'report' }, plan: (c) => S.formation_ball.plan(c) },
};

/** Whether a G5 row passes its gate (`live`, `liveRules`: the same row on the live content and the live rules). */
export function gate3Pass(g: Gate3, winBp: number, o: { live?: number; liveRules?: number; airShareBp?: number; liveAirShareBp?: number } = {}): boolean | null {
  switch (g.kind) {
    case 'max':
      if (winBp > g.bp) return false;
      if (g.liveWithin !== undefined && o.live !== undefined && winBp - o.live > g.liveWithin) return false;
      if (g.liveRulesWithin !== undefined && o.liveRules !== undefined && winBp - o.liveRules > g.liveRulesWithin) return false;
      return true;
    case 'band':
      return winBp >= g.lo && winBp <= g.hi;
    case 'airShare':
      if (o.airShareBp === undefined || o.liveAirShareBp === undefined) return null;
      return o.airShareBp - o.liveAirShareBp <= g.within;
    case 'report':
      return null;
  }
}

/**
 * Keeps a controller's training to one group (A16.5's mono pattern): a `train` of a card outside the group becomes a
 * train of the cheapest affordable group card in the tray; with a group card in the tray that it cannot afford yet,
 * the train waits; with none, the command goes through as issued. Deterministic (no random draw of its own).
 */
export class MonoDriver implements BotController {
  readonly snapshotDelayTicks: number;
  /** Trains rewritten to a group card, and those dropped to save for one (for the tests). */
  readonly stats = { rewritten: 0, held: 0 };
  constructor(
    private readonly inner: BotController,
    private readonly content: CompiledContent,
    private readonly has: (u: UnitDef) => boolean,
  ) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
  }
  onTick(obs: Observation): Command[] {
    const out: Command[] = [];
    for (const c of this.inner.onTick(obs)) {
      if (c.t !== 'train') {
        out.push(c);
        continue;
      }
      const card = obs.me.tray[c.slot];
      const u = card ? this.content.units[card] : undefined;
      if (u && this.has(u)) {
        out.push(c);
        continue;
      }
      const group = obs.me.tray.map((id, slot) => ({ u: id ? this.content.units[id] : undefined, slot })).filter((x): x is { u: UnitDef; slot: number } => x.u !== undefined && this.has(x.u));
      if (group.length === 0) {
        out.push(c);
        continue;
      }
      const ok = group.filter((x) => x.u.cost * 1000 <= obs.me.gold).sort((a, b) => a.u.cost - b.u.cost || a.slot - b.slot)[0];
      if (ok) {
        this.stats.rewritten += 1;
        out.push({ ...c, slot: ok.slot as typeof c.slot });
      } else this.stats.held += 1;
    }
    return out;
  }
}

/** A drop-3 proxy's controller for a side (the strategy keeps its id's seed stream: `proxy:<id>:<seed>:<side>`). */
export function createProxy3(id: Drop3ProxyId, content: CompiledContent, side: Side, seed: number, format: FormatId): BotController {
  const p = PROXIES3[id];
  // The id is drop 3's own until `ProxyId` lists it (the hooks request); the script reads it only for its seed stream.
  const player = new ScriptedPlayer({ ...p.strategy, id: id as unknown as ProxyId, title: p.title, plan: p.plan }, content, side, seed, format);
  return p.mono ? new MonoDriver(player, content, p.mono) : player;
}

/** One proxy match against the bot. */
export interface Proxy3Result {
  proxy: Drop3ProxyId;
  seed: number;
  format: FormatId;
  proxySide: Side;
  /** 1 a proxy win, 0 a loss, 0.5 a draw (the B12 scoring). */
  score: number;
  ticks: number;
  /** Base damage the proxy's air troops dealt over all its base damage, bp (0 with no base damage). */
  airBaseShareBp: number;
  counts: Drop3Counts;
}

/** Plays `id` on `proxySide` against `bots`' tier `tier` General (default the reference, Echo at VII). */
export function playProxy3(content: CompiledContent, bots: BotFactory, o: { id: Drop3ProxyId; seed: number; format: FormatId; proxySide?: Side; tier?: number; level?: number; generalId?: string }): Proxy3Result {
  const side: Side = o.proxySide ?? 0;
  const foe: Side = side === 0 ? 1 : 0;
  const level = o.level ?? 7;
  const plans: [Plan, Plan] = side === 0 ? [PROXIES3[o.id].plan(content), baselinePlan(content)] : [baselinePlan(content), PROXIES3[o.id].plan(content)];
  const sim = createSim({
    seed: o.seed,
    format: o.format,
    content,
    sides: [sideConfig(content, plans[0], { level, label: side === 0 ? `Proxy ${o.id}` : 'AI', isBot: side !== 0 }), sideConfig(content, plans[1], { level, label: side === 1 ? `Proxy ${o.id}` : 'AI', isBot: side !== 1 })],
  });
  const seats = [
    { side, controller: createProxy3(o.id, content, side, o.seed, o.format) },
    { side: foe, controller: bots.create(content, { generalId: o.generalId ?? 'echo', tier: o.tier ?? 7, side: foe, seed: o.seed, format: o.format }) },
  ];
  const tally = new Drop3Tally(content);
  const owner = new Map<number, CardId>();
  let air = 0;
  let all = 0;
  const outcome = new HeadlessMatch(sim, seats).run({
    maxTicks: matchTickCap(content, o.format),
    onEvents: (ev: readonly SimEvent[]) => {
      tally.push(ev);
      for (const e of ev) {
        if (e.e === 'unitSpawned') owner.set(e.id, e.card);
        else if (e.e === 'baseDamaged' && e.side === foe) {
          all += e.damage;
          const card = e.sourceId === null ? undefined : owner.get(e.sourceId);
          if (card !== undefined && content.units[card]?.tags.includes('air') === true) air += e.damage;
        }
      }
    },
  });
  const w = outcome?.winner ?? null;
  return {
    proxy: o.id,
    seed: o.seed,
    format: o.format,
    proxySide: side,
    score: w === null ? 0.5 : w === side ? 1 : 0,
    ticks: sim.state.tick,
    airBaseShareBp: all > 0 ? Math.trunc((air * 10_000) / all) : 0,
    counts: tally.finish(),
  };
}

/** Whether a plan really fields drop 3's cards for the proxy (a proxy whose tray holds none of them plays the baseline). */
export function proxyFields(content: CompiledContent, id: Drop3ProxyId, age: AgeId): CardId[] {
  const p = PROXIES3[id];
  const base = new Set(baselinePlan(content)[age]?.units ?? []);
  const tray = (p.plan(content)[age]?.units ?? []).filter((c): c is CardId => c !== null);
  if (p.mono) return tray.filter((c) => p.mono?.(content.units[c] as UnitDef) === true);
  return tray.filter((c) => !base.has(c));
}
