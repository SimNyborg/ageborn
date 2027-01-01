/**
 * DROP2-PLAY-REVIEW's headless event scan (not part of the build). Plays matches on drop 2's content with the real sim
 * and AI, as `tools/lib/jobs.ts` `playJob` does, and counts the drop-2 events per side and card.
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/eventScan.ts l02 <seeds> <out.json>
 *     wp.gunpowder.l02 (Ledger, w2.medieval) at Normal, both decks, both sides: does Ledger send a charge into the
 *     player's line troops, and does the player's Square form?
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/eventScan.ts levels <seeds> <out.json>
 *     the same for every Gunpowder and Industrial level (which level's General sends a charge into the line?)
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/eventScan.ts bots <seeds> <out.json>
 *     the bots' own use of the drop-2 mechanics: a bot at tier III, V and VII plays the age's baseline plan with the
 *     mechanic's card(s) in its tray against the Balanced bot at tier V on the baseline plan, in the age's one-age war.
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/eventScan.ts control <seeds> <out.json>
 *     the bots rows' control: the same seats and seeds on each age's baseline plan without the card.
 *
 * Seeds 1..n, each played with the subject on both sides. Pure tooling: reads `src/**`, writes only `<out.json>`.
 */
import fs from 'node:fs';
import type { AgeId, BotController, CardId, CompiledContent, FormatId, Loadout, MatchConfig, Side, SimEvent } from '../../../../../src/contracts';
import { createSim } from '../../../../../src/sim';
import { HeadlessMatch } from '../../../../../tools/lib/driver';
import { matchTickCap } from '../../../../../tools/lib/jobs';
import { loadBots, type BotFactory } from '../../../../../tools/lib/modules';
import { baselinePlan, clonePlan, sideConfig, type Plan } from '../../../../../tools/lib/plans';
import { dropContent } from '../../../../../tools/lib/signatures';
import { generalPlan, liveBotLevel, newPlayerPlan, starterDeckPlan, warPathLevels } from '../../../../../tools/signatures/rows';
import { createProxy } from '../../../../../tools/proxies';

type Seat = { kind: 'bot'; general: string; tier: number } | { kind: 'proxy' };

interface Job {
  tag: string;
  seed: number;
  format: FormatId;
  plans: [Plan, Plan];
  seats: [Seat, Seat];
  levels: [number, number];
  subject: Side;
}

interface Tally {
  winner: Side | null;
  ticks: number;
  /** per side: event kind -> count */
  ev: [Record<string, number>, Record<string, number>];
  /** per side: card -> spawned count */
  spawned: [Record<string, number>, Record<string, number>];
  /** charge hits (attackStarted charge) by side, keyed attacker card > target card */
  chargeHits: [Record<string, number>, Record<string, number>];
  /** first tick of selected events per side */
  first: [Record<string, number>, Record<string, number>];
}

function controllerFor(bots: BotFactory, content: CompiledContent, job: Job, side: Side): BotController {
  const s = job.seats[side];
  if (s.kind === 'proxy') return createProxy('balanced', content, side, job.seed, job.format, null);
  // DROP2-BOTS: `SUBJECT_RULES` (comma list of AI rules) for the subject's seat, `OTHER_RULES` for the other one
  const env = side === job.subject ? process.env['SUBJECT_RULES'] : process.env['OTHER_RULES'];
  const rules = env ? env.split(',') : [];
  return bots.create(content, { generalId: s.general, tier: s.tier, side, seed: job.seed, format: job.format, ...(rules.length > 0 ? { rules } : {}) });
}

