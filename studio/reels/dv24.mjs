// DV24 edit: "Devlog #24: damage or shields?" (developer dilemma; owner notes 2026-11-10 no subtitles, 2026-12-02
// narrator Annika). Eight units against the Chrono Titan on the sim (shots/dv24.mjs, scouted 2026-12-09): A, eight
// Pulse Troopers, all fall and the Titan lives on 13 %; B, four Barrier Troopers in front of four Pulse Troopers,
// they win with 2 left. Narration: ElevenLabs Annika, eleven_v4, one take (work/dv24).
import { readFileSync } from 'node:fs';
import { loadClip, Timeline } from '../lib/edit.mjs';

const OFF = JSON.parse(readFileSync(new URL('../work/dv24/offsets.json', import.meta.url)));

export async function edit() {
  const T = new Timeline('dv24', { bg: '#1f2126' });
  const F = (s) => T.f(s);
  const at = (k) => F(OFF[k][0]);
  const fit = (clip, from, to, dur, look = {}) => T.add(clip, Math.max(0, from), Math.min(clip.frames, to), { rate: (Math.min(clip.frames, to) - Math.max(0, from)) / dur, look });

  const pa = loadClip('dv24', 'dps/a');
  const pc = loadClip('dv24', 'dps/c');
  const sa = loadClip('dv24', 'mixed/a');
  const sc = loadClip('dv24', 'mixed/c');

  // the setup: the packed six run at the Hydra
  const s0 = fit(pa, 0, pa.m('contact'), at('lA'), { zoom: [1.0, 1.06], origin: [540, 1250] });
  // A: they hit together, then the Hydra falls
  const a1 = fit(pa, pa.m('contact'), pa.frames, at('win') - T.t, { cutIn: 'flash', shakes: [{ at: 0, dur: 12, amp: 12 }] });
  const a2 = fit(pc, pc.m('end-hit') - 40, pc.frames, at('lB') - T.t, { cutIn: 'punch' });
  const aWin = a2.map(pc.m('end-hit'));
  // B: the same six, spread out, arrive one by one
  const b1 = fit(sa, 0, sa.frames, at('ohno') - T.t, { cutIn: 'flash' });
  const b2 = fit(sc, sc.m('end-hit') - 60, sc.frames, at('lq') - T.t, { cutIn: 'punch' });
  const bLoss = b2.map(sc.m('end-hit'));
  // the question: A's result, then B's, then the vote
  const half = Math.floor((F(OFF.end + 1.0) - T.t) / 3);
  const c1 = T.add(pc, pc.frames - 1, pc.frames, { look: { freeze: true, cutIn: 'punch' }, sfx: false, at: T.t, dur: half });
  T.t = c1.at + half;
  const c2 = T.add(sc, sc.frames - 1, sc.frames, { look: { freeze: true, cutIn: 'punch' }, sfx: false, at: T.t, dur: half });
  T.t = c2.at + half;
  const qAt = T.t;
  const qDur = F(OFF.end + 1.0) - qAt;
  T.add(sc, sc.frames - 1, sc.frames, { look: { freeze: true }, sfx: false, at: qAt, dur: qDur });
  T.t = qAt + qDur;
  const endAt = T.t;
  const endDur = F(1.6);
  T.add(sc, sc.frames - 1, sc.frames, { look: { freeze: true }, sfx: false, at: endAt, dur: endDur });
  T.t = endAt + endDur;
  const total = T.t;

  T.overlay('badge', 4, a1.at - 4, { text: 'DEVLOG #24  DILEMMA', y: 200, color: '#ffd466', size: 52 });
  T.overlay('title', 0, a1.at, { y: 470, stagger: 4, lines: [{ text: '8 soldiers', size: 120, fill: 'white' }, { text: 'vs 1 titan', size: 120, fill: 'gold', gap: 6 }] });
  T.overlay('badge', a1.at + 2, b1.at - a1.at - 2, { text: 'OPTION A  ALL DAMAGE', y: 300, color: '#ff9a4a', size: 60 });
  T.overlay('flash', aWin, 8, { peak: 0.6 });
  T.overlay('title', aWin + 2, b1.at - aWin - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'Titan lives', size: 120, fill: 'white' }, { text: 'on 13%', size: 150, fill: 'orange', gap: 4 }] });
  T.overlay('badge', b1.at + 2, c1.at - b1.at - 2, { text: 'OPTION B  SHIELDS FIRST', y: 300, color: '#9fe7ff', size: 60 });
  T.overlay('flash', bLoss, 8, { peak: 0.6 });
  T.overlay('title', bLoss + 2, c1.at - bLoss - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'They win', size: 120, fill: 'white' }, { text: '2 left', size: 150, fill: 'gold', gap: 4 }] });
  T.overlay('badge', c1.at + 2, half - 2, { text: 'A  DAMAGE FIRST', y: 300, color: '#ff9a4a', size: 60 });
  T.overlay('title', c1.at + 2, half - 2, { y: 470, burst: true, lines: [{ text: '0 left', size: 160, fill: 'orange' }] });
  T.overlay('badge', c2.at + 2, half - 2, { text: 'B  SHIELDS FIRST', y: 300, color: '#9fe7ff', size: 60 });
  T.overlay('title', c2.at + 2, half - 2, { y: 470, burst: true, lines: [{ text: '2 left', size: 160, fill: 'gold' }] });
  T.overlay('title', qAt + 2, endAt - qAt - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'A or B?', size: 170, fill: 'gold' }] });
  T.overlay('title', qAt + F(0.4), endAt - qAt - F(0.4), { y: 760, burst: true, lines: [{ text: 'Comment below', size: 80, fill: 'blue' }] });
  T.overlay('endcard', endAt, endDur, { tagline: 'Building Ageborn, one dilemma at a time.', cta: 'FOLLOW THE DEVLOG' });

  T.music('music.future', 0, total, { from: 20, gainDb: -4, fadeIn: 1.0, fadeOut: 1.2 });
  T.mix.config = { musicDb: -17, sfxDb: -9, accentDb: -8, sidechainDb: 6, exclude: ['emote_pop', 'xp_tick', 'coin_gain', 'alert_base', 'evolve_ready'] };
  T.accent('region_open', endAt, { gainDb: -8 });
  const out = T.write({ endFade: 0.5, narration: { file: new URL('../work/dv23/narration.wav', import.meta.url).pathname, at: 0, gainDb: 0 } });
  return { ...out, file: 'dv24-damage-or-shields', cover: 0.35 };
}
