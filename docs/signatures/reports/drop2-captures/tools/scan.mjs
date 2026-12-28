import { launch, openGame, stage, fastForward } from './lib.mjs';
import { SHOTS } from './shots.mjs';
import fs from 'node:fs';
const only = process.argv[2] ? process.argv[2].split(',') : null;
const seeds = Number(process.argv[3] ?? 8);
const build = process.argv[4] ?? 'dev';
const difficulty = process.argv[5] ?? 'normal';
const b = await launch();
const { page } = await openGame(b, { build });
const out = {};
for (const s of SHOTS.filter((x) => !only || only.includes(x.id))) {
  out[s.id] = [];
  for (let seed = 1; seed <= seeds; seed++) {
    await stage(page, { difficulty, ...s, seed, watch: true });
    await fastForward(page, 20 * 150);
    const log = await page.evaluate(() => window.__d2.log);
    const spawns = {}; for (const r of log) if (r.k.startsWith('spawn.')) spawns[r.k.slice(6) + r.side] = (spawns[r.k.slice(6) + r.side] ?? 0) + 1;
    const beats = log.filter((r) => r.k === s.beat && (s.side === undefined || r.side === s.side));
    const ticksOf = (id) => log.filter((r) => r.k === 'burnTick' && r.id === id).length;
    const f = beats.find((r) => (s.anyX || (r.x >= 300 && r.x <= 1700)) && (s.beat !== 'burn' || ticksOf(r.id) >= 2));
    out[s.id].push({ seed, n: beats.length, tick: f?.tick ?? null, x: f?.x ?? null, card: f?.card ?? null, kinds: [...new Set(log.map((r) => r.k))].join(' ') });
    console.log(s.id, seed, beats.length, f ? `t${f.tick} (${(f.tick / 20).toFixed(1)}s) x${f.x} ${f.card}` : '-', JSON.stringify(spawns));
  }
}
fs.writeFileSync(`scan-${build}-${difficulty}-${only ? only.join('_') : 'all'}.json`, JSON.stringify(out, null, 1));
await b.close();
