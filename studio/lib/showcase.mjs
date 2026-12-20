// Shared shot and edit for the "one role, eight ages" showcases (the DV19 shape, the best Reel so far). One config
// per Reel in shots/dvNN.mjs and reels/dvNN.mjs. Each age: the hero unit in its own scene, a short idle, the walk,
// the first hits on a same-age foe. Narration offsets (work/<id>/offsets.json): hit, l1, n0..n7, l2, l3, end.
import { readFileSync } from 'node:fs';
import { loadClip, Timeline } from './edit.mjs';

const TALL = { width: 540, height: 960, dpr: 2 };
const BG = { stone: '2c241c', bronze: '2d2a24', medieval: '2a2824', gunpowder: '2a2620', industrial: '26231f', modern: '26241f', future: '1f2126', cosmic: '1d1828' };

/** cfg: { id, sky?, ages: [{ age, unit, foe, foeN }] } */
export function showcaseShot(cfg) {
  return async function record({ open, out, only }) {
    for (const a of cfg.ages) {
      if (only && only !== a.age) continue;
      const sky = cfg.sky ? `&sky=${cfg.sky}` : '';
      const s = await open({ ...TALL, query: `left=${a.age}&right=${a.age}&seed=5&bg=${BG[a.age]}&numbers=off&bars=0&scenes=game${sky}` });
      const [hero] = await s.army(0, a.unit, 1, 760, 0);
      await s.army(1, a.foe, a.foeN ?? 2, 820, -24);
      await s.issue({ t: 'stance', side: 0, mode: 'hold', holdP: 760 });
      await s.issue({ t: 'stance', side: 1, mode: 'hold', holdP: 820 });
      await s.skip(900);
      s.watch({ ids: [hero] });
      await s.camera({ kind: 'track', id: hero, w: a.w ?? 300, lead: 0.2, ground: 0.66, how: { move: 'cut' } });
      await s.startClip(`${out}/${a.age}.mp4`, { part: a.age });
      s.mark('idle');
      await s.frames(36);
      await s.issue({ t: 'stance', side: 0, mode: 'charge' });
      await s.issue({ t: 'stance', side: 1, mode: 'charge' });
      s.mark('walk');
      await s.until((st, ev) => ev.some((e) => e.ev.e === 'hit'), 600);
      s.mark('contact');
      await s.frames(70);
      s.mark('end');
      await s.endClip();
      await s.close();
      console.log(`${cfg.id}: ${a.age}`);
    }
  };
}

/** cfg: { id, num, file, music, hook: [l1, l2], flickBadge, names: [[badge, name]] x8, outro: [l1, l2], question: [l1, l2], tagline } */
export function showcaseEdit(cfg) {
  return async function edit() {
    const OFF = JSON.parse(readFileSync(new URL(`../work/${cfg.id}/offsets.json`, import.meta.url)));
    const T = new Timeline(cfg.id, { bg: '#1f1c18' });
    const F = (s) => T.f(s);
    const at = (k) => F(OFF[k][0]);
    const fit = (clip, from, to, dur, look = {}) => T.add(clip, Math.max(0, from), Math.min(clip.frames, to), { rate: (Math.min(clip.frames, to) - Math.max(0, from)) / dur, look });
    const clips = cfg.ages.map((a) => loadClip(cfg.id, a.age));
    const first = clips[0];
    const last = clips[7];
    const s0 = fit(first, 0, first.m('contact'), at('hit'), { zoom: [1.0, 1.05], origin: [540, 1150] });
    const s1 = fit(first, first.m('contact'), first.m('contact') + 30, at('l1') - T.t, { cutIn: 'flash', shakes: [{ at: 0, dur: 10, amp: 12 }] });
    const flick = [];
    const fl = Math.floor((at('n0') - at('l1')) / 8);
    for (let k = 0; k < 8; k++) flick.push(fit(clips[k], 4, 4 + fl, k === 7 ? at('n0') - T.t : fl, { cutIn: 'punch' }));
    const names = [];
    for (let k = 0; k < 8; k++) {
      const c = clips[k];
      const end = k === 7 ? at('l2') : at(`n${k + 1}`);
      const lead = k === 7 ? 40 : 18;
      names.push(fit(c, c.m('contact') - lead, c.m('contact') + 22, end - T.t, { cutIn: 'flash' }));
    }
    const s3 = fit(last, last.m('contact') + 22, last.frames, at('l3') - T.t, { cutIn: 'punch', zoom: [1.0, 1.06], origin: [540, 1150] });
    const qAt = T.t;
    const qDur = Math.max(F(1.4), F(OFF.end + 1.0) - qAt);
    T.add(last, last.frames - 1, last.frames, { look: { freeze: true }, sfx: false, at: qAt, dur: qDur });
    T.t = qAt + qDur;
    const endAt = T.t;
    const endDur = F(1.6);
    T.add(last, last.frames - 1, last.frames, { look: { freeze: true }, sfx: false, at: endAt, dur: endDur });
    T.t = endAt + endDur;
    const total = T.t;
    T.overlay('badge', 4, flick[0].at - 4, { text: cfg.badge ?? `DEVLOG #${cfg.num}`, y: 200, color: '#ffd466', size: 52 });
    T.overlay('title', 0, s1.at, { y: 470, stagger: 4, lines: [{ text: cfg.hook[0], size: 120, fill: 'white' }, { text: cfg.hook[1], size: 130, fill: 'gold', gap: 6 }] });
    T.overlay('flash', s1.at, 6, { peak: 0.5 });
    T.overlay('badge', flick[0].at + 2, names[0].at - flick[0].at - 2, { text: cfg.flickBadge, y: 300, color: '#9fe7ff', size: 58 });
    for (let k = 0; k < 8; k++) {
      const n = names[k];
      const next = k === 7 ? s3.at : names[k + 1].at;
      const [badge, name] = cfg.names[k];
      T.overlay('badge', n.at + 1, next - n.at - 1, { text: badge, y: 300, color: '#ffd466', size: 58 });
      T.overlay('title', n.at + 1, next - n.at - 1, { y: 470, burst: true, lines: [{ text: name, size: name.length > 12 ? 100 : 124, fill: 'white' }] });
    }
    T.overlay('title', s3.at + 2, qAt - s3.at - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: cfg.outro[0], size: 130, fill: 'white' }, { text: cfg.outro[1], size: 140, fill: 'gold', gap: 4 }] });
    T.overlay('title', qAt + 2, endAt - qAt - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: cfg.question[0], size: 140, fill: 'gold' }, { text: cfg.question[1], size: 140, fill: 'white', gap: 4 }] });
    T.overlay('title', qAt + F(0.8), endAt - qAt - F(0.8), { y: 800, burst: true, lines: [{ text: 'Comment below', size: 80, fill: 'blue' }] });
    T.overlay('endcard', endAt, endDur, { tagline: cfg.tagline ?? 'Building Ageborn, one age at a time.', cta: 'FOLLOW THE DEVLOG' });
    T.music(cfg.music, 0, total, { from: 10, gainDb: -4, fadeIn: 1.0, fadeOut: 1.2 });
    T.mix.config = { musicDb: -17, sfxDb: -10, accentDb: -8, sidechainDb: 6, exclude: ['emote_pop', 'xp_tick', 'coin_gain', 'alert_base', 'evolve_ready'] };
    T.accent('region_open', endAt, { gainDb: -8 });
    const out = T.write({ endFade: 0.5, narration: { file: new URL(`../work/${cfg.id}/narration.wav`, import.meta.url).pathname, at: 0, gainDb: 0 } });
    return { ...out, file: cfg.file, cover: 0.3 };
  };
}
