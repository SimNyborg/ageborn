/**
 * WAR-PATH-WALLS part 3: does "Charge with a siege troop" beat Moss's held line? A scripted player that does only
 * that (the orchestrator's brief, 2027-01-02):
 *
 * - the baseline plan of each age with the age's siege troop in its first empty slot (role `siege`; an age without
 *   one, the Gunpowder Age, takes its `artillery` troop), trained by the Balanced script with that slot weighted in and
 *   saved for when picked (`savePick`: the Balanced script otherwise re-rolls past a 200-gold card);
 * - Hold at the flag (800) until its army is worth at least 1.5 times the enemy troops standing in the enemy's half
 *   (in front of the turrets) and holds at least one siege troop; then Charge until every troop of that wave is gone;
 *   then Hold again and build the next one. While enemy troops stand in its own half it holds (it defends first).
 *
 * The Balanced script's own stance orders are dropped; everything else it does (training, research, turrets, evolve,
 * powers) is kept, so the stance rule is the only difference from the Balanced reference.
 *
 *   npx tsx tools/signatures/siegeWave.ts [--ids wp.a,wp.b] [--seeds 40] [--arms live,drop1] [--edge 15000] [--patch f.json]
 */
import type { AgeId, BotController, CardId, Command, CompiledContent, FormatId, Observation, Side, UnitDef } from '../../src/contracts';
import { content as liveContent } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { PATCH_ENV, patchedGameContent } from '../lib/patch';
import { setSignatureDrop } from '../lib/signatures';
import { matchTickCap } from '../lib/jobs';
import { type BotFactory, loadBots } from '../lib/modules';
import { agesOf, baselinePlan, clonePlan, type Plan, sideConfig, unitsOfAge } from '../lib/plans';
import { type ProxyId, ScriptedPlayer, STRATEGIES } from '../proxies';
import { generalPlan } from './rows';
import { mapLevels, type MapLevel } from './warPathMap';

/** The wave must be worth this much (bp) of the enemy troops in their half before it charges. */
export const WAVE_EDGE_BP = 15_000;
/** The Hold flag (own-side p, lu). */
export const WAVE_FLAG = 800;
const HALF = 1_000_000;

/** The age's siege troop: its cheapest non-Legendary `siege` troop, else its `artillery` troop, else none. */
export function siegeTroop(content: CompiledContent, age: AgeId): UnitDef | null {
  const pool = unitsOfAge(content, age).filter((u) => u.hidden !== true && u.rarity !== 'legendary');
  const by = (role: string): UnitDef | undefined => pool.filter((u) => u.role === role).sort((a, b) => a.cost - b.cost || (a.id < b.id ? -1 : 1))[0];
  return by('siege') ?? by('artillery') ?? null;
}

/** The baseline plan with each age's siege troop in its first empty slot (slot 5 in the baseline). */
export function siegePlan(content: CompiledContent): Plan {
  const plan = clonePlan(baselinePlan(content));
  for (const age of agesOf(content)) {
    const l = plan[age];
    const s = siegeTroop(content, age);
    if (!l || !s || l.units.includes(s.id)) continue;
    const free = l.units.indexOf(null);
    if (free >= 0) l.units[free] = s.id;
  }
  return plan;
}

export interface WaveStats {
  charges: number;
  /** Charges that had a siege troop alive when they started (all of them, by the rule). */
  siegeTrained: number;
}

/** The stance rule on top of the Balanced script (see the module doc). */
export class SiegeWaveDriver implements BotController {
  /** The wave's edge over the enemy troops in their half (bp, default {@link WAVE_EDGE_BP}). */
  edgeBp = WAVE_EDGE_BP;
  readonly snapshotDelayTicks: number;
  readonly stats: WaveStats = { charges: 0, siegeTrained: 0 };
  private wave: Set<number> | null = null;
  private lastOrder: { mode: 'hold' | 'charge'; tick: number } | null = null;
  private readonly siegeIds: Set<CardId>;
  private readonly seenSiege = new Set<number>();
  constructor(
    private readonly inner: BotController,
    private readonly content: CompiledContent,
  ) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
    this.siegeIds = new Set(agesOf(content).map((a) => siegeTroop(content, a)?.id).filter((x): x is CardId => x !== undefined));
  }
  private value(card: CardId): number {
    const u = this.content.units[card];
    return u ? (u.cost > 0 ? u.cost : (u.aiValue ?? 0)) : 0;
  }
  onTick(obs: Observation): Command[] {
    const out: Command[] = this.inner.onTick(obs).filter((c) => c.t !== 'stance');
    const mine = obs.units.filter((u) => u.side === obs.side && u.fort === undefined && !u.summoned);
    const foes = obs.units.filter((u) => u.side !== obs.side && u.fort === undefined);
    for (const u of mine) if (this.siegeIds.has(u.card) && !this.seenSiege.has(u.id)) {
      this.seenSiege.add(u.id);
      this.stats.siegeTrained += 1;
    }
    if (this.wave) {
      const alive = mine.some((u) => this.wave?.has(u.id) === true);
      if (!alive) this.wave = null;
    } else {
      const inMyHalf = foes.some((u) => u.p < HALF);
      const mineValue = mine.reduce((s, u) => s + this.value(u.card), 0);
      const front = foes.filter((u) => u.p >= HALF).reduce((s, u) => s + this.value(u.card), 0);
      const hasSiege = mine.some((u) => this.siegeIds.has(u.card));
      if (!inMyHalf && hasSiege && mineValue * 10_000 >= front * this.edgeBp && mine.length > 0) {
        this.wave = new Set(mine.map((u) => u.id));
        this.stats.charges += 1;
      }
    }
    const want: 'hold' | 'charge' = this.wave ? 'charge' : 'hold';
    const stale = this.lastOrder === null || this.lastOrder.mode !== want || obs.tick - this.lastOrder.tick > 40;
    const shows = want === 'charge' ? obs.me.stance === 'charge' : obs.me.stance === 'hold' && obs.me.holdP === WAVE_FLAG;
    if (!shows && stale) {
      const order: Command = want === 'charge' ? { t: 'stance', side: obs.side, mode: 'charge' } : { t: 'stance', side: obs.side, mode: 'hold', holdP: WAVE_FLAG };
      out.push(order);
      this.lastOrder = { mode: want, tick: obs.tick };
    }
    return out;
  }
}

