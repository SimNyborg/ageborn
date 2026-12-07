// DV20 edit: "Devlog #20: screen shake or not?" (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02
// narrator Annika). The same Medieval fight, same seed, filmed twice (shots/dv20.mjs): A with the game's screen
// shake off, B at full strength. Only the game's own shake is shown; the edit adds none. The frame is zoomed on the
// fight so the shake reads on a phone. Narration: ElevenLabs Annika, eleven_v4, one take (work/dv20).
import { readFileSync } from 'node:fs';
import { loadClip, Timeline } from '../lib/edit.mjs';

const OFF = JSON.parse(readFileSync(new URL('../work/dv20/offsets.json', import.meta.url)));

export async function edit() {
  const T = new Timeline('dv20', { bg: '#2a2824' });
  const F = (s) => T.f(s);
  const at = (k) => F(OFF[k][0]);
  const ZOOM = { zoom: [1.5, 1.5], origin: [430, 1190] };
  const fit = (clip, from, to, dur, look = {}) => T.add(clip, Math.max(0, from), Math.min(clip.frames, to), { rate: (Math.min(clip.frames, to) - Math.max(0, from)) / dur, look: { ...ZOOM, ...look } });
  const calm = loadClip('dv20', 'calm');
  const shake = loadClip('dv20', 'shake');
  const hit = calm.m('contact');

  // the setup: both armies close in (calm take), under "tiny choice, huge difference"
  const s0 = fit(calm, hit - 75, hit - 12, at('lA'));
  // A: no shake
  const sA = fit(calm, hit - 12, calm.frames, at('lB') - T.t, { cutIn: 'flash' });
  // B: the same moment with the game's shake on
  const sB = fit(shake, hit - 12, shake.frames, at('l3') - T.t, { cutIn: 'flash' });
  // "it feels amazing... but after ten battles?": the big hit again, slowed
  const sC = fit(shake, hit - 6, hit + 70, at('lq') - T.t, { cutIn: 'punch' });
  // the question on a held frame, then the end card
  const qAt = T.t;
  const qDur = F(OFF.end + 1.0) - qAt;
  T.add(shake, 200, 201, { look: { ...ZOOM, freeze: true }, sfx: false, at: qAt, dur: qDur });
  T.t = qAt + qDur;
  const endAt = T.t;
  const endDur = F(1.6);
  T.add(shake, 200, 201, { look: { ...ZOOM, freeze: true }, sfx: false, at: endAt, dur: endDur });
  T.t = endAt + endDur;
  const total = T.t;

  T.overlay('badge', 4, sA.at - 4, { text: 'DEVLOG #20  DILEMMA', y: 200, color: '#ffd466', size: 52 });
  T.overlay('title', 0, sA.at, { y: 470, stagger: 4, lines: [{ text: 'Screen shake?', size: 120, fill: 'gold' }, { text: 'same fight, twice', size: 84, fill: 'white', gap: 6 }] });
  T.overlay('badge', sA.at + 2, sB.at - sA.at - 2, { text: 'OPTION A  NO SHAKE', y: 300, color: '#9fe7ff', size: 62 });
  T.overlay('title', sA.at + F(1.6), sB.at - sA.at - F(1.6), { y: 470, burst: true, lines: [{ text: 'Calm. Clear.', size: 120, fill: 'white' }] });
  T.overlay('badge', sB.at + 2, sC.at - sB.at - 2, { text: 'OPTION B  FULL SHAKE', y: 300, color: '#ff9a4a', size: 62 });
  T.overlay('title', sB.at + F(1.6), sC.at - sB.at - F(1.6), { y: 470, burst: true, lines: [{ text: 'Every hit lands', size: 110, fill: 'orange' }] });
  T.overlay('title', sC.at + 2, Math.round((qAt - sC.at) * 0.45), { y: 470, burst: true, lines: [{ text: 'Feels amazing...', size: 110, fill: 'white' }] });
  T.overlay('title', sC.at + Math.round((qAt - sC.at) * 0.45), qAt - sC.at - Math.round((qAt - sC.at) * 0.45), { y: 470, burst: true, stagger: 4, lines: [{ text: 'after 10 battles?', size: 110, fill: 'gold' }] });
  T.overlay('title', qAt + 2, endAt - qAt - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'A or B?', size: 170, fill: 'gold' }] });
  T.overlay('title', qAt + F(0.6), endAt - qAt - F(0.6), { y: 760, burst: true, lines: [{ text: 'Comment below', size: 80, fill: 'blue' }] });
  T.overlay('endcard', endAt, endDur, { tagline: 'Building Ageborn, one dilemma at a time.', cta: 'FOLLOW THE DEVLOG' });

  T.music('music.medieval', 0, total, { from: 20, gainDb: -4, fadeIn: 1.0, fadeOut: 1.2 });
  T.mix.config = { musicDb: -17, sfxDb: -8, accentDb: -8, sidechainDb: 6, exclude: ['emote_pop', 'xp_tick', 'coin_gain', 'alert_base', 'evolve_ready'] };
  T.accent('region_open', endAt, { gainDb: -8 });
  const out = T.write({ endFade: 0.5, narration: { file: new URL('../work/dv20/narration.wav', import.meta.url).pathname, at: 0, gainDb: 0 } });
  return { ...out, file: 'dv20-screen-shake-or-not', cover: 0.45 };
}