function play(job: Job, bots: BotFactory, content: CompiledContent): Tally {
  const cfg: MatchConfig = {
    seed: job.seed,
    format: job.format,
    content,
    sides: [
      sideConfig(content, job.plans[0], { level: job.levels[0], label: 'A', isBot: job.seats[0].kind === 'bot' }),
      sideConfig(content, job.plans[1], { level: job.levels[1], label: 'B', isBot: job.seats[1].kind === 'bot' }),
    ],
  };
  const sim = createSim(cfg);
  const match = new HeadlessMatch(sim, [
    { side: 0, controller: controllerFor(bots, content, job, 0) },
    { side: 1, controller: controllerFor(bots, content, job, 1) },
  ]);
  const units = new Map<number, { side: Side; card: CardId }>();
  const t: Tally = { winner: null, ticks: 0, ev: [{}, {}], spawned: [{}, {}], chargeHits: [{}, {}], first: [{}, {}] };
  const bump = (side: Side, k: string): void => {
    t.ev[side][k] = (t.ev[side][k] ?? 0) + 1;
    if (t.first[side][k] === undefined) t.first[side][k] = sim.state.tick;
  };
  const sideOf = (id: number | undefined): Side | null => (id === undefined ? null : (units.get(id)?.side ?? null));
  const out = match.run({
    maxTicks: matchTickCap(content, job.format),
    onEvents: (events: readonly SimEvent[]) => {
      for (const e of events as readonly (SimEvent & Record<string, unknown>)[]) {
        switch (e.e) {
          case 'unitSpawned': {
            const u = e as unknown as { id: number; side: Side; card: CardId; summoned: boolean };
            units.set(u.id, { side: u.side, card: u.card });
            if (!u.summoned) t.spawned[u.side][u.card] = (t.spawned[u.side][u.card] ?? 0) + 1;
            break;
          }
          case 'formed': {
            const f = e as unknown as { side: Side; kind: string };
            bump(f.side, `formed.${f.kind}`);
            break;
          }
          case 'attackStarted': {
            const a = e as unknown as { id: number; targetId: number; charge?: true; focus?: number; shove?: true };
            const s = sideOf(a.id);
            if (s === null) break;
            if (a.charge) {
              bump(s, 'chargeHit');
              const k = `${units.get(a.id)?.card}>${units.get(a.targetId)?.card ?? 'base'}`;
              t.chargeHits[s][k] = (t.chargeHits[s][k] ?? 0) + 1;
            }
            if ((a.focus ?? 0) >= 4) bump(s, 'focus4');
            break;
          }
          case 'charged': {
            const c = e as unknown as { id: number; on: boolean };
            const s = sideOf(c.id);
            if (s !== null && c.on) bump(s, `charged.${units.get(c.id)?.card}`);
            break;
          }
          case 'statusApplied': {
            const st = e as unknown as { id: number; kind: string };
            const s = sideOf(st.id);
            // the burn's victim is on the other side: credit the side that set it
            if (s !== null && st.kind === 'burn') bump((1 - s) as Side, 'burn');
            break;
          }
          case 'backstep':
          case 'trampled':
          case 'rampage':
          case 'tunnel':
          case 'glanced':
          case 'knockback':
          case 'abilityUsed':
          case 'projectileFired': {
            const r = e as unknown as { id?: number; by?: number; from?: number; phase?: string; spoiled?: true; ability?: string; spotted?: true };
            if (e.e === 'trampled') {
              const s = sideOf(r.by);
              if (s !== null) bump(s, 'trampled');
            } else if (e.e === 'tunnel') {
              const s = sideOf(r.id);
              if (s !== null) bump(s, `tunnel.${r.phase}`);
            } else if (e.e === 'knockback') {
              // spoiled: the knocked-back unit's swing was spoiled; credit the other side (the stagger's owner)
              const s = sideOf(r.id);
              if (s !== null && r.spoiled) bump((1 - s) as Side, 'spoiled');
            } else if (e.e === 'abilityUsed') {
              const s = sideOf(r.id);
              if (s !== null) bump(s, `ability.${r.ability}`);
            } else if (e.e === 'projectileFired') {
              const s = sideOf(r.from);
              if (s !== null && r.spotted) bump(s, 'spotted');
            } else if (e.e === 'glanced') {
              const s = sideOf(r.by);
              if (s !== null) bump(s, 'glanced');
            } else {
              const s = sideOf(r.id);
              if (s !== null) bump(s, e.e === 'rampage' ? 'rampage' : e.e);
            }
            break;
          }
          default:
            break;
        }
      }
    },
  });
  t.winner = out?.winner ?? sim.state.outcome?.winner ?? null;
  t.ticks = sim.state.tick;
  return t;
}

/** Puts `cards` into the first free (or last) troop slots of `age` in a copy of `plan`. */
function withCards(plan: Plan, age: AgeId, cards: readonly CardId[]): Plan {
  const p = clonePlan(plan);
  const l = p[age] as Loadout;
  for (const c of cards) {
    if (l.units.includes(c)) continue;
    const free = l.units.indexOf(null);
    if (free >= 0) l.units[free] = c;
    else l.units[l.units.length - 1 - cards.indexOf(c)] = c;
  }
  return p;
}

function both(jobs: Job[], j: Omit<Job, 'subject'>): void {
  jobs.push({ ...j, subject: 0 });
  jobs.push({
    ...j,
    plans: [j.plans[1], j.plans[0]],
    seats: [j.seats[1], j.seats[0]],
    levels: [j.levels[1], j.levels[0]],
    subject: 1,
  });
}

/** War Path levels at Normal, both decks: `ids` (the L02 scan), or every level of the Gunpowder and Industrial regions. */
function levelJobs(content: CompiledContent, seeds: number, ids: readonly string[] | null, prefix: string): Job[] {
  const jobs: Job[] = [];
  const levels = warPathLevels(content, ['gunpowder', 'industrial']).filter((x) => ids === null || ids.includes(x.id));
  if (levels.length === 0) throw new Error('no such level');
  const decks: Record<string, Plan> = { standin: newPlayerPlan(content), starter: starterDeckPlan(content) };
  for (const l of levels) {
    const bot = generalPlan(content, l.general) as Plan;
    const player = liveBotLevel(l.id, l.botLevel);
    for (const [deck, plan] of Object.entries(decks)) {
      for (let s = 1; s <= seeds; s += 1) both(jobs, { tag: `${prefix}${ids === null ? l.id + '.' : ''}${deck}`, seed: s, format: l.format, plans: [plan, bot], seats: [{ kind: 'proxy' }, { kind: 'bot', general: l.general, tier: l.tier }], levels: [player, l.botLevel] });
    }
  }
  return jobs;
}

