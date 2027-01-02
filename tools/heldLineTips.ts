/**
 * HELD-LINE-TIP measurement: which loss tip the new-player stand-in (the Balanced script with the new player's plan)
 * would get after each loss, over the War Path (every level, the level's General, tier and bot level) and the Ladder
 * (the eight commander Generals at tiers II-V, Short War). The stand-in owns only the cards in its plan, so the held-line
 * tip names a card only where it has one. Usage: `npx tsx tools/heldLineTips.ts [seedsPerLevel] [seedsPerLadderCell]`.
 */
import type { MatchConfig, Side } from '../src/contracts';
import { content } from '../src/content';
import { createSim } from '../src/sim';
import { HeavyGapDetector } from '../src/app/heavyGap';
import { HeldLineDetector, siegeCardsOf } from '../src/app/heldLine';
import { lossTip, TrickleDetector } from '../src/app/trickle';
import { controller, seatLabel, type MatchJob, type SeatSpec } from './lib/jobs';
import { HeadlessMatch } from './lib/driver';
import { loadBots } from './lib/modules';
import { sideConfig, baselinePlan, type Plan } from './lib/plans';
import { matchTickCap } from './lib/jobs';
import { generalPlan, newPlayerPlan, warPathLevels } from './signatures/rows';

const seedsWp = Number(process.argv[2] ?? 4);
const seedsLadder = Number(process.argv[3] ?? 3);

interface Row { tag: string; general: string; tip: string; tipB: string }

async function main(): Promise<void> {
  const bots = await loadBots();
  const me = newPlayerPlan(content);
  const stand: SeatSpec = { kind: 'proxy', proxy: 'balanced' };
  const jobs: (MatchJob & { general: string })[] = [];
  for (const l of warPathLevels(content, (content as unknown as { warPath: { regions: { age: string }[] } }).warPath.regions.map((r) => r.age) as never)) {
    const plan: Plan = generalPlan(content, l.general) ?? baselinePlan(content);
    for (let k = 0; k < seedsWp; k += 1) {
      jobs.push({ id: jobs.length, tag: 'warPath', seed: 100 + k, format: l.format, level: l.botLevel, plans: [me, plan], seats: [stand, { kind: 'bot', generalId: l.general, tier: l.tier }], subject: 0, general: l.general });
    }
  }
  for (const g of ['pip', 'kettle', 'moss', 'ledger', 'boomsworth', 'twins', 'rook', 'tempest']) {
    const plan: Plan = generalPlan(content, g) ?? baselinePlan(content);
    for (const tier of [2, 3, 4, 5]) {
      for (let k = 0; k < seedsLadder; k += 1) {
        jobs.push({ id: jobs.length, tag: 'ladder', seed: 500 + k, format: 'short', level: 1, plans: [me, plan], seats: [stand, { kind: 'bot', generalId: g, tier }], subject: 0, general: g });
      }
    }
  }
  const rows: Row[] = [];
  let played = 0;
  for (const job of jobs) {
    const side: Side = 0;
    const mine = sideConfig(content, job.plans[0], { level: job.level, label: seatLabel(job.seats[0]), isBot: false });
    // a new player owns what is in the plan
    const owned: Record<string, number> = {};
    for (const lo of Object.values(mine.loadouts)) for (const c of [...(lo?.units ?? []), ...(lo?.turrets ?? [])]) if (c) owned[c] = mine.levels[c] ?? job.level;
    const cfg: MatchConfig = {
      seed: job.seed,
      format: job.format,
      content,
      sides: [mine, sideConfig(content, job.plans[1], { level: job.level, label: seatLabel(job.seats[1]), isBot: true })],
    };
    // the detector's view of the player: it owns only what its plan holds
    const heldCfg: MatchConfig = { ...cfg, sides: [{ ...mine, levels: owned }, cfg.sides[1]] };
    const sim = createSim(cfg);
    const match = new HeadlessMatch(sim, [
      { side: 0, controller: controller(bots, content, job, 0) },
      { side: 1, controller: controller(bots, content, job, 1) },
    ]);
    const trickle = new TrickleDetector(content, side);
    const heavy = new HeavyGapDetector(cfg, side);
    const held = new HeldLineDetector(heldCfg, side);
    // the same match for a player who also owns every siege troop of the war's ages
    const withSiege: Record<string, number> = { ...owned };
    for (const age of content.formats[job.format]?.ages ?? []) for (const c of siegeCardsOf(content, age)) withSiege[c] = 1;
    const heldB = new HeldLineDetector({ ...cfg, sides: [{ ...mine, levels: withSiege }, cfg.sides[1]] }, side);
    const outcome = match.run({
      maxTicks: matchTickCap(content, job.format),
      onEvents: (ev) => {
        trickle.update(ev, sim.state);
        heavy.update(sim.state);
        held.update(ev, sim.state);
        heldB.update(ev, sim.state);
      },
    });
    played += 1;
    const winner = outcome?.winner ?? null;
    if (winner === side || winner === null) continue;
    const tip = lossTip({ won: false, draw: false, trickled: trickle.fired, heavyGap: heavy.gap, heldLine: held.tip() });
    const tipB = lossTip({ won: false, draw: false, trickled: trickle.fired, heavyGap: heavy.gap, heldLine: heldB.tip() });
    rows.push({ tag: job.tag, general: job.general, tip: tip?.key ?? 'none', tipB: tipB?.key ?? 'none' });
  }
  const name = (k: string): string => (k === 'none' ? 'none' : k.replace('app.tip.', ''));
  const table = (pick: (r: Row) => string): string[] => {
    const cell = (xs: Row[]): string => {
      const c = new Map<string, number>();
      for (const r of xs) c.set(name(pick(r)), (c.get(name(pick(r))) ?? 0) + 1);
      return ['heldLine', 'heldLineAdd', 'heldLineGather', 'trickle', 'heavyGap', 'none'].map((k) => `${c.get(k) ?? 0}`).join(' | ');
    };
    const sets: [string, Row[]][] = [
      ['War Path, Moss', rows.filter((r) => r.tag === 'warPath' && r.general === 'moss')],
      ['War Path, others', rows.filter((r) => r.tag === 'warPath' && r.general !== 'moss')],
      ['Ladder, Moss', rows.filter((r) => r.tag === 'ladder' && r.general === 'moss')],
      ['Ladder, others', rows.filter((r) => r.tag === 'ladder' && r.general !== 'moss')],
      ['All', rows],
    ];
    return ['| Losses | n | held line (in plan) | held line (add) | held line (gather) | wave | heavy gap | none |', '|---|---|---|---|---|---|---|---|', ...sets.map(([k, xs]) => `| ${k} | ${xs.length} | ${cell(xs)} |`)];
  };
  console.log(`played ${played}, losses ${rows.length}`);
  console.log('A. owns only its plan\n' + table((r) => r.tip).join('\n'));
  console.log('B. also owns every siege troop of the war\'s ages\n' + table((r) => r.tipB).join('\n'));
}

void main();
