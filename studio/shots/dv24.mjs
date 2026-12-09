// DV24 "damage or shields?" (developer dilemma). Scouted on the sim 2026-12-09 (seed 3, Future): eight units against
// the Chrono Titan. Eight Pulse Troopers all fall and the Titan lives on 13 %; four Barrier Troopers in front of four
// Pulse Troopers win with 2 left.   <mode>/a: run, contact     <mode>/c: last-stand, end
import { mkdirSync } from 'node:fs';

const TALL = { width: 540, height: 960, dpr: 2 };
const Q = 'left=future&right=future&seed=3&bg=1f2126&numbers=important&bars=0';

async function take({ open, out }, mode) {
  const dir = `${out}/${mode}`;
  mkdirSync(dir, { recursive: true });
  const s = await open({ ...TALL, query: Q });
  const heroes = mode === 'dps'
    ? await s.army(0, 'pulse_trooper', 8, 760, -20)
    : [...(await s.army(0, 'barrier_trooper', 4, 780, -20)), ...(await s.army(0, 'pulse_trooper', 4, 700, -20))];
  const [hydra] = await s.army(1, 'chrono_titan', 1, 800, 0);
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
  // skip the middle without filming (the sim runs on), then film the end: the Titan falls (mixed) or the last
  // Pulse Trooper falls (dps)
  const peek = async () => {
    const us = await s.units({});
    const hy = us.find((u) => u.id === hydra);
    const hops = us.filter((u) => u.side === 0 && heroes.includes(u.id) && u.hpBp > 0).length;
    return { hy: hy && hy.hpBp > 0 ? hy.hpBp : 0, hops };
  };
  for (let i = 0; i < 200; i++) {
    const p = await peek();
    if (p.hy === 0 || p.hops === 0 || (mode === 'mixed' ? p.hy < 2500 : p.hops <= 1)) break;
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
  console.log(`dv24: ${mode}`);
}

export async function record(ctx) {
  for (const mode of ['dps', 'mixed']) {
    if (ctx.only && ctx.only !== mode) continue;
    await take(ctx, mode);
  }
}
