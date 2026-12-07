// DV20 "screen shake or not?" (developer dilemma). The same Medieval fight filmed twice with the same seed: once
// with the capture's screen shake off (shake=0), once at full strength (shake=1). The Lindworm against six Footmen.
//   <mode>.mp4 marks: run, contact, end
const TALL = { width: 540, height: 960, dpr: 2 };

async function take({ open, out }, mode) {
  const s = await open({ ...TALL, query: `left=medieval&right=medieval&seed=4&bg=2a2824&numbers=off&bars=0&shake=${mode === 'shake' ? 1 : 0}` });
  const [hero] = await s.army(0, 'lindworm', 1, 760, 0);
  await s.army(1, 'footman', 6, 800, -20);
  await s.issue({ t: 'stance', side: 0, mode: 'hold', holdP: 760 });
  await s.issue({ t: 'stance', side: 1, mode: 'hold', holdP: 800 });
  await s.skip(1200);
  s.watch({ ids: [hero] });
  await s.camera({ kind: 'track', id: hero, w: 460, lead: 0.22, ground: 0.7, how: { move: 'cut' } });
  await s.issue({ t: 'stance', side: 0, mode: 'charge' });
  await s.issue({ t: 'stance', side: 1, mode: 'charge' });
  await s.startClip(`${out}/${mode}.mp4`, { part: mode });
  s.mark('run');
  await s.until((st, ev) => ev.some((e) => e.ev.e === 'hit'), 600);
  s.mark('contact');
  await s.frames(120);
  s.mark('end');
  await s.endClip();
  await s.close();
  console.log(`dv20: ${mode}`);
}

export async function record(ctx) {
  for (const mode of ['calm', 'shake']) {
    if (ctx.only && ctx.only !== mode) continue;
    await take(ctx, mode);
  }
}
