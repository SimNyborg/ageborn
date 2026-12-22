// REVIEW job 9 probe: frame-exact captures of a sigfx real scene (?dev=1#sigfx) at game scale.
// node sigcap.mjs --scene r.legion --out DIR [--vw 844 --vh 390 --dpr 1] [--every 40] [--custom scenes.json]
//   [--kinds charged,glanced,...] [--after 0,6,12] [--q lite=1] [--maxShots 30] [--crop]
// --custom: a JSON file { "<name>": { title, format, placements, ticks } } injected into REAL_SCENES at run time.
// Writes DIR/<scene>_t<tick>.png, DIR/<scene>.log.json (drop-1 events), DIR/<scene>.anims.json.
import { chromium } from 'playwright';
import fs from 'node:fs';
const a = Object.fromEntries(process.argv.slice(2).reduce((acc, v, i, arr) => (v.startsWith('--') ? [...acc, [v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']] : acc), []));
const scene = a.scene, out = a.out; fs.mkdirSync(out, { recursive: true });
const vw = +(a.vw ?? 844), vh = +(a.vh ?? 390), dpr = +(a.dpr ?? 1);
const every = +(a.every ?? 0), maxShots = +(a.maxShots ?? 30);
const kinds = (a.kinds ?? 'charged,formed,glanced,raidPast,plundered,testudo,attackStarted,abilityUsed,hit').split(',');
const after = (a.after ?? '0,8').split(',').map(Number);
const port = a.port ?? '5173';
const at = new Set((a.at ?? '').split(',').filter(Boolean).map(Number));
const stopAt = at.size ? Math.max(...at) : Infinity;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: dpr });
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(`http://localhost:${port}/?dev=1${a.q ? '&' + a.q : ''}#sigfx`);
await p.waitForFunction(() => window.__sigfx?.ready === true, null, { timeout: 60000 });
if (a.custom) {
  const custom = JSON.parse(fs.readFileSync(a.custom, 'utf8'));
  await p.evaluate(async (c) => { const m = await import('/src/dev/sigfx/real.ts'); Object.assign(m.REAL_SCENES, c); window.__sigfx.scenes.push(...Object.keys(c)); }, custom);
}
await p.evaluate((s) => window.__sigfx.load(s), scene);
await p.waitForTimeout(1500);
const ticks = await p.evaluate(async (s) => (await import('/src/dev/sigfx/real.ts')).REAL_SCENES[s]?.ticks ?? 400, scene);
const seen = new Set(); const plan = new Map(); let shots = 0; let lastLen = 0;
const key = (e) => e.e === 'attackStarted' ? `aS.${e.charge ? 'charge' : e.shove ? 'shove' : 'aim'}` : e.e === 'abilityUsed' ? `ab.${e.ability}` : e.e === 'glanced' ? `gl.${e.kind ?? ''}` : e.e === 'formed' ? `f.${e.kind}` : e.e === 'testudo' ? `t.${e.phase ?? e.state ?? ''}` : e.e === 'hit' ? `hit.${e.shatter ? 'shatter' : 'hard'}` : e.e;
for (let t = 0; t < ticks; t++) {
  await p.evaluate(() => { window.__sigfx.step(25); window.__sigfx.step(25); });
  const tick = await p.evaluate(() => window.__sigfx.tick());
  const log = await p.evaluate((n) => window.__sigfx.log().slice(n), lastLen); lastLen += log.length;
  for (const e of log) { if (!kinds.includes(e.e)) continue; const k = key(e); if (!seen.has(k)) { seen.add(k); for (const d of after) plan.set(tick + d, (plan.get(tick + d) ?? []).concat(k + (d ? `+${d}` : ''))); } }
  const want = at.size ? (at.has(tick) ? ['at'] : null) : plan.get(tick) || (every && tick % every === 0 ? ['every'] : null);
  if (tick > stopAt) break;
  if (want && shots < maxShots) { shots++; await p.screenshot({ path: `${out}/${scene}_t${String(tick).padStart(4, '0')}.png` }); fs.appendFileSync(`${out}/${scene}.shots.txt`, `${tick} ${want.join(' ')}\n`); }
}
fs.writeFileSync(`${out}/${scene}.log.json`, JSON.stringify(await p.evaluate(() => window.__sigfx.log())));
fs.writeFileSync(`${out}/${scene}.anims.json`, JSON.stringify(await p.evaluate(() => window.__sigfx.anims())));
console.log(JSON.stringify({ scene, ticks, shots, seen: [...seen], errs: errs.slice(0, 3) }));
await b.close();
