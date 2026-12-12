// DV27 edit: "Devlog #27: a helicopter, or four soldiers?" (developer dilemma; owner notes 2026-11-10 no subtitles,
// 2026-12-02 narrator Annika). Modern, 200 gold each way against 2 Riflemen + a Bazooka Trooper on the sim
// (shots/dv27.mjs, scouted 2026-12-12): A, the Gyrocopter, shot down without a kill; B, four Trench Raiders, win with 3
// left. Narration: ElevenLabs Annika, eleven_v4, one take (work/dv27).
import { readFileSync } from 'node:fs';
import { loadClip, Timeline } from '../lib/edit.mjs';

const OFF = JSON.parse(readFileSync(new URL('../work/dv27/offsets.json', import.meta.url)));

export async function edit() {
  const T = new Timeline('dv27', { bg: '#1f2126' });
  const F = (s) => T.f(s);
  const at = (k) => F(OFF[k][0]);
  const fit = (clip, from, to, dur, look = {}) => T.add(clip, Math.max(0, from), Math.min(clip.frames, to), { rate: (Math.min(clip.frames, to) - Math.max(0, from)) / dur, look });

  const pa = loadClip('dv27', 'air/a');
  const pc = loadClip('dv27', 'air/c');
  const sa = loadClip('dv27', 'ground/a');
  const sc = loadClip('dv27', 'ground/c');

  // the setup: the Gyrocopter flies in
  const s0 = fit(pa, 0, pa.m('contact'), at('lA'), { zoom: [1.0, 1.06], origin: [540, 1250] });
  // A: the Gyrocopter is shot down
  const a1 = fit(pa, pa.m('contact'), pa.frames, at('win') - T.t, { cutIn: 'flash', shakes: [{ at: 0, dur: 12, amp: 12 }] });
  const a2 = fit(pc, pc.m('end-hit') - 40, pc.frames, at('lB') - T.t, { cutIn: 'punch' });
  const aWin = a2.map(pc.m('end-hit'));
  // B: four Trench Raiders, they win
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

  T.overlay('badge', 4, a1.at - 4, { text: 'DEVLOG #27  DILEMMA', y: 200, color: '#ffd466', size: 52 });
  T.overlay('title', 0, a1.at, { y: 470, stagger: 4, lines: [{ text: '200 gold', size: 120, fill: 'white' }, { text: 'helicopter or', size: 100, fill: 'gold', gap: 6 }, { text: '4 soldiers?', size: 110, fill: 'gold', gap: 2 }] });
  T.overlay('badge', a1.at + 2, b1.at - a1.at - 2, { text: 'OPTION A  GYROCOPTER', y: 300, color: '#ff9a4a', size: 60 });
  T.overlay('flash', aWin, 8, { peak: 0.6 });
  T.overlay('title', aWin + 2, b1.at - aWin - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'Shot down', size: 120, fill: 'white' }, { text: '0 kills', size: 150, fill: 'orange', gap: 4 }] });
  T.overlay('badge', b1.at + 2, c1.at - b1.at - 2, { text: 'OPTION B  4 TRENCH RAIDERS', y: 300, color: '#9fe7ff', size: 60 });
  T.overlay('flash', bLoss, 8, { peak: 0.6 });
  T.overlay('title', bLoss + 2, c1.at - bLoss - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'They win', size: 120, fill: 'white' }, { text: '3 left', size: 150, fill: 'gold', gap: 4 }] });
  T.overlay('badge', c1.at + 2, half - 2, { text: 'A  GYROCOPTER', y: 300, color: '#ff9a4a', size: 60 });
  T.overlay('title', c1.at + 2, half - 2, { y: 470, burst: true, lines: [{ text: '0 left', size: 160, fill: 'orange' }] });
  T.overlay('badge', c2.at + 2, half - 2, { text: 'B  4 RAIDERS', y: 300, color: '#9fe7ff', size: 60 });
  T.overlay('title', c2.at + 2, half - 2, { y: 470, burst: true, lines: [{ text: '3 left', size: 160, fill: 'gold' }] });
  T.overlay('title', qAt + 2, endAt - qAt - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'A or B?', size: 170, fill: 'gold' }] });
  T.overlay('title', qAt + F(0.4), endAt - qAt - F(0.4), { y: 760, burst: true, lines: [{ text: 'Comment below', size: 80, fill: 'blue' }] });
  T.overlay('endcard', endAt, endDur, { tagline: 'Building Ageborn, one dilemma at a time.', cta: 'FOLLOW THE DEVLOG' });

  T.music('music.modern', 0, total, { from: 10, gainDb: -4, fadeIn: 1.0, fadeOut: 1.2 });
  T.mix.config = { musicDb: -17, sfxDb: -9, accentDb: -8, sidechainDb: 6, exclude: ['emote_pop', 'xp_tick', 'coin_gain', 'alert_base', 'evolve_ready'] };
  T.accent('region_open', endAt, { gainDb: -8 });
  const out = T.write({ endFade: 0.5, narration: { file: new URL('../work/dv27/narration.wav', import.meta.url).pathname, at: 0, gainDb: 0 } });
  return { ...out, file: 'dv27-helicopter-or-soldiers', cover: 0.35 };
}
