// DV21 edit: "Devlog #21: see it coming, or be surprised?" (owner request 2026-11-18: a capsule video with the new
// voice; owner note 2026-12-02: the narrator is Annika, lightly flirty; owner note 2026-11-10: no subtitles).
// A design dilemma on fresh R9 footage (shots/r9.mjs, first Aeon capsule): A, hide everything until the end;
// B, let the capsule climb tier by tier. Cold open on a Legendary walkout, the setup on the slowed arrival, the
// climb under "every perfect hit", the Aeon burst on "at the top", two walkouts, then the question.
// Narration: ElevenLabs Annika, eleven_v4, one take (work/dv21).
import { readFileSync } from 'node:fs';
import { loadClip, Timeline } from '../lib/edit.mjs';

const OFF = JSON.parse(readFileSync(new URL('../work/dv21/offsets.json', import.meta.url)));
const CLIMB = [
  ['strike-0', 'BRONZE', '#d08a4a'],
  ['strike-1', 'SILVER', '#cfd8e3'],
  ['strike-2', 'JADE', '#47d39a'],
  ['strike-3', 'GOLD', '#ffcf4a'],
  ['summitStrike-0', 'PLATINUM', '#9fe7ff'],
  ['summitStrike-1', 'AEON', '#e08cff'],
];

