// DV25 "same gold: two giants or six soldiers?" (developer dilemma). Scouted on the sim 2026-12-10 (seed 3, Industrial):
// 300 gold each way against 1 Steam Golem + 2 Harpoon Gunners. Two Steam Golems fall and kill nothing (the harpoons
// are anti-armour); six Riveters win with 2 left.   <mode>/a: run, contact     <mode>/c: last-stand, end
import { mkdirSync } from 'node:fs';

const TALL = { width: 540, height: 960, dpr: 2 };
const Q = 'left=industrial&right=industrial&seed=3&bg=1f2126&numbers=important&bars=0';

async function take({ open, out }, mode) {
  const dir = `${out}/${mode}`;
  mkdirSync(dir, { recursive: true });
  const s = await open({ ...TALL, query: Q });
  const heroes = mode === 'giants'
    ? await s.army(0, 'steam_golem', 2, 760, -60)
    : await s.army(0, 'riveter', 6, 760, -20);
  const foes = [...(await s.army(1, 'steam_golem', 1, 820, 0)), ...(await s.army(1, 'harpoon_gunner', 2, 760, -40))];
  // as in the scout: both sides charge from the spawn, no holding (holding would bunch the spread line up)
  await s.issue({ t: 'stance', side: 0, mode: 'charge' });
  await s.issue({ t: 'stance', side: 1, mode: 'charge' });
  s.watch({ ids: [...foes, ...heroes] });
  await s.camera({ kind: 'look', x: 1000, w: 620, ground: 0.72, how: { move: 'cut' } });
  await s.camera({ kind: 'fight', wMin: 560, wMax: 700, margin: 140, ground: 0.72, how: { move: 'spring', halfLife: 300 } });
  await s.startClip(`${dir}/a.mp4`, { part: mode });
  s.mark('run');
  await s.until((st, ev) => ev.some((e) => e.ev.e === 'hit'), 400);
  s.mark('contact');
  await s.frames(75);
  await s.endClip();
  // skip the middle without filming (the sim runs on), then film the end: the last enemy falls (swarm) or the
  // last Steam Golem falls (giants)
  const peek = async () => {
    const us = await s.units({});
    const alive = (ids) => us.filter((u) => ids.includes(u.id) && u.hpBp > 0);
    return { f: alive(foes), h: alive(heroes) };
  };
  for (let i = 0; i < 200; i++) {
    const { f, h } = await peek();
    if (f.length === 0 || h.length === 0) break;
    if (mode === 'swarm' ? f.length === 1 && f[0].hpBp < 5000 : h.length === 1 && h[0].hpBp < 5000) break;
    await s.skip(150);
  }
  const live = (st, ids) => (st.watched ?? []).some((w) => ids.includes(w.id) && w.hpBp > 0);
  const done = (st) => !live(st, foes) || !live(st, heroes);
  await s.startClip(`${dir}/c.mp4`, { part: `${mode}-end` });
  s.mark('last-stand');
  await s.until(done, 900);
  s.mark('end-hit');
  await s.timeScale(0.35, 150);
  await s.frames(40);
  await s.timeScale(1, 400);
  await s.frames(45);
  s.mark('end');
  await s.endClip();
  await s.close();
  console.log(`dv25: ${mode}`);
}

export async function record(ctx) {
  for (const mode of ['giants', 'swarm']) {
    if (ctx.only && ctx.only !== mode) continue;
    await take(ctx, mode);
  }
}
