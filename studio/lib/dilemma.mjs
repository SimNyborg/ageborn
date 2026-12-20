// Shared shot and edit for the "same gold: A or B?" developer dilemmas (DV28 on). One config per Reel in
// shots/dvNN.mjs and reels/dvNN.mjs. Armies are placed exactly as in the scout (tools/scout.ts via
// scout_batch: p0 760 for us, 820 for the enemy, each extra group 80 px further back, gap -30), so the filmed
// result matches the scouted one. Every take films two parts: <mode>/a (run, contact) and <mode>/c (last-stand, end).
import { mkdirSync, readFileSync } from 'node:fs';
import { loadClip, Timeline } from './edit.mjs';

const TALL = { width: 540, height: 960, dpr: 2 };

async function place(s, side, groups, p0) {
  const ids = [];
  let x = p0;
  for (const [card, n] of groups) {
    ids.push(...(await s.army(side, card, n, x, -30)));
    x -= 80;
  }
  return ids;
}

/** cfg: { id, age, A: [[card, n]], B: [[card, n]], E: [[card, n]], wins: { A: bool, B: bool } } */
export function dilemmaShot(cfg) {
  // ageR: the enemy's age when it differs (cross-age "how many?" Reels); sky: a backdrop sky such as winterfall (snow)
  const Q = `left=${cfg.age}&right=${cfg.ageR ?? cfg.age}&scenes=game&seed=3&bg=1f2126&numbers=important&bars=0${cfg.sky ? `&sky=${cfg.sky}` : ''}`;
  async function take({ open, out }, mode) {
    const dir = `${out}/${mode}`;
    mkdirSync(dir, { recursive: true });
    const s = await open({ ...TALL, query: Q });
    const heroes = await place(s, 0, cfg[mode], 760);
    const foes = await place(s, 1, cfg.E, 820);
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
    const wins = cfg.wins[mode];
    for (let i = 0; i < 400; i++) {
      const us = await s.units({});
      const alive = (ids) => us.filter((u) => ids.includes(u.id) && u.hpBp > 0);
      const f = alive(foes), h = alive(heroes);
      if (f.length === 0 || h.length === 0) break;
      if (wins ? f.length === 1 && f[0].hpBp < 5000 : h.length === 1 && h[0].hpBp < 5000) break;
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
    console.log(`${cfg.id}: ${mode}`);
  }
  return async function record(ctx) {
    for (const mode of ['A', 'B']) {
      if (ctx.only && ctx.only !== mode) continue;
      await take(ctx, mode);
    }
  };
}

/**
 * cfg: { id, num, file, music, hook: [line1, line2, line3], A: { badge, short, result: [l1, l2], left },
 * B: { ... } } where result colours follow who won (gold for a win, orange for a loss).
 */
export function dilemmaEdit(cfg) {
  return async function edit() {
    const OFF = JSON.parse(readFileSync(new URL(`../work/${cfg.id}/offsets.json`, import.meta.url)));
    const T = new Timeline(cfg.id, { bg: '#1f2126' });
    const F = (s) => T.f(s);
    const at = (k) => F(OFF[k][0]);
    const fit = (clip, from, to, dur, look = {}) => T.add(clip, Math.max(0, from), Math.min(clip.frames, to), { rate: (Math.min(clip.frames, to) - Math.max(0, from)) / dur, look });
    const pa = loadClip(cfg.id, 'A/a');
    const pc = loadClip(cfg.id, 'A/c');
    const sa = loadClip(cfg.id, 'B/a');
    const sc = loadClip(cfg.id, 'B/c');
    // hook: A runs in under the question; A's fight; A's end; B's fight; B's end; the two results; the vote
    fit(pa, 0, pa.m('contact'), at('lA'), { zoom: [1.0, 1.06], origin: [540, 1250] });
    const a1 = fit(pa, pa.m('contact'), pa.frames, at('rA') - T.t, { cutIn: 'flash', shakes: [{ at: 0, dur: 12, amp: 12 }] });
    const a2 = fit(pc, pc.m('end-hit') - 40, pc.frames, at('lB') - T.t, { cutIn: 'punch' });
    const aEnd = a2.map(pc.m('end-hit'));
    const b1 = fit(sa, 0, sa.frames, at('rB') - T.t, { cutIn: 'flash' });
    const b2 = fit(sc, sc.m('end-hit') - 60, sc.frames, at('lq') - T.t, { cutIn: 'punch' });
    const bEnd = b2.map(sc.m('end-hit'));
    const half = Math.max(F(1.2), Math.floor((F(OFF.end + 1.0) - T.t) / 3));
    const c1 = T.add(pc, pc.frames - 1, pc.frames, { look: { freeze: true, cutIn: 'punch' }, sfx: false, at: T.t, dur: half });
    T.t = c1.at + half;
    const c2 = T.add(sc, sc.frames - 1, sc.frames, { look: { freeze: true, cutIn: 'punch' }, sfx: false, at: T.t, dur: half });
    T.t = c2.at + half;
    const qAt = T.t;
    const qDur = Math.max(F(1.4), F(OFF.end + 1.0) - qAt);
    T.add(sc, sc.frames - 1, sc.frames, { look: { freeze: true }, sfx: false, at: qAt, dur: qDur });
    T.t = qAt + qDur;
    const endAt = T.t;
    const endDur = F(1.6);
    T.add(sc, sc.frames - 1, sc.frames, { look: { freeze: true }, sfx: false, at: endAt, dur: endDur });
    T.t = endAt + endDur;
    const total = T.t;
    const col = (o) => (o.won ? 'gold' : 'orange');
    const q = cfg.question ?? ['A or B?', 'Comment below'];
    const [h1, h2, h3] = cfg.hook;
    T.overlay('badge', 4, a1.at - 4, { text: cfg.badge ?? `DEVLOG #${cfg.num}  DILEMMA`, y: 200, color: '#ffd466', size: 52 });
    T.overlay('title', 0, a1.at, { y: 470, stagger: 4, lines: [{ text: h1, size: 120, fill: 'white' }, { text: h2, size: 104, fill: 'gold', gap: 6 }, { text: h3, size: 104, fill: 'gold', gap: 2 }] });
    T.overlay('badge', a1.at + 2, b1.at - a1.at - 2, { text: `OPTION A  ${cfg.A.badge}`, y: 300, color: '#ff9a4a', size: 60 });
    T.overlay('flash', aEnd, 8, { peak: 0.6 });
    T.overlay('title', aEnd + 2, b1.at - aEnd - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: cfg.A.result[0], size: 120, fill: 'white' }, { text: cfg.A.result[1], size: 150, fill: col(cfg.A), gap: 4 }] });
    T.overlay('badge', b1.at + 2, c1.at - b1.at - 2, { text: `OPTION B  ${cfg.B.badge}`, y: 300, color: '#9fe7ff', size: 60 });
    T.overlay('flash', bEnd, 8, { peak: 0.6 });
    T.overlay('title', bEnd + 2, c1.at - bEnd - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: cfg.B.result[0], size: 120, fill: 'white' }, { text: cfg.B.result[1], size: 150, fill: col(cfg.B), gap: 4 }] });
    T.overlay('badge', c1.at + 2, half - 2, { text: `A  ${cfg.A.short}`, y: 300, color: '#ff9a4a', size: 60 });
    T.overlay('title', c1.at + 2, half - 2, { y: 470, burst: true, lines: [{ text: cfg.A.leftText ?? `${cfg.A.left} left`, size: 160, fill: col(cfg.A) }] });
    T.overlay('badge', c2.at + 2, half - 2, { text: `B  ${cfg.B.short}`, y: 300, color: '#9fe7ff', size: 60 });
    T.overlay('title', c2.at + 2, half - 2, { y: 470, burst: true, lines: [{ text: cfg.B.leftText ?? `${cfg.B.left} left`, size: 160, fill: col(cfg.B) }] });
    T.overlay('title', qAt + 2, endAt - qAt - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: q[0], size: q[0].length > 8 ? 130 : 170, fill: 'gold' }] });
    T.overlay('title', qAt + F(0.4), endAt - qAt - F(0.4), { y: 760, burst: true, lines: [{ text: q[1], size: 80, fill: 'blue' }] });
    T.overlay('endcard', endAt, endDur, { tagline: cfg.tagline ?? 'Building Ageborn, one dilemma at a time.', cta: 'FOLLOW THE DEVLOG' });
    T.music(cfg.music, 0, total, { from: 10, gainDb: -4, fadeIn: 1.0, fadeOut: 1.2 });
    T.mix.config = { musicDb: -17, sfxDb: -9, accentDb: -8, sidechainDb: 6, exclude: ['emote_pop', 'xp_tick', 'coin_gain', 'alert_base', 'evolve_ready'] };
    T.accent('region_open', endAt, { gainDb: -8 });
    const out = T.write({ endFade: 0.5, narration: { file: new URL(`../work/${cfg.id}/narration.wav`, import.meta.url).pathname, at: 0, gainDb: 0 } });
    return { ...out, file: cfg.file, cover: 0.35 };
  };
}