export async function edit() {
  const c = loadClip('r9', 'aeon');
  const T = new Timeline('dv21', { bg: '#0d0b16', grade: { contrast: 1.05, saturate: 1.12, brightness: 1.0 } });
  const WIDE = { layout: 'wide', wide: { y: 940, scale: 1.7, backdrop: 'radial-gradient(ellipse at 50% 48%, #2a2142 0%, #17122a 48%, #0b0914 100%)' } };
  const F = (s) => T.f(s);
  const at = (k) => F(OFF[k][0]);
  const fit = (from, to, dur, look = {}) => T.add(c, from, to, { rate: (to - from) / dur, look: { ...WIDE, ...look } });
  const hitAt = (id) => c.m(id) + 18;
  const burstHit = c.m('burst') + 38;

  // cold open: the last Legendary's reveal, under "look at this capsule"
  const s0 = fit(c.m('burst-c:land_dreadnought') - 6, c.frames, at('l1'), { zoom: [1.0, 1.06], origin: [540, 940] });
  // the setup and the two options, on the capsule arriving (slowed)
  // only the frames before the show's "Tap on the beat!" hint slides in at the stage's left edge
  const s1 = fit(0, 32, at('l3') - T.t, { cutIn: 'punch', zoom: [1.0, 1.14], origin: [540, 940] });
  // "I went with the climb. Every perfect hit pushes it higher...": the climb
  const aFrom = hitAt('strike-0') + 3; // as R9: the hint leaves on the first hit
  const aTo = burstHit - 4;
  const shakes = CLIMB.map(([id]) => ({ at: hitAt(id) - aFrom, dur: id.startsWith('summit') ? 12 : 8, amp: id.startsWith('summit') ? 16 : 9 }));
  const s2 = fit(aFrom, aTo, at('l4') - T.t, { cutIn: 'flash', shakes });
  // "and at the top...": the Aeon burst, then "that's the moment": the first two walkouts
  const s3 = fit(aTo, c.m('span-1'), at('l5') - T.t, { shakes: [{ at: 4, dur: 26, amp: 34 }] });
  const s4a = fit(c.m('span-1'), c.m('walkout-c:elk_chieftain') + 8, Math.round((at('l6') - T.t) / 2), { cutIn: 'flash' });
  const s4b = fit(c.m('span-2'), c.m('walkout-c:chrono_titan') + 8, at('l6') - T.t, { cutIn: 'punch' });
  // the question on a held frame, then the end card
  const qAt = T.t;
  const qDur = F(OFF.end + 1.0) - qAt;
  T.add(c, c.frames - 1, c.frames, { at: qAt, dur: qDur, look: { ...WIDE, freeze: true }, sfx: false });
  T.t = qAt + qDur;
  const endAt = T.t;
  const endDur = F(1.6);
  T.add(c, c.frames - 1, c.frames, { at: endAt, dur: endDur, look: { ...WIDE, freeze: true }, sfx: false });
  T.t = endAt + endDur;
  const total = T.t;

  // --- overlays (no subtitles: badges and titles only) ----------------------------------------
  T.overlay('badge', 4, s1.at - 4, { text: 'DEVLOG #21  DILEMMA', y: 200, color: '#ffd466', size: 52 });
  T.overlay('title', 0, s1.at, { y: 1430, burst: true, stagger: 4, lines: [{ text: 'A design', size: 110, fill: 'white' }, { text: 'secret', size: 150, fill: 'gold', gap: 4 }] });
  const optAt = at('l2');
  const optMid = Math.round((optAt + s2.at) / 2);
  T.overlay('badge', optAt, optMid - optAt, { text: 'OPTION A  SURPRISE AT THE END', y: 330, color: '#ff9a4a', size: 50 });
  T.overlay('badge', optMid, s2.at - optMid, { text: 'OPTION B  WATCH IT CLIMB', y: 330, color: '#9fe7ff', size: 56 });
  T.overlay('badge', s2.at + 2, s3.at - s2.at - 2, { text: 'I CHOSE B', y: 200, color: '#9fe7ff', size: 52 });
  CLIMB.forEach(([id, text, color], i) => {
    const t = s2.map(hitAt(id));
    const until = i < CLIMB.length - 1 ? s2.map(hitAt(CLIMB[i + 1][0])) : s3.at;
    T.overlay('badge', t, Math.max(4, until - t), { text, y: 330, color, size: i >= 4 ? 70 : 58 });
    T.overlay('flash', t, i >= 4 ? 7 : 4, { color, peak: i >= 4 ? 0.45 : 0.25 });
  });
  T.overlay('flash', s3.at + 4, 8, { color: '#ffffff', peak: 0.6 });
  T.overlay('flash', s3.at + 14, 14, { color: '#e08cff', peak: 0.4 });
  T.overlay('title', s3.at + 8, s4a.at - s3.at - 8, { y: 300, burst: true, glow: 'rgba(224,140,255,0.8)', lines: [{ text: 'AEON', size: 190, fill: 'gold' }] });
  [s4a, s4b].forEach((s, i) => T.overlay('badge', s.at + 3, s.dur - 3, { text: `LEGENDARY ${i + 1}`, rarity: 'legendary', y: 330, size: 60 }));
  T.overlay('title', qAt + 2, endAt - qAt - 2, { y: 470, burst: true, stagger: 4, lines: [{ text: 'See it coming', size: 120, fill: 'gold' }, { text: 'or surprise?', size: 120, fill: 'white', gap: 4 }] });
  T.overlay('title', qAt + F(0.8), endAt - qAt - F(0.8), { y: 1450, burst: true, lines: [{ text: 'Comment A or B', size: 80, fill: 'blue' }] });
  T.overlay('endcard', endAt, endDur, { tagline: 'Building Ageborn, one choice at a time.', cta: 'FOLLOW THE DEVLOG' });

  // --- sound: the show's own cues under quiet capsule music, narration on top ---------------------
  T.music('music.capsule', 0, total, { from: 0, gainDb: -4, fadeIn: 1.0, fadeOut: 1.2 });
  T.mix.config = { musicDb: -17, sfxDb: -8, accentDb: -8, sidechainDb: 6, exclude: ['xp_tick', 'copy_tick'] };
  T.accent('region_open', endAt, { gainDb: -8 });
  const out = T.write({ endFade: 0.5, narration: { file: new URL('../work/dv21/narration.wav', import.meta.url).pathname, at: 0, gainDb: 0 } });
  return { ...out, file: 'dv21-see-it-coming-or-surprise', cover: 0.55 };
}
