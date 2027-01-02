import type { AudioService } from '@/contracts';
import { describe, expect, it, vi } from 'vitest';
import { SFX_SAMPLE_RATE } from '../bank';
import { BATTLE_SFX_TRIM_DB, MIX_TRIM } from '../mixer';
import { ELEVEN_ANNOUNCER, type AnnouncerFile } from '../eleven.gen';
import { ANNOUNCER_LIVE, BATTLE_LINES } from '../announcer';
import { AMBIENCE_CURVE, AMBIENCE_STOP_S, AMBIENCE_TAU_S, AMBIENCE_TRIM_DB, AMBIENT_EVENT_MAX_S, AMBIENT_EVENT_MIN_S, ANNOUNCER_DUCK_DB, ANNOUNCER_LINES, createWebAudioService, RESULT_LINE_WAIT_MS, ERA_EVENTS, eraOfCue, nextAmbientEvent, stackLimit, WebAudioService, type WebAudioServiceOptions } from '../service';
import { balancePan, BURST_MAX, BURST_SOFT, BURST_STEP_DB, BURST_WINDOW_MS, STACK_JITTER_S, STACK_SPREAD } from '../voices';
import { music as seqMusic, type MusicDef } from '../music';
import { BOOT_GROUPS, SOUND_IDS, sounds, type SoundDef } from '../sounds';
import { FakeBufferSource, FakeContext, FakeDocument, type FakeGain, FakeOscillator, FakePanner } from './fakeContext';

function make(o: WebAudioServiceOptions = {}): { svc: WebAudioService; ctx: FakeContext; warns: string[] } {
  const ctx = new FakeContext();
  const warns: string[] = [];
  const svc = new WebAudioService({
    createContext: () => ctx.asAudioContext(),
    scheduler: 'manual',
    random: () => 0.5,
    gestureTarget: null,
    warn: (m) => warns.push(m),
    // The ZzFX sounds and sequenced music; the file sheets have their own tests below.
    sfxFiles: null,
    music: seqMusic,
    ...o,
  });
  return { svc, ctx, warns };
}

async function unlocked(o: WebAudioServiceOptions = {}): Promise<{ svc: WebAudioService; ctx: FakeContext; warns: string[] }> {
  const r = make(o);
  await r.svc.unlock();
  return r;
}

/** The gain node an effect source feeds, and what that feeds. */
function chain(src: FakeBufferSource): { gain: FakeGain; next: unknown } {
  const gain = src.outputs[0] as FakeGain;
  return { gain, next: gain.outputs[0] };
}

