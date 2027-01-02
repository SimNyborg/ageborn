/**
 * DROP2-BOTS: identity and think-time run (not part of the build). Plays fixed bot-vs-bot matches on a drop's content
 * and prints each match's final sim hash, command count and the bots' think time (the time inside `onTick`).
 *
 *   npx tsx docs/signatures/reports/drop2-review-play/tools/hashRun.ts <drop> <matches> <out.json> [format]
 *
 * Matches cycle through Generals, tiers III-IX and formats (Short, Standard, the one-age Gunpowder and Industrial
 * windows) on seeds 1..n unless `format` is given. Run before and after a change and compare the files.
 */
import fs from 'node:fs';
import type { BotController, FormatId, Side } from '../../../../../src/contracts';
import { contentFor } from '../../../../../src/content/drops';
import { createSim } from '../../../../../src/sim';
import { HeadlessMatch } from '../../../../../tools/lib/driver';
import { matchTickCap } from '../../../../../tools/lib/jobs';
import { loadBots } from '../../../../../tools/lib/modules';
import { baselinePlan, sideConfig } from '../../../../../tools/lib/plans';
import { generalPlan } from '../../../../../tools/signatures/rows';

async function main(): Promise<void> {
  const [dropArg = '0', nArg = '100', out = 'hashes.json', only] = process.argv.slice(2);
  const drop = Number(dropArg);
  const content = contentFor({ signatures: drop });
  const bots = await loadBots();
  const generals = ['kettle', 'ledger', 'rook', 'twins', 'moss', 'pip', 'boomsworth'];
  const formats: FormatId[] = only ? [only as FormatId] : ['short', 'w1.gunpowder', 'w1.industrial', 'standard'];
  const tiers = [3, 5, 7, 9];
  const rows: { seed: number; format: string; g: [string, string]; t: [number, number]; hash: number; ticks: number; commands: number; thinkUs: number; decisions: number }[] = [];
  for (let i = 0; i < Number(nArg); i += 1) {
    const seed = i + 1;
    const format = formats[i % formats.length] as FormatId;
    const g: [string, string] = [generals[i % generals.length] as string, generals[(i + 3) % generals.length] as string];
    const t: [number, number] = [tiers[i % tiers.length] as number, tiers[(i + 1) % tiers.length] as number];
    const plans = g.map((x) => generalPlan(content, x) ?? baselinePlan(content));
    const sim = createSim({ seed, format, content, sides: [0, 1].map((s) => sideConfig(content, plans[s] as ReturnType<typeof baselinePlan>, { level: 7, label: `AI ${g[s]}`, isBot: true })) as never });
    let think = 0;
    let decisions = 0;
    const wrap = (c: BotController): BotController => ({
      snapshotDelayTicks: c.snapshotDelayTicks,
      onTick: (o) => {
        const t0 = performance.now();
        const r = c.onTick(o);
        think += performance.now() - t0;
        decisions += 1;
        return r;
      },
    });
    const ctrl = (s: Side): BotController => wrap(bots.create(content, { generalId: g[s] as string, tier: t[s] as number, side: s, seed, format }));
    const m = new HeadlessMatch(sim, [
      { side: 0, controller: ctrl(0) },
      { side: 1, controller: ctrl(1) },
    ]);
    m.run({ maxTicks: matchTickCap(content, format) });
    rows.push({ seed, format, g, t, hash: sim.hash(), ticks: sim.state.tick, commands: m.commands.length, thinkUs: Math.round(think * 1000), decisions });
  }
  const thinkUs = rows.reduce((a, r) => a + r.thinkUs, 0);
  const decisions = rows.reduce((a, r) => a + r.decisions, 0);
  fs.writeFileSync(out, JSON.stringify({ drop, content: content.hash, thinkUsPerDecision: thinkUs / decisions, rows }, null, 1));
  console.log(`drop ${drop} ${content.hash}: ${rows.length} matches, think ${(thinkUs / decisions).toFixed(2)} us a decision`);
}

void main();