/** The mechanics and the cards that carry them, by age (PLAN-2 4c's list plus War Cry, Shield Wall, the stagger). */
export const MECHANICS: { id: string; age: AgeId; cards: CardId[] }[] = [
  { id: 'overrun', age: 'stone', cards: ['mammoth_matriarch'] },
  { id: 'rampage', age: 'bronze', cards: ['hydra'] },
  { id: 'burn', age: 'medieval', cards: ['lindworm'] },
  { id: 'backstep', age: 'gunpowder', cards: ['voltigeurs'] },
  { id: 'firingLineG', age: 'gunpowder', cards: ['fusilier'] },
  { id: 'momentumG', age: 'gunpowder', cards: ['cuirassier'] },
  { id: 'warCry', age: 'gunpowder', cards: ['grand_marshal'] },
  { id: 'focus', age: 'industrial', cards: ['steam_driller'] },
  { id: 'tunnel', age: 'industrial', cards: ['sapper'] },
  { id: 'firingLineI', age: 'industrial', cards: ['carbineer'] },
  { id: 'spotting', age: 'industrial', cards: ['flare_spotter', 'trench_mortar'] },
  { id: 'shieldWall', age: 'industrial', cards: ['iron_mantlet'] },
  { id: 'stagger', age: 'industrial', cards: ['steam_tractor'] },
];

function botJobs(content: CompiledContent, seeds: number, control = false, swap = false): Job[] {
  const jobs: Job[] = [];
  const base = baselinePlan(content);
  // the control: each age's baseline plan without the mechanic's card, same seats and seeds (the tier's own effect)
  // the swap rows (DROP2-NUMBERS step 4): the card in place of the baseline card of its own group, not beside it
  if (swap) {
    const swaps: [string, CardId, CardId][] = [['swap-driller', 'harpoon_gunner', 'steam_driller'], ['swap-tractor', 'steam_golem', 'steam_tractor'], ['swap-sapper', 'steam_golem', 'sapper']];
    for (const [id, out, inn] of swaps) {
      const plan = clonePlan(base);
      const l = plan['industrial'] as Loadout;
      l.units = l.units.map((c) => (c === out ? inn : c));
      for (const tier of [3, 5, 7]) for (let s = 1; s <= seeds; s += 1) both(jobs, { tag: `bots.${id}.t${tier}`, seed: s, format: 'w1.industrial' as FormatId, plans: [plan, base], seats: [{ kind: 'bot', general: 'echo', tier }, { kind: 'bot', general: 'echo', tier: 5 }], levels: [7, 7] });
    }
    return jobs;
  }
  const rows = process.env['MECH'] ? MECHANICS.filter((m) => (process.env['MECH'] ?? '').split(',').includes(m.id)) : control ? [...new Set(MECHANICS.map((m) => m.age))].map((age) => ({ id: `control-${age}`, age, cards: [] as CardId[] })) : MECHANICS;
  for (const m of rows) {
    const plan = withCards(base, m.age, m.cards);
    for (const tier of [3, 5, 7]) {
      for (let s = 1; s <= seeds; s += 1) {
        both(jobs, { tag: `bots.${m.id}.t${tier}`, seed: s, format: `w1.${m.age}` as FormatId, plans: [plan, base], seats: [{ kind: 'bot', general: 'echo', tier }, { kind: 'bot', general: 'echo', tier: 5 }], levels: [7, 7] });
      }
    }
  }
  return jobs;
}

async function main(): Promise<void> {
  const [mode, seedsArg, outFile] = process.argv.slice(2);
  const seeds = Number(seedsArg ?? 20);
  const content = dropContent(2, false);
  const bots = await loadBots();
  const jobs = mode === 'l02' ? levelJobs(content, seeds, ['wp.gunpowder.l02'], 'l02.') : mode === 'levels' ? levelJobs(content, seeds, null, 'wp:') : mode === 'bots' ? botJobs(content, seeds) : mode === 'control' ? botJobs(content, seeds, true) : mode === 'swap' ? botJobs(content, seeds, false, true) : [];
  if (jobs.length === 0) throw new Error('mode: l02 or bots');
  const started = Date.now();
  const results: (Omit<Job, 'plans'> & Tally)[] = [];
  for (const [i, j] of jobs.entries()) {
    const t = play(j, bots, content);
    const { plans: _p, ...rest } = j;
    results.push({ ...rest, ...t });
    if ((i + 1) % 50 === 0) console.log(`${i + 1}/${jobs.length} ${Math.round((Date.now() - started) / 1000)} s`);
  }
  fs.writeFileSync(outFile ?? `scan-${mode}.json`, JSON.stringify({ mode, seeds, content: content.hash, ms: Date.now() - started, results }));
  console.log(`done ${jobs.length} matches in ${Math.round((Date.now() - started) / 1000)} s`);
}

void main();