describe('WebAudioService', () => {
  it('implements the AudioService contract', () => {
    const svc: AudioService = make().svc;
    expect(typeof svc.play).toBe('function');
    expect(typeof svc.music.setCue).toBe('function');
  });

  it('creates and resumes the context on unlock, with the iOS silent blip', async () => {
    const { svc, ctx } = make();
    expect(svc.state).toBe('locked');
    const p = svc.unlock();
    // resume() and the one-sample buffer happen synchronously inside the gesture.
    expect(ctx.resumeCalls).toBe(1);
    expect(ctx.of(FakeBufferSource).some((s) => s.buffer?.length === 1 && s.startedAt !== null)).toBe(true);
    await p;
    expect(svc.state).toBe('running');
    // A second unlock is a no-op.
    await svc.unlock();
    expect(ctx.resumeCalls).toBe(1);
  });

  it('resolves unlock even without Web Audio (silent game rather than a crash)', async () => {
    const svc = new WebAudioService({ createContext: () => null, scheduler: 'manual' });
    await expect(svc.unlock()).resolves.toBeUndefined();
    expect(() => svc.play('ui_click')).not.toThrow();
    expect(svc.stats.dropped.locked).toBe(1);
  });

  it('drops effects before unlock', () => {
    const { svc, ctx } = make();
    svc.play('ui_click');
    expect(ctx.effectSources()).toHaveLength(0);
    expect(svc.stats.dropped.locked).toBe(1);
  });

  it('plays an effect on its bus with the 32 kHz pre-rendered buffer', async () => {
    const { svc, ctx } = await unlocked();
    svc.play('hit_blunt');
    svc.play('ui_click');
    const [hit, click] = ctx.effectSources();
    expect(hit!.buffer!.sampleRate).toBe(SFX_SAMPLE_RATE);
    expect(hit!.startedAt).toBe(ctx.currentTime);
    // a battle effect enters the sfx bus through the battle trim (review A, N12)
    expect(chain(hit!).next).toBe(svc.mixer!.battleInput());
    expect(chain(click!).next).toBe(svc.mixer!.input('ui'));
    expect(svc.stats.started).toBe(2);
  });

  it('trims the battle\'s effects by BATTLE_SFX_TRIM_DB before the sfx bus; the capsule show keeps its level (review A, N12)', async () => {
    const { svc, ctx } = await unlocked();
    const m = svc.mixer!;
    expect(m.battleSfx.gain.value).toBeCloseTo(10 ** (BATTLE_SFX_TRIM_DB / 20), 9);
    expect((m.battleSfx as unknown as FakeGain).outputs[0]).toBe(m.input('sfx'));
    svc.play('cap_thud');
    const cap = ctx.effectSources().at(-1)!;
    expect(chain(cap).next).toBe(m.input('sfx'));
  });

  it('varies pitch within ±8% and volume within ±3 dB per play', async () => {
    let r = 0;
    const seq = [0, 1, 0.999, 0];
    const { svc, ctx } = await unlocked({ random: () => seq[r++ % seq.length]! });
    for (let k = 0; k < 8; k++) {
      svc.play('hit_slash');
      ctx.advance(0.05);
    }
    for (const s of ctx.effectSources()) {
      expect(s.playbackRate.value).toBeGreaterThanOrEqual(0.92);
      expect(s.playbackRate.value).toBeLessThanOrEqual(1.08);
      // the ZzFX design's own trim (A7: the hits' +3 dB) comes on top of the variation
      const g = chain(s).gain.gain.value / 10 ** ((sounds.hit_slash!.gainDb ?? 0) / 20);
      expect(g).toBeGreaterThanOrEqual(10 ** (-3 / 20) - 1e-9);
      expect(g).toBeLessThanOrEqual(10 ** (3 / 20) + 1e-9);
    }
  });

  it('applies pitchBp, volumeDb and pan', async () => {
    const { svc, ctx } = await unlocked();
    svc.play('shot_bow', { pitchBp: 12000, volumeDb: -6, pan: -0.5 });
    const s = ctx.effectSources()[0]!;
    // random 0.5 means no random variation.
    expect(s.playbackRate.value).toBeCloseTo(1.2, 9);
    // The balance law (A7): the panner's equal-power value and a gain so the near side stays at the level.
    const law = balancePan(-0.5);
    expect(chain(s).gain.gain.value).toBeCloseTo(10 ** (-6 / 20) * law.gain, 9);
    const panner = ctx.of(FakePanner)[0]!;
    expect(panner.pan.value).toBeCloseTo(law.pan, 9);
    expect(panner.outputs[0]).toBe(svc.mixer!.battleInput());
  });

  it('pans with a balance law: centre as loud as unpanned, the near side kept, the far side fading (A7)', () => {
    // Channel gains of a mono source through StereoPanner (equal power) after the law's gain.
    const channels = (pan: number): [number, number] => {
      const { pan: p, gain } = balancePan(pan);
      const theta = ((p + 1) * Math.PI) / 4;
      return [gain * Math.cos(theta), gain * Math.sin(theta)];
    };
    for (const [l, r] of [channels(1e-9), channels(-1e-9)]) {
      expect(l).toBeCloseTo(1, 6);
      expect(r).toBeCloseTo(1, 6);
    }
    expect(channels(0.6)[0]).toBeCloseTo(0.4, 9);
    expect(channels(0.6)[1]).toBeCloseTo(1, 9);
    expect(channels(-0.6)[0]).toBeCloseTo(1, 9);
    expect(channels(-0.6)[1]).toBeCloseTo(0.4, 9);
    expect(channels(1)[0]).toBeCloseTo(0, 9);
    expect(balancePan(Number.NaN)).toEqual(balancePan(0));
  });

  it('keeps musical sounds in tune', async () => {
    const { svc, ctx } = await unlocked({ random: () => 0.99 });
    svc.play('rarity_epic');
    expect(ctx.effectSources()[0]!.playbackRate.value).toBe(1);
  });

  it('limits a sound id to 4 voices and 40 ms retriggers (A13)', async () => {
    const { svc, ctx } = await unlocked();
    // UI sounds never stack: a second start inside the gap is dropped.
    svc.play('ui_click');
    svc.play('ui_click');
    expect(svc.stats.dropped.gap).toBe(1);
    svc.play('explosion_m');
    for (let k = 0; k < 4; k++) {
      ctx.advance(0.045);
      svc.play('explosion_m');
    }
    // The fifth voice stole the oldest.
    expect(svc.stats.stolen).toBe(1);
    const sources = ctx.effectSources().filter((s) => chain(s).next === svc.mixer!.battleInput());
    expect(sources[0]!.stoppedAt).not.toBeNull();
    expect(svc.stats.voices).toBe(4);
  });

  it('plays two or three identical world hits on one frame as a stack: later, at another pitch, softer (A7)', async () => {
    const { svc, ctx } = await unlocked();
    ctx.advance(1);
    for (let k = 0; k < 4; k++) svc.play('hit_blunt');
    const [a, b, c, ...rest] = ctx.effectSources();
    expect(rest).toHaveLength(0);
    expect(svc.stats.stacked).toBe(2);
    expect(svc.stats.dropped.gap).toBe(1);
    // random 0.5: no per-play variation, so the spread is exactly STACK_SPREAD plus half the jitter.
    expect(a!.startedAt).toBe(1);
    expect(b!.startedAt).toBeCloseTo(1 + STACK_SPREAD[1]!.delayS + STACK_JITTER_S / 2, 9);
    expect(c!.startedAt).toBeCloseTo(1 + STACK_SPREAD[2]!.delayS + STACK_JITTER_S / 2, 9);
    expect([a, b, c].map((s) => s!.playbackRate.value)).toEqual([1, STACK_SPREAD[1]!.rate, STACK_SPREAD[2]!.rate]);
    expect(chain(b!).gain.gain.value).toBeCloseTo(10 ** (STACK_SPREAD[1]!.gainDb / 20) * 10 ** ((sounds.hit_blunt!.gainDb ?? 0) / 20), 9);
    expect(chain(c!).gain.gain.value).toBeCloseTo(10 ** (STACK_SPREAD[2]!.gainDb / 20) * 10 ** ((sounds.hit_blunt!.gainDb ?? 0) / 20), 9);
    // The next frame is past the stack's window but inside the gap: dropped as before.
    ctx.advance(0.025);
    svc.play('hit_blunt');
    expect(svc.stats.dropped.gap).toBe(2);
    ctx.advance(0.02);
    svc.play('hit_blunt');
    expect(ctx.effectSources()).toHaveLength(4);
  });

  it('never stacks sounds that must hold their pitch, nor UI sounds', async () => {
    const { svc, ctx } = await unlocked();
    svc.play('rarity_epic');
    svc.play('rarity_epic');
    svc.play('coin_gain');
    svc.play('coin_gain');
    svc.play('ui_tab');
    svc.play('ui_tab');
    expect(ctx.effectSources()).toHaveLength(3);
    expect(svc.stats.stacked).toBe(0);
    expect(stackLimit(sounds.hit_slash!)).toBe(3);
    expect(stackLimit(sounds.ui_click!)).toBe(1);
    expect(stackLimit(sounds.evolve_riser!)).toBe(1);
  });

  it('softens a busy burst of world effects and caps it, except important cues (A7)', async () => {
    const { svc, ctx } = await unlocked();
    const ids = ['hit_blunt', 'hit_slash', 'hit_pierce', 'hit_bullet', 'hit_laser', 'hit_heavy', 'hit_effective', 'explosion_s', 'die_bio', 'die_mech', 'swing_whoosh', 'spawn_pop', 'base_hit'];
    for (const id of ids) svc.play(id);
    const sources = ctx.effectSources();
    expect(sources).toHaveLength(BURST_MAX);
    expect(svc.stats.dropped.burst).toBe(ids.length - BURST_MAX);
    // Each start past BURST_SOFT is one more BURST_STEP_DB softer (the ZzFX trims on top).
    sources.forEach((s, k) => {
      const want = (k >= BURST_SOFT ? BURST_STEP_DB * (k - BURST_SOFT + 1) : 0) + (sounds[ids[k]!]!.gainDb ?? 0);
      expect(20 * Math.log10(chain(s).gain.gain.value), ids[k]).toBeCloseTo(want, 6);
    });
    // UI sounds are not world effects; a priority-2 cue passes a full burst.
    svc.play('ui_click');
    svc.play('base_crumble', { priority: 2 });
    expect(ctx.effectSources()).toHaveLength(BURST_MAX + 2);
    // The burst ends with its window.
    ctx.advance(BURST_WINDOW_MS / 1000 + 0.01);
    svc.play('hit_blunt');
    expect(20 * Math.log10(chain(ctx.effectSources().at(-1)!).gain.gain.value)).toBeCloseTo(sounds.hit_blunt!.gainDb ?? 0, 6);
  });

  it('plays the battle ambience loop at the level the battle view sets, and stops it after silence (A7)', async () => {
    const { svc, ctx } = make();
    svc.setBattleAmbience(1);
    expect(svc.ambiencePlaying).toBe(false);
    await svc.unlock();
    svc.setBattleAmbience(0.5);
    const loops = ctx.of(FakeBufferSource).filter((s) => s.loop);
    expect(loops).toHaveLength(1);
    const loop = loops[0]!;
    // No files here: the ZzFX fallback's first variant loops whole.
    expect(loop.loopStart).toBe(0);
    expect(loop.loopEnd).toBeCloseTo(loop.buffer!.duration, 9);
    const gain = loop.outputs[0] as FakeGain;
    expect(gain.outputs[0]).toBe(svc.mixer!.battleInput());
    expect(gain.gain.events.at(-1)!.value).toBeCloseTo(10 ** (AMBIENCE_TRIM_DB / 20) * 0.5 ** AMBIENCE_CURVE, 9);
    expect(gain.gain.events.at(-1)).toMatchObject({ kind: 'target', tau: AMBIENCE_TAU_S });
    // Updates glide on the same loop; it is not a voice and never counts against the caps.
    svc.setBattleAmbience(0.8);
    expect(ctx.of(FakeBufferSource).filter((s) => s.loop)).toHaveLength(1);
    expect(gain.gain.events.at(-1)!.value).toBeCloseTo(10 ** (AMBIENCE_TRIM_DB / 20) * 0.8 ** AMBIENCE_CURVE, 9);
    expect(svc.stats.voices).toBe(0);
    // Level 0 fades it out; it stops once it has been silent long enough.
    svc.setBattleAmbience(0);
    expect(gain.gain.events.at(-1)).toMatchObject({ kind: 'target', value: 0 });
    ctx.advance(AMBIENCE_STOP_S - 0.5);
    svc.tick();
    expect(svc.ambiencePlaying).toBe(true);
    svc.setBattleAmbience(0);
    ctx.advance(1);
    svc.tick();
    expect(svc.ambiencePlaying).toBe(false);
    expect(loop.stoppedAt).not.toBeNull();
    expect(gain.disconnected).toBe(true);
    // A new level starts a new loop.
    svc.setBattleAmbience(0.3);
    expect(svc.ambiencePlaying).toBe(true);
    svc.setBattleAmbience(Number.NaN);
    expect(svc.battleAmbience).toBe(0);
    svc.dispose();
  });

  it('plays the battle era\'s own bed, cross-fades it when the era changes, and drops in far one-shots (P7)', async () => {
    const { svc, ctx } = await unlocked();
    // a Stone battle: the ancient bed (no files here: its ZzFX stand-in)
    svc.music.setCue('music.stone');
    svc.setBattleAmbience(0.6);
    expect(svc.ambienceBed).toBe('ambience_ancient');
    // the far one-shots: none on the first update, then one of the era's every 3 to 9 s, never the same twice running
    const played: string[] = [];
    for (let t = 0; t < 60; t += 0.25) {
      ctx.advance(0.25);
      svc.setBattleAmbience(0.6);
      const last = svc.lastAmbientOneShot;
      if (last && last !== played.at(-1)) played.push(last);
    }
    expect(played.length).toBeGreaterThanOrEqual(60 / AMBIENT_EVENT_MAX_S - 1);
    expect(played.length).toBeLessThanOrEqual(60 / AMBIENT_EVENT_MIN_S + 1);
    for (const id of played) expect(ERA_EVENTS.era_ancient).toContain(id);
    // the battle evolves into the black-powder era: the new bed fades in and the old one fades out, then stops
    const battle = svc.mixer!.battleInput() as unknown;
    const beds = (): FakeBufferSource[] => ctx.of(FakeBufferSource).filter((s) => s.loop && ((s.outputs[0] as FakeGain | undefined)?.outputs[0] as unknown) === battle);
    const before = beds();
    svc.music.setCue('music.medieval');
    svc.setBattleAmbience(0.6);
    expect(svc.ambienceBed).toBe('ambience_powder');
    expect(beds()).toHaveLength(before.length + 1);
    const old = before.at(-1)!;
    expect((old.outputs[0] as FakeGain).gain.events.at(-1)).toMatchObject({ kind: 'target', value: 0 });
    ctx.advance(AMBIENCE_STOP_S + 0.1);
    svc.setBattleAmbience(0.6);
    svc.tick();
    expect(old.stoppedAt).not.toBeNull();
    expect(svc.ambiencePlaying).toBe(true);
    // outside a battle cue the old bed plays and no one-shot comes
    expect(eraOfCue('music.menu')).toBeNull();
    expect(eraOfCue('music.cosmic')).toBe('era_future');
    expect(nextAmbientEvent('era_machine', 'amb_machine_shell', () => 0)).not.toBe('amb_machine_shell');
    svc.dispose();
  });

  /** The seven lines in the manifest's shape (test files, so no real file is fetched). */
  const ANNOUNCER: Record<string, AnnouncerFile> = Object.fromEntries(
    ANNOUNCER_LINES.map((l) => [l, { src: `audio/eleven/announce_${l}.test.ogg`, alt: `audio/eleven/announce_${l}.test.m4a`, seconds: 1, bytes: 8000, text: l, lang: 'en' }]),
  );
  const settle = async (): Promise<void> => {
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
  };
  /** Whether a source plays on the voice bus, as an announcer line does (through its own gain, which can cut it). */
  const onVoiceBus = (svc: WebAudioService, x: FakeBufferSource): boolean => (x.outputs[0] as FakeGain | undefined)?.outputs[0] === (svc.mixer!.input('voice') as unknown);
  /** The announcer lines said so far. */
  const linesSaid = (svc: WebAudioService, ctx: FakeContext): FakeBufferSource[] => ctx.of(FakeBufferSource).filter((x) => onVoiceBus(svc, x));

  it('ships the seven English lines with the hooks that say them (P7): every line is listed, in English', () => {
    expect(Object.keys(ELEVEN_ANNOUNCER).sort()).toEqual([...ANNOUNCER_LINES].sort());
    for (const f of Object.values(ELEVEN_ANNOUNCER)) expect(f.lang).toBe('en');
    // the owner approved a sad "Defeat." (not a cheer)
    expect(ELEVEN_ANNOUNCER['defeat']?.text).toBe('Defeat.');
  });

  it('is on for every player (ANNOUNCER_LIVE): a service built with the defaults says the shipped lines in English', async () => {
    expect(ANNOUNCER_LIVE).toBe(true);
    const fetched: string[] = [];
    const { svc, ctx } = await unlocked({ locale: () => 'en', fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    svc.warmAnnouncer('en', BATTLE_LINES);
    await settle();
    expect(fetched.filter((f) => f.includes('announce_')).sort()).toEqual(BATTLE_LINES.map((l) => ELEVEN_ANNOUNCER[l]!.src).sort());
    for (const line of ['three', 'two', 'one', 'fight']) expect(svc.announce(line)).toBe(true);
    expect(linesSaid(svc, ctx)).toHaveLength(4);
    svc.dispose();
  });

  it('says nothing and fetches nothing while the player has the voices off (Settings, `setAnnouncer`)', async () => {
    const fetched: string[] = [];
    const { svc, ctx } = make({ announcer: ANNOUNCER, locale: () => 'en', fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    // off from boot, before the first tap; a battle and a capsule show warm their lines
    svc.setAnnouncer(false);
    svc.warmAnnouncer('en', BATTLE_LINES);
    await svc.unlock();
    svc.music.setCue('music.capsule');
    await settle();
    for (const line of ANNOUNCER_LINES) {
      expect(svc.announcerOn(line)).toBe(false);
      expect(svc.announce(line)).toBe(false);
      svc.play(`announce_${line}`);
    }
    ctx.advance(1);
    svc.tick();
    await settle();
    expect(fetched.filter((f) => f.includes('announce_'))).toEqual([]);
    expect(Object.keys(svc.decodedStats().bySource).filter((k) => k.startsWith('announce:'))).toEqual([]);
    expect(linesSaid(svc, ctx)).toEqual([]);
    svc.dispose();
  });

  it('the voices switched on in the middle of a battle: its lines load at once and the result is said', async () => {
    const fetched: string[] = [];
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, locale: () => 'en', fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    svc.setAnnouncer(false);
    svc.warmAnnouncer('en', BATTLE_LINES);
    await settle();
    expect(svc.announce('three')).toBe(false);
    expect(fetched).toEqual([]);
    svc.setAnnouncer(true);
    await settle();
    expect(fetched.sort()).toEqual(BATTLE_LINES.map((l) => ANNOUNCER[l]!.src).sort());
    expect(svc.announce('victory')).toBe(true);
    expect(linesSaid(svc, ctx)).toHaveLength(1);
    // a settings write that leaves the switch alone loads nothing again and cuts nothing
    svc.setAnnouncer(true);
    await settle();
    expect(fetched).toHaveLength(BATTLE_LINES.length);
    expect(linesSaid(svc, ctx)[0]!.stoppedAt).toBeNull();
    svc.dispose();
  });

  it('the voices switched off in the middle of a battle: the line being said is cut, the rest is not said', async () => {
    let now = 1000;
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, locale: () => 'en', now: () => now, fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    svc.warmAnnouncer('en', BATTLE_LINES);
    await settle();
    expect(svc.announce('three')).toBe(true);
    svc.setAnnouncer(false);
    const three = linesSaid(svc, ctx)[0]!;
    // faded out over a few ms, then stopped (no click)
    expect((three.outputs[0] as FakeGain).gain.events.at(-1)).toMatchObject({ kind: 'target', value: 0 });
    expect(three.stoppedAt).toBeCloseTo(ctx.currentTime + 0.03, 6);
    expect(svc.announce('two')).toBe(false);
    // a result line waiting for its stinger when the voices go off is not said, also not once they are on again
    svc.setAnnouncer(true);
    svc.play('announce_defeat');
    svc.setAnnouncer(false);
    svc.setAnnouncer(true);
    now += RESULT_LINE_WAIT_MS;
    svc.tick();
    expect(linesSaid(svc, ctx)).toHaveLength(1);
    expect(svc.announce('fight')).toBe(true);
    svc.dispose();
  });

  it('a hidden page ends the line being said at once, with no tail left to play on its return', async () => {
    const doc = new FakeDocument();
    vi.stubGlobal('document', doc);
    try {
      const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, locale: () => 'en', fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
      svc.warmAnnouncer('en', BATTLE_LINES);
      await settle();
      expect(svc.announce('three')).toBe(true);
      ctx.advance(0.2);
      doc.set('hidden');
      await settle();
      const three = linesSaid(svc, ctx)[0]!;
      expect(three.stoppedAt).toBeCloseTo(ctx.currentTime, 6);
      expect((three.outputs[0] as FakeGain).gain.events.at(-1)).toEqual({ kind: 'set', value: 0, time: ctx.currentTime });
      expect(svc.announce('two')).toBe(false);
      // back again: the next word is said as usual
      doc.set('visible');
      await settle();
      expect(svc.announce('one')).toBe(true);
      expect(linesSaid(svc, ctx)).toHaveLength(2);
      svc.dispose();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('says "Legendary!" and "Defeat." louder than their files, over the fanfare and the falling base; the rest as they are', async () => {
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, locale: () => 'en', fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    svc.warmAnnouncer('en');
    await settle();
    for (const line of ANNOUNCER_LINES) expect(svc.announce(line)).toBe(true);
    const levels = linesSaid(svc, ctx).map((x) => 20 * Math.log10((x.outputs[0] as FakeGain).gain.value));
    expect(levels.map((db) => Math.round(db * 10) / 10)).toEqual(ANNOUNCER_LINES.map((l) => (l === 'legendary' ? 6 : l === 'defeat' ? 3 : 0)));
    svc.dispose();
  });

  it('says nothing and fetches nothing while the release switch is off', async () => {
    const fetched: string[] = [];
    const { svc, ctx } = await unlocked({ announcerLive: false, locale: () => 'en', fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    svc.warmAnnouncer('en');
    svc.music.setCue('music.capsule');
    for (const line of ANNOUNCER_LINES) expect(svc.announcerOn(line)).toBe(false);
    const before = ctx.of(FakeBufferSource).length;
    expect(svc.announce('victory')).toBe(false);
    svc.play('announce_legendary');
    await settle();
    // no line was fetched, decoded or played, and the cue id is not an unknown sound
    expect(fetched.filter((f) => f.includes('announce_'))).toEqual([]);
    expect(Object.keys(svc.decodedStats().bySource).filter((k) => k.startsWith('announce:'))).toEqual([]);
    expect(ctx.of(FakeBufferSource)).toHaveLength(before);
    expect(svc.stats.dropped.unknown).toBe(0);
    svc.dispose();
  });

  it("says the announcer's lines on the voice bus once loaded, warmed before unlock, the music ducked under them (P7)", async () => {
    const fetched: string[] = [];
    const { svc, ctx } = make({ announcer: ANNOUNCER, announcerLive: true, fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    // a battle warms the lines before the first gesture: nothing loads until unlock
    svc.warmAnnouncer('en');
    expect(fetched).toHaveLength(0);
    await svc.unlock();
    await settle();
    // the Ogg file of every line, once each
    expect(fetched.sort()).toEqual(ANNOUNCER_LINES.map((l) => ANNOUNCER[l]!.src).sort());
    // the decoded lines count in the memory hook (A6)
    expect(Object.keys(svc.decodedStats().bySource).filter((k) => k.startsWith('announce:')).sort()).toEqual(ANNOUNCER_LINES.map((l) => `announce:${l}`).sort());
    const before = ctx.of(FakeBufferSource).length;
    expect(svc.announce('defeat')).toBe(true);
    const src = ctx.of(FakeBufferSource).at(-1)!;
    expect(ctx.of(FakeBufferSource)).toHaveLength(before + 1);
    // the voice bus: the master mute and the voice volume of Settings act on it
    expect(onVoiceBus(svc, src)).toBe(true);
    // unknown lines say nothing
    expect(svc.announcerOn('hooray')).toBe(false);
    expect(svc.announce('hooray')).toBe(false);
    expect(ANNOUNCER_DUCK_DB).toBeLessThan(0);
    svc.dispose();
  });

  it('loads an announcer line on its first call and says it from then on', async () => {
    const { svc } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => 'en', fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    expect(svc.announce('victory')).toBe(false);
    await settle();
    expect(svc.announce('victory')).toBe(true);
    svc.dispose();
  });

  it('speaks only in the game\'s language: a Danish game stays silent until a Danish set exists (English-only guard)', async () => {
    let locale = 'da';
    const fetched: string[] = [];
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => locale, fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    svc.warmAnnouncer('da');
    await settle();
    // nothing in Danish to load
    expect(fetched).toEqual([]);
    for (const line of ANNOUNCER_LINES) expect(svc.announcerOn(line)).toBe(false);
    const before = ctx.of(FakeBufferSource).length;
    expect(svc.announce('fight')).toBe(false);
    svc.play('announce_legendary');
    await settle();
    expect(ctx.of(FakeBufferSource)).toHaveLength(before);
    // back in English it speaks
    locale = 'en';
    svc.warmAnnouncer('en');
    await settle();
    expect(svc.announcerOn('fight')).toBe(true);
    expect(svc.announce('fight')).toBe(true);
    svc.dispose();
  });

  it('takes the language from the app first, else the last warm\'s; with neither it says nothing, whatever the page says (fails closed)', async () => {
    const g = globalThis as { document?: unknown };
    const had = Object.hasOwn(g, 'document');
    const prev = g.document;
    const { svc } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    // the page says English (index.html's <html lang>), but nobody named the game's language: silent
    g.document = { documentElement: { lang: 'en' } };
    try {
      expect(svc.announcerOn('three')).toBe(false);
      svc.warmAnnouncer('en');
      expect(svc.announcerOn('three')).toBe(true);
      svc.warmAnnouncer('da');
      expect(svc.announcerOn('three')).toBe(false);
      // the capsule show names no language: an English battle's is forgotten, so a game switched to Danish since
      // cannot hear "Legendary!" (the app's `locale` option is what lets the show speak)
      svc.warmAnnouncer('en');
      svc.music.setCue('music.capsule');
      expect(svc.announcerOn('legendary')).toBe(false);
      svc.dispose();
    } finally {
      if (had) g.document = prev;
      else delete g.document;
    }
  });

  it("follows the app's language over an English warm-up: a Danish game says nothing, by either route (review r1 FIX 1)", async () => {
    let locale = 'da';
    const fetched: string[] = [];
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => locale, fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    // the last battle was English; the player has switched to Danish since
    svc.warmAnnouncer('en');
    svc.music.setCue('music.capsule');
    await settle();
    expect(fetched).toEqual([]);
    for (const line of ANNOUNCER_LINES) expect(svc.announcerOn(line)).toBe(false);
    const before = ctx.of(FakeBufferSource).length;
    svc.play('announce_legendary');
    svc.play('announce_victory');
    expect(svc.announce('three')).toBe(false);
    ctx.advance(1);
    svc.tick();
    await settle();
    expect(ctx.of(FakeBufferSource)).toHaveLength(before);
    // the app's language wins at once, both ways
    locale = 'en';
    expect(svc.announcerOn('legendary')).toBe(true);
    svc.dispose();
  });

  it('warms only the lines a caller may say: a battle its countdown and result, the capsule show "legendary" (review r1 note 10)', async () => {
    expect(BATTLE_LINES).toEqual(ANNOUNCER_LINES.filter((l) => l !== 'legendary'));
    const fetched: string[] = [];
    const { svc } = make({ announcer: ANNOUNCER, announcerLive: true, locale: () => 'en', fetchFile: (src) => (fetched.push(src), Promise.resolve(new ArrayBuffer(8))) });
    // asked before unlock: remembered, loaded at unlock
    svc.warmAnnouncer('en', BATTLE_LINES);
    await svc.unlock();
    await settle();
    expect(fetched.sort()).toEqual(BATTLE_LINES.map((l) => ANNOUNCER[l]!.src).sort());
    fetched.length = 0;
    svc.music.setCue('music.capsule');
    await settle();
    expect(fetched).toEqual([ANNOUNCER['legendary']!.src]);
    svc.dispose();
  });

  it('stands down from a held line until every holder lets go (a narrator moment on the same beat, a tutorial)', async () => {
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => 'en', fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    svc.warmAnnouncer('en');
    await settle();
    const a = svc.holdAnnouncer('legendary');
    const b = svc.holdAnnouncer('legendary');
    expect(svc.announcerOn('legendary')).toBe(false);
    // other lines are not held
    expect(svc.announcerOn('victory')).toBe(true);
    const before = ctx.of(FakeBufferSource).length;
    svc.play('announce_legendary');
    expect(svc.announce('legendary')).toBe(false);
    expect(ctx.of(FakeBufferSource)).toHaveLength(before);
    a();
    // a second release of one holder changes nothing
    a();
    expect(svc.announcerOn('legendary')).toBe(false);
    b();
    expect(svc.announcerOn('legendary')).toBe(true);
    svc.play('announce_legendary');
    expect(ctx.of(FakeBufferSource)).toHaveLength(before + 1);
    svc.dispose();
  });

  it("starts a result line on its stinger's first note: a sequenced stinger at once, a file stinger once its file is in (review r1 note 5)", async () => {
    const now = 0;
    const stingerFile: Record<string, MusicDef> = { ...seqMusic, 'stinger.defeat': { kind: 'file', src: 'defeat.ogg', role: 'stinger' } };
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => 'en', now: () => now, music: stingerFile, fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    svc.warmAnnouncer('en');
    await settle();
    const line = (): FakeBufferSource | undefined => linesSaid(svc, ctx)[0];
    // the victory stinger is sequenced here: it starts as it is set, a little ahead, and the line with it
    ctx.advance(2);
    svc.music.setCue('stinger.victory', { fadeMs: 300 });
    svc.play('announce_victory');
    const v = line();
    expect(v).toBeDefined();
    expect(v!.startedAt).toBeGreaterThan(ctx.currentTime);
    expect(v!.startedAt).toBeCloseTo(ctx.currentTime + 0.05, 6);
    // a file stinger: the line waits for the file, then starts with it
    svc.music.setCue('music.stone', { fadeMs: 0 });
    const count = ctx.of(FakeBufferSource).length;
    svc.music.setCue('stinger.defeat', { fadeMs: 300 });
    svc.play('announce_defeat');
    expect(ctx.of(FakeBufferSource).slice(count).filter((x) => onVoiceBus(svc, x))).toHaveLength(0);
    await settle();
    const fresh = ctx.of(FakeBufferSource).slice(count);
    const stinger = fresh.find((x) => !onVoiceBus(svc, x) && x.startedAt !== null);
    const said = fresh.find((x) => onVoiceBus(svc, x));
    expect(stinger).toBeDefined();
    expect(said).toBeDefined();
    expect(said!.startedAt).toBeCloseTo(stinger!.startedAt!, 6);
    svc.dispose();
  });

  it('says a result line anyway when no stinger begins within RESULT_LINE_WAIT_MS; a held line waiting is dropped', async () => {
    let now = 1000;
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => 'en', now: () => now, fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    svc.warmAnnouncer('en');
    await settle();
    const voiced = (): number => linesSaid(svc, ctx).length;
    svc.play('announce_defeat');
    svc.tick();
    expect(voiced()).toBe(0);
    now += RESULT_LINE_WAIT_MS - 1;
    svc.tick();
    expect(voiced()).toBe(0);
    now += 1;
    svc.tick();
    expect(voiced()).toBe(1);
    // a line that waits and is then held (the tutorial, a narrator moment) is not said later
    svc.play('announce_victory');
    const release = svc.holdAnnouncer('victory');
    release();
    now += RESULT_LINE_WAIT_MS;
    svc.tick();
    expect(voiced()).toBe(1);
    svc.dispose();
  });

  it('says a line carried as a capsule cue (`announce_legendary` through play) where the announcer is on', async () => {
    const { svc, ctx } = await unlocked({ announcer: ANNOUNCER, announcerLive: true, locale: () => 'en', fetchFile: () => Promise.resolve(new ArrayBuffer(8)) });
    // the capsule show warms the lines when its cue starts
    svc.music.setCue('music.capsule');
    await settle();
    const before = ctx.of(FakeBufferSource).length;
    svc.play('announce_legendary');
    expect(ctx.of(FakeBufferSource)).toHaveLength(before + 1);
    expect(onVoiceBus(svc, ctx.of(FakeBufferSource).at(-1)!)).toBe(true);
    // an announce_ id that is no line is not an unknown effect either: it says nothing
    svc.play('announce_hooray');
    expect(ctx.of(FakeBufferSource)).toHaveLength(before + 1);
    expect(svc.stats.dropped.unknown).toBe(0);
    svc.dispose();
  });

  it('keeps the 40 ms gap for player-caused sounds too; priority wins the voice caps', async () => {
    const { svc, ctx } = await unlocked();
    svc.play('ui_tab', { priority: 1 });
    svc.play('ui_tab', { priority: 2 });
    expect(ctx.effectSources()).toHaveLength(1);
    expect(svc.stats.dropped.gap).toBe(1);
    svc.play('explosion_m', { priority: 1 });
    // Player voices fill the id cap: an opponent's retrigger cannot steal one, a player's can.
    for (let k = 0; k < 3; k++) {
      ctx.advance(0.041);
      svc.play('explosion_m', { priority: 1 });
    }
    ctx.advance(0.041);
    svc.play('explosion_m');
    expect(svc.stats.dropped.idCap).toBe(1);
    svc.play('explosion_m', { priority: 1 });
    expect(svc.stats.stolen).toBe(1);
    expect(ctx.effectSources()[1]!.stoppedAt).not.toBeNull();
    expect(svc.stats.voices).toBe(4);
  });

  it('keeps at most the global voice cap and frees voices when they end', async () => {
    const { svc, ctx } = await unlocked({ maxVoices: 6 });
    const ids = ['hit_blunt', 'hit_slash', 'hit_pierce', 'hit_bullet', 'hit_laser', 'hit_heavy', 'hit_effective', 'explosion_s'];
    for (let k = 0; k < 40; k++) svc.play(ids[k % ids.length]!);
    expect(svc.stats.voices).toBe(6);
    ctx.advance(5);
    svc.play('ui_click');
    expect(svc.stats.voices).toBe(1);
  });

  it('warns once about unknown sound ids', async () => {
    const { svc, warns } = await unlocked();
    svc.play('nope');
    svc.play('nope');
    expect(warns).toEqual(['Unknown sound id "nope"']);
    expect(svc.stats.dropped.unknown).toBe(2);
  });

  it('applies bus volumes set before unlock, on the square taper', async () => {
    const { svc } = make();
    svc.setBusVolume('sfx', 0.5);
    svc.setBusVolume('music', 0);
    await svc.unlock();
    expect((svc.mixer!.bus.sfx.gain as unknown as { last: number }).last).toBeCloseTo(MIX_TRIM.sfx * 0.25, 9);
    expect((svc.mixer!.bus.music.gain as unknown as { last: number }).last).toBe(0);
    svc.setBusVolume('ui', 2);
    expect(svc.getBusVolume('ui')).toBe(1);
  });

  it('hands the narrator its voice bus once unlock has made the context (queue item 39)', async () => {
    const { svc } = make();
    svc.setBusVolume('voice', 0.5);
    expect(svc.voiceOut()).toBeNull();
    await svc.unlock();
    const out = svc.voiceOut();
    expect(out?.input).toBe(svc.mixer!.input('voice'));
    expect(out?.ctx).toBe(svc.ctx);
    expect((svc.mixer!.bus.voice.gain as unknown as { last: number }).last).toBeCloseTo(MIX_TRIM.voice * 0.25, 9);
  });

  it('remembers the music cue, layers and key asked for before unlock', async () => {
    const { svc, ctx } = make();
    svc.music.setCue('music.medieval', { fadeMs: 0 });
    svc.music.transpose(2);
    svc.music.setLayer('overdrive', 1);
    expect(svc.cue).toBe('music.medieval');
    await svc.unlock();
    expect(svc.engine!.cue).toBe('music.medieval');
    expect(svc.engine!.state.transpose).toBe(2);
    expect(svc.engine!.state.layers.overdrive).toBe(1);
    svc.tick();
    expect(ctx.of(FakeOscillator).length).toBeGreaterThan(0);
  });

  it('forwards music calls once unlocked', async () => {
    const { svc } = await unlocked();
    svc.music.setCue('music.stone');
    svc.music.setLayer('intensity', 0.4);
    svc.music.transpose(4);
    expect(svc.engine!.cue).toBe('music.stone');
    expect(svc.engine!.state).toEqual({ layers: { intensity: 0.4, overdrive: 0, siege: 0 }, transpose: 4 });
    svc.music.stop(100);
    expect(svc.cue).toBeNull();
    svc.music.setCue('music.nope');
    expect(svc.engine!.cue).toBeNull();
  });

  it('ducks music 6 dB for the requested time', async () => {
    const { svc } = await unlocked();
    svc.music.duck(-6, 1500);
    const ev = (svc.mixer!.duckGain.gain as unknown as { events: { kind: string; value?: number }[] }).events;
    expect(ev.some((e) => e.kind === 'linear' && Math.abs((e.value ?? 0) - 10 ** (-6 / 20)) < 1e-9)).toBe(true);
  });

  // Renders every ZzFX design (459 with the signature drops; about 4 s on an idle 4-core container, over 20 s when the
  // shared machine is loaded), so it gets far more than the default 5 s.
  it('renders boot groups up front and the rest lazily in idle slices', { timeout: 60_000 }, () => {
    const queue: (() => void)[] = [];
    const { service, boot } = createWebAudioService({ createContext: () => null, scheduler: 'manual', idle: (t) => queue.push(t), sfxFiles: null });
    // Boot renders the boot groups except their lazy content-wave sounds (B16 budget); those join the idle queue.
    const atBoot = (id: string): boolean => BOOT_GROUPS.includes(sounds[id]!.group) && sounds[id]!.lazy !== true;
    expect(boot!.sounds).toBe(SOUND_IDS.filter(atBoot).length);
    for (const id of SOUND_IDS) expect(service.bank.isRendered(id), id).toBe(atBoot(id));
    let slices = 0;
    while (queue.length > 0 && slices < 1000) {
      queue.shift()!();
      slices++;
    }
    expect(slices).toBeGreaterThan(1);
    for (const id of SOUND_IDS) expect(service.bank.isRendered(id), id).toBe(true);
  });

  it('renders a sound that is not ready yet on first use', async () => {
    const { svc, ctx } = await unlocked();
    expect(svc.bank.isRendered('pw_lance')).toBe(false);
    svc.play('pw_lance');
    expect(ctx.effectSources()).toHaveLength(1);
    // The samples moved into the AudioBuffers; the bank keeps no second copy.
    expect(svc.bank.isRendered('pw_lance')).toBe(false);
  });

  it('plays file sounds once they are loaded (manifest can switch any id to a file)', async () => {
    const custom: Record<string, SoundDef> = { ...sounds, ui_click: { kind: 'file', src: 'click.ogg', bus: 'ui', group: 'ui' } };
    const fetched: string[] = [];
    const { svc, ctx } = await unlocked({
      sounds: custom,
      fetchFile: (src) => {
        fetched.push(src);
        return Promise.resolve(new ArrayBuffer(8));
      },
    });
    svc.play('ui_click');
    expect(svc.stats.dropped.loading).toBe(1);
    await new Promise((r) => setTimeout(r, 0));
    ctx.advance(0.1);
    svc.play('ui_click');
    expect(fetched).toEqual(['click.ogg']);
    expect(ctx.effectSources()).toHaveLength(1);
  });

  it('resumes after an interruption on the next gesture', async () => {
    const target = new EventTarget();
    const { svc, ctx } = await unlocked({ gestureTarget: target });
    ctx.setState('suspended');
    expect(svc.state).toBe('suspended');
    target.dispatchEvent(new Event('pointerdown'));
    await Promise.resolve();
    expect(svc.state).toBe('running');
    expect(ctx.resumeCalls).toBe(2);
  });

  it('starts on a later gesture when the one that called unlock carried no user activation', async () => {
    // The app calls unlock() from the first pointerdown; on a touch screen that event cannot start
    // audio, and the app has already removed its own listeners.
    const target = new EventTarget();
    const { svc, ctx } = make({ gestureTarget: target });
    ctx.allowResume = false;
    const p = svc.unlock();
    await new Promise((r) => setTimeout(r, 0));
    expect(svc.state).toBe('suspended');
    ctx.allowResume = true;
    target.dispatchEvent(new Event('touchend'));
    await p;
    expect(svc.state).toBe('running');
    svc.play('ui_click');
    expect(ctx.effectSources()).toHaveLength(1);
  });

  it('never throws on non-finite numbers from a caller', async () => {
    const { svc, ctx } = await unlocked();
    expect(() => svc.play('hit_blunt', { pitchBp: Number.NaN, volumeDb: Number.POSITIVE_INFINITY, pan: Number.NaN })).not.toThrow();
    const s = ctx.effectSources()[0]!;
    expect(s.playbackRate.value).toBe(1);
    expect(chain(s).gain.gain.value).toBeCloseTo(10 ** ((sounds.hit_blunt!.gainDb ?? 0) / 20), 12);
    expect(ctx.of(FakePanner)).toHaveLength(0);
    expect(() => {
      svc.music.setCue('music.stone', { fadeMs: Number.NaN });
      svc.music.setLayer('intensity', Number.NaN);
      svc.music.transpose(Number.NaN);
      svc.music.duck(Number.NaN, 500);
      svc.music.stop(Number.NaN);
      svc.setBusVolume('music', Number.NaN);
    }).not.toThrow();
    expect(svc.engine!.state).toEqual({ layers: { intensity: 0, overdrive: 0, siege: 0 }, transpose: 0 });
  });

  it('disposes cleanly', async () => {
    const { svc, ctx } = await unlocked();
    svc.music.setCue('music.stone');
    svc.dispose();
    expect(ctx.state).toBe('closed');
    expect(svc.state).toBe('locked');
  });
});