export function createSiegeWave(content: CompiledContent, side: Side, seed: number, format: FormatId): SiegeWaveDriver {
  const plan = siegePlan(content);
  const strategy = { ...STRATEGIES.balanced, id: 'balanced' as ProxyId, title: 'Siege wave', weights: [4, 3, 2, 2, 1, 3, 0] as [number, number, number, number, number, number, number], stance: 'hold' as const, holdP: WAVE_FLAG, savePick: true, plan: () => plan };
  return new SiegeWaveDriver(new ScriptedPlayer(strategy, content, side, seed, format), content);
}

export interface WaveResult {
  score: number;
  charges: number;
  siegeTrained: number;
  ticks: number;
}

/** One War Path level: the siege-wave script on `side` against the level's General at its Normal tier. */
export function playSiegeWave(content: CompiledContent, bots: BotFactory, l: MapLevel, seed: number, side: Side, edgeBp = WAVE_EDGE_BP): WaveResult {
  const foe: Side = side === 0 ? 1 : 0;
  const me = siegePlan(content);
  const them = generalPlan(content, l.general) ?? baselinePlan(content);
  const cfg = (s: Side) => (s === side ? sideConfig(content, me, { level: l.playerLevel, label: 'Siege wave', isBot: false }) : sideConfig(content, them, { level: l.botLevel, label: l.general, isBot: true }));
  const sim = createSim({ seed, format: l.format, content, sides: [cfg(0), cfg(1)] });
  const driver = createSiegeWave(content, side, seed, l.format);
  driver.edgeBp = edgeBp;
  const seats = [
    { side, controller: driver as BotController },
    { side: foe, controller: bots.create(content, { generalId: l.general, tier: l.tier, side: foe, seed, format: l.format }) },
  ];
  const outcome = new HeadlessMatch(sim, seats).run({ maxTicks: matchTickCap(content, l.format) });
  const w = outcome?.winner ?? null;
  return { score: w === null ? 0.5 : w === side ? 1 : 0, charges: driver.stats.charges, siegeTrained: driver.stats.siegeTrained, ticks: sim.state.tick };
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main(): Promise<void> {
  const ids = (arg('--ids') ?? '').split(',').filter((x) => x.length > 0);
  const seeds = Number(arg('--seeds') ?? 40);
  const arms = (arg('--arms') ?? 'live,drop1').split(',');
  const edge = Number(arg('--edge') ?? WAVE_EDGE_BP);
  const patch = arg('--patch');
  if (patch) process.env[PATCH_ENV] = patch;
  const bots = await loadBots();
  console.log(`bots: ${bots.source}; edge ${edge} bp${patch ? `; patch ${patch}` : ''}`);
  for (const arm of arms) {
    setSignatureDrop(arm === 'drop1' ? 1 : 0);
    const content = patch ? patchedGameContent() : arm === 'drop1' ? contentFor({ signatures: 1 }) : liveContent;
    for (const l of mapLevels(content).filter((x) => ids.includes(x.id))) {
      const rs: WaveResult[] = [];
      for (let k = 0; k < seeds; k += 1) for (const side of [0, 1] as const) rs.push(playSiegeWave(content, bots, l, 1 + k, side, edge));
      const pct = (rs.reduce((s, r) => s + r.score, 0) * 100) / rs.length;
      const charges = rs.reduce((s, r) => s + r.charges, 0) / rs.length;
      const siege = rs.reduce((s, r) => s + r.siegeTrained, 0) / rs.length;
      const noCharge = rs.filter((r) => r.charges === 0).length;
      console.log(`${arm} ${l.id} ${l.role} ${l.general}(${l.tier}) | siege wave ${pct.toFixed(1)}% of ${rs.length} | charges a match ${charges.toFixed(2)} | siege troops a match ${siege.toFixed(2)} | matches with no charge ${noCharge}`);
    }
  }
}

if (process.argv[1]?.endsWith('siegeWave.ts')) void main();
