// DV23 "all at once, or one by one?" (developer dilemma). Scouted on the sim 2026-12-08 (seed 3, Bronze): 6 Hoplites
// against the Hydra. Packed together (gap 20) they win with 1 left; spread out (gap 220, arriving one by one) all six
// fall and the Hydra survives.   <mode>/a: run, contact     <mode>/c: last-stand, end
import { mkdirSync } from 'node:fs';

const TALL = { width: 540, height: 960, dpr: 2 };
const Q = 'left=bronze&right=bronze&seed=3&bg=2d2a24&numbers=important&bars=0';

async function take({ open, out }, mode) {
  const dir = `${out}/${mode}`;
  mkdirSync(dir, { recursive: true });
  const s = await open({ ...TALL, query: Q });
  const heroes = await s.army(0, 'hoplite', 6, 760, mode === 'pack' ? -20 : -220);
  const [hydra] = await s.army(1, 'hydra', 1, 800, 0);
  // as in the scout: both sides charge from the spawn, no holding (holding would bunch the spread line up)
  await s.issue({ t: 'stance', side: 0, mode: 'charge' });
  await s.issue({ t: 'stance', side: 1, mode: 'charge' });
  s.watch({ ids: [hydra, ...heroes] });
  await s.camera({ kind: 'look', x: 1000, w: 620, ground: 0.72, how: { move: 'cut' } });
  await s.camera({ kind: 'fight', wMin: 560, wMax: 700, margin: 140, ground: 0.72, how: { move: 'spring', halfLife: 300 } });
  await s.startClip(`${dir}/a.mp4`, { part: mode });
  s.mark('run');
  await s.until((st, ev) => ev.some((e) => e.ev.e === 'hit'), 400);
  s.mark('contact');
  await s.frames(75);
  await s.endClip();
  // skip the middle without filming (the sim runs on), then film the end: the Hydra falls (pack) or the last
  // Hoplite falls (spread)
  const peek = async () => {
    const us = await s.units({});
    const hy = us.find((u) => u.id === hydra);
    const hops = us.filter((u) => u.side === 0 && u.card === 'hoplite' && u.hpBp > 0).length;
    return { hy: hy && hy.hpBp > 0 ? hy.hpBp : 0, hops };
  };
  for (let i = 0; i < 200; i++) {
    const p = await peek();
    if (p.hy === 0 || p.hops === 0 || (mode === 'pack' ? p.hy < 2500 : p.hops <= 1)) break;
    await s.skip(150);
  }
  const done = (st) => !(st.watched ?? []).some((w) => w.id === hydra && w.hpBp > 0) || !(st.watched ?? []).some((w) => w.side === 0 && w.hpBp > 0);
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
  console.log(`dv23: ${mode}`);
}

export async function record(ctx) {
  for (const mode of ['pack', 'spread']) {
    if (ctx.only && ctx.only !== mode) continue;
    await take(ctx, mode);
  }
}
