import { describe, expect, it } from 'vitest';
import { MUSIC_FILES, SFX_FILES, SFX_SHEETS } from '../assets.gen';
import { altSource, assetUrl, compactSheet, detectSync, sfxFiles, SfxFileBank, sourceOrder, type SfxFiles } from '../files';
import { AGE_CUES, fileMusic, MUSIC_CUES, music as seqMusic, type MusicDef } from '../music';
import { FALLBACK_AFTER_S, HANDOFF_MAX_S, MusicEngine, type FilePlayer } from '../musicEngine';
import { AMBIENCE_STOP_S, ERA_BED, ERA_EVENTS, PREPARE_DUCK_MS, SFX_SHEET_IDLE_MS, WebAudioService, type WebAudioServiceOptions } from '../service';
import { RECORDED_SFX_FILES, RECORDED_SFX_SHEETS } from '../recorded.gen';
import { ERA_SOUND_IDS, MINT_SOUND_IDS, REWARD_SOUND_IDS, SIGNATURE2_SOUND_IDS, SIGNATURE_SOUND_IDS, signatureDropOf, SOUND_GROUPS, SOUND_IDS, sounds, type EraGroup } from '../sounds';
import { FakeBuffer, FakeBufferSource, FakeContext, FakeOscillator } from './fakeContext';

const tick = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/** A tiny two-sheet manifest over fake decoded buffers. */
const FILES: SfxFiles = {
  sheets: { ui: { src: 'audio/sfx/ui.test.ogg', bytes: 1, seconds: 1 }, battle: { src: 'audio/sfx/battle.test.ogg', bytes: 1, seconds: 2 } },
  entries: {
    ui_click: { sheet: 'ui', variants: [[0.05, 0.1], [0.2, 0.1]] },
    hit_blunt: { sheet: 'battle', variants: [[0.05, 0.3], [0.4, 0.3], [0.8, 0.3]] },
  },
};

function fileService(o: WebAudioServiceOptions & { fail?: boolean; hold?: boolean } = {}) {
  const ctx = new FakeContext();
  const fetched: string[] = [];
  const warns: string[] = [];
  const pending: (() => void)[] = [];
  const svc = new WebAudioService({
    createContext: () => ctx.asAudioContext(),
    scheduler: 'manual',
    random: () => 0.5,
    gestureTarget: null,
    warn: (m) => warns.push(m),
    sfxFiles: FILES,
    music: seqMusic,
    fetchFile: (src) => {
      fetched.push(src);
      if (o.fail) return Promise.reject(new Error('no ogg here'));
      if (o.hold) return new Promise((resolve) => pending.push(() => resolve(new ArrayBuffer(8))));
      return Promise.resolve(new ArrayBuffer(8));
    },
    ...o,
  });
  ctx.decodeAudioData = (_d: ArrayBuffer) => Promise.resolve(new FakeBuffer(1, 48000 * 2, 48000));
  return { svc, ctx, fetched, warns, pending };
}

describe('generated audio assets', () => {
  it('has a file for every sound id, inside its sheet, with 2-3 variants for frequent sounds', () => {
    // Ids added after the last `tools/audio` render play their ZzFX definition until the next render.
    // The power rework (A2.9, A5.7): the 32 new power sounds play ZzFX until WP6 renders them (P3/P4).
    const zzfxOnly = new Set<string>([
      'pw_rockslide',
      'pw_tar',
      'pw_huntcry',
      'pw_spear',
      'pw_bolts',
      'pw_gaze',
      'pw_chariots',
      'pw_apollo',
      'pw_caltrops',
      'pw_oil',
      'pw_knights',
      'pw_undermine',
      'pw_volley',
      'pw_nets',
      'pw_horse_art',
      'pw_sharpshooter',
      'pw_gunline',
      'pw_wire',
      'pw_railgun',
      'pw_hospital',
      'pw_strafe',
      'pw_flak',
      'pw_tanks',
      'pw_sniper',
      'pw_pdg',
      'pw_stasis',
      'pw_drones',
      'pw_emp',
      'pw_singularity',
      'pw_flare',
      'pw_comet',
      'pw_ion',
    ]);
    // the shipped manifest: the rendered sheets (`assets.gen.ts`) and the recorded ones (`recorded.gen.ts`, drop 1's cues)
    const { sheets, entries } = sfxFiles;
    expect(Object.keys(entries).sort()).toEqual([...SOUND_IDS].filter((id) => !zzfxOnly.has(id) || entries[id]).sort());
    expect(Object.keys(sheets).sort()).toEqual([...SOUND_GROUPS].sort());
    // a group comes from one source: no id is both rendered and recorded
    for (const id of Object.keys(RECORDED_SFX_FILES)) expect(Object.hasOwn(SFX_FILES, id), id).toBe(false);
    for (const g of Object.keys(RECORDED_SFX_SHEETS)) expect(Object.hasOwn(SFX_SHEETS, g), g).toBe(false);
    for (const [id, e] of Object.entries(entries)) {
      expect(e.sheet, id).toBe(sounds[id]!.group);
      const sheet = sheets[e.sheet]!;
      for (const [offset, duration] of e.variants) {
        expect(offset, id).toBeGreaterThan(0);
        expect(duration, id).toBeGreaterThan(0.01);
        expect(offset + duration, id).toBeLessThanOrEqual(sheet.seconds + 1e-3);
      }
    }
    for (const id of ['hit_blunt', 'hit_slash', 'hit_pierce', 'spawn_pop', 'die_bio', 'die_mech', 'swing_whoosh', 'coin_gain', 'explosion_s']) {
      expect(SFX_FILES[id]!.variants.length, id).toBeGreaterThanOrEqual(2);
    }
  });

  it('records every signatures drop 1 cue, three variants each, in its own sheet (F1-AUDIO)', () => {
    expect(SIGNATURE_SOUND_IDS).toHaveLength(20);
    expect(Object.keys(RECORDED_SFX_FILES).filter((id) => RECORDED_SFX_FILES[id]!.sheet === 'signatures').sort()).toEqual([...SIGNATURE_SOUND_IDS].sort());
    for (const id of SIGNATURE_SOUND_IDS) {
      const e = RECORDED_SFX_FILES[id]!;
      expect(e.sheet, id).toBe('signatures');
      // the frequent ones (glances, the clink, the stagger, plunder, the Legion's thrust) and the rest alike: three
      expect(e.variants, id).toHaveLength(3);
      // a tell is short: a War Cry about 1.2-1.7 s, a charge's run-up about 1.1 s, everything else under 0.8 s
      const longest = Math.max(...e.variants.map(([, d]) => d));
      expect(longest, id).toBeLessThanOrEqual(/^warcry_/.test(id) ? 1.8 : /^charge_rise/.test(id) ? 1.25 : 0.8);
    }
    const sheet = RECORDED_SFX_SHEETS.signatures!;
    expect(sheet.src).toMatch(/^audio\/sfx-rec\/signatures\.[0-9a-f]{8}\.ogg$/);
    expect(sheet.alt).toMatch(/^audio\/sfx-rec\/signatures\.[0-9a-f]{8}\.m4a$/);
    // about 43 s of mono Opus at 40 kbps; no boot sheet: it loads on the first drop-1 cue and is kept (service.ts)
    expect(sheet.bytes).toBeLessThan(260 * 1024);
  });

  it('records every signatures drop 2 cue, three variants each, in its own sheet (AUDIO-2)', () => {
    expect(SIGNATURE2_SOUND_IDS).toHaveLength(20);
    expect(Object.keys(RECORDED_SFX_FILES).filter((id) => RECORDED_SFX_FILES[id]!.sheet === 'signatures2').sort()).toEqual([...SIGNATURE2_SOUND_IDS].sort());
    for (const id of SIGNATURE2_SOUND_IDS) {
      const e = RECORDED_SFX_FILES[id]!;
      expect(e.variants, id).toHaveLength(3);
      // a tell is short: the War Cry and the gate's 1.5 s warning the longest, a run-up or the rumble about 1.2 s
      const longest = Math.max(...e.variants.map(([, d]) => d));
      expect(longest, id).toBeLessThanOrEqual(/^(warcry_|surface_crack)/.test(id) ? 1.75 : /^(charge_rise|tunnel_rumble)/.test(id) ? 1.25 : 0.95);
    }
    const sheet = RECORDED_SFX_SHEETS.signatures2!;
    expect(sheet.src).toMatch(/^audio\/sfx-rec\/signatures2\.[0-9a-f]{8}\.ogg$/);
    // drop 2 is not live: its sheet loads on the first drop-2 cue (service.ts, not a boot sheet)
    expect(sheet.bytes).toBeLessThan(260 * 1024);
  });

  it('records the four era beds as seamless loops with their far one-shots, one sheet per era (P7)', () => {
    const eras = Object.keys(ERA_BED) as EraGroup[];
    expect(ERA_SOUND_IDS).toHaveLength(16);
    for (const era of eras) {
      const bed = sfxFiles.entries[ERA_BED[era]]!;
      expect(bed.sheet).toBe(era);
      // the bed's loop window: 30 s inside its clip, margins on both sides from its own wrap
      const [start, len] = bed.loop!;
      expect(len).toBeGreaterThanOrEqual(25);
      expect(start).toBeGreaterThan(0);
      expect(start + len).toBeLessThanOrEqual(bed.variants[0]![1] + 1e-6);
      for (const id of ERA_EVENTS[era]) {
        const e = sfxFiles.entries[id]!;
        expect(e.sheet, id).toBe(era);
        // two takes each, short enough to stay far one-shots
        expect(e.variants.length, id).toBeGreaterThanOrEqual(2);
        for (const [, d] of e.variants) expect(d, id).toBeLessThanOrEqual(2.61);
        expect(sounds[id]!.group, id).toBe(era);
      }
    }
    // the eras are recorded groups: nothing in the in-house sheets
    for (const id of ERA_SOUND_IDS) expect(SFX_FILES[id], id).toBeUndefined();
  });

  it('records the menus\' reward moments and the Mint in their own sheets, timed to their screens (UI-SOUNDS)', () => {
    // rank 40 plays once per player, so one take; the frequent payout three
    const want: Record<string, { sheet: string; variants: number; longest: number }> = {
      rank_up: { sheet: 'rewards', variants: 2, longest: 1.2 },
      rank_top: { sheet: 'rewards', variants: 1, longest: 4.5 },
      frame_on: { sheet: 'rewards', variants: 2, longest: 0.6 },
      mark_arrive: { sheet: 'rewards', variants: 3, longest: 0.6 },
      mint_payout: { sheet: 'mint', variants: 3, longest: 0.6 },
      mint_close: { sheet: 'mint', variants: 2, longest: 0.95 },
      mint_collapse: { sheet: 'mint', variants: 2, longest: 1.5 },
    };
    expect([...REWARD_SOUND_IDS, ...MINT_SOUND_IDS].sort()).toEqual(Object.keys(want).sort());
    for (const [id, w] of Object.entries(want)) {
      const e = RECORDED_SFX_FILES[id]!;
      expect([e.sheet, sounds[id]!.group], id).toEqual([w.sheet, w.sheet]);
      expect(e.variants, id).toHaveLength(w.variants);
      expect(Math.max(...e.variants.map(([, d]) => d)), id).toBeLessThanOrEqual(w.longest + 1e-6);
    }
    // the rank cues hold the screens' timing inside them (the stamp 365 ms in; rank 40's stars until 2.6 s and its close)
    for (const [, d] of RECORDED_SFX_FILES.rank_up!.variants) expect(d).toBeGreaterThanOrEqual(0.8);
    expect(RECORDED_SFX_FILES.rank_top!.variants[0]![1]).toBeGreaterThanOrEqual(3.5);
    for (const g of ['rewards', 'mint']) {
      const sheet = RECORDED_SFX_SHEETS[g]!;
      expect(sheet.src, g).toMatch(new RegExp(`^audio/sfx-rec/${g}\\.[0-9a-f]{8}\\.ogg$`));
      expect(sheet.alt, g).toMatch(new RegExp(`^audio/sfx-rec/${g}\\.[0-9a-f]{8}\\.m4a$`));
      expect(sheet.bytes, g).toBeLessThan(64 * 1024);
    }
  });

  it('keeps timed sounds at their designed length (evolve riser 2.5 s, telegraph 1.0 s)', () => {
    expect(SFX_FILES.evolve_riser!.variants[0]![1]).toBeCloseTo(2.5, 2);
    expect(SFX_FILES.power_telegraph!.variants[0]![1]).toBeCloseTo(1.0, 2);
    expect(SFX_FILES.last_stand_charge!.variants[0]![1]).toBeCloseTo(1.0, 2);
  });

  it('has a music file for every A14.3 cue, battle loops of one length, and small total sizes', () => {
    for (const cue of MUSIC_CUES) expect(MUSIC_FILES[cue], cue).toBeDefined();
    const lengths = AGE_CUES.map((c) => MUSIC_FILES[c]!.loopLength!);
    for (const l of lengths) expect(l).toBeCloseTo(lengths[0]!, 3);
    // The 44-bar battle form at 110 BPM: 96 s.
    expect(lengths[0]).toBeGreaterThan(90);
    expect(lengths[0]).toBeLessThan(100);
    // Ogg Opus bytes (the AAC copies only load where Opus cannot play). Music streams one age ahead
    // (`prefetch`), so what matters per match is one battle loop and its stem; the total grew with the
    // three A17 arrangements (eight ages).
    const musicBytes = Object.values(MUSIC_FILES).reduce((a, f) => a + f.bytes, 0);
    // the era ambience sheets (P7) load one at a time, with their era's music: counted on their own below
    const eraSheets = Object.entries(sfxFiles.sheets).filter(([g]) => g.startsWith('era_'));
    const sfxBytes = Object.entries(sfxFiles.sheets).filter(([g]) => !g.startsWith('era_')).reduce((a, [, f]) => a + f.bytes, 0);
    expect(musicBytes).toBeLessThan(7 * 1024 * 1024);
    for (const c of AGE_CUES) {
      const age = c.slice('music.'.length);
      expect(MUSIC_FILES[c]!.bytes + (MUSIC_FILES[`layer.intensity.${age}`]?.bytes ?? 0), c).toBeLessThan(700 * 1024);
    }
    // Effect sheets load per group, lazily after boot; the power rework (A5.7) added 35 sounds (one
    // variant each, two for the starters), about 330 KB; the MVP pass 31 more (about 170 KB). The content
    // waves (CONTENT_PLAN W1-W3) add about 140 KB each, all in lazily loaded age sheets: 3 MiB, raised to
    // 3.5 MiB for the W5 Industrial and W6 Modern waves (each age sheet still loads only with its age).
    // The combat sound pass (queue item 38, A7) added about 131 KB: 96 KB to the battle sheet (the ambience
    // loop, the kill accent, material layers, falls, the clash, the landing) and 34 KB to the match sheet
    // (the huge bodies' deaths and fall): 3.75 MiB. Signatures drop 1 (F1-AUDIO) adds its recorded sheet, about 210 KB,
    // and drop 2 (AUDIO-2) its own, about 215 KB; each loads only on its drop's first cue: 4.25 MiB. The reward moments
    // (47 KB) and the Mint's (32 KB, UI-SOUNDS) load only when warmed or first played.
    expect(sfxBytes).toBeLessThan(4.25 * 1024 * 1024);
    // The four era ambience sheets (item 55 audit 2, P7: a 30 s bed and six far one-shots each, about 230 KB): only
    // the battle's era loads, so each counts on its own.
    expect(eraSheets.map(([g]) => g).sort()).toEqual(['era_ancient', 'era_future', 'era_machine', 'era_powder']);
    for (const [g, f] of eraSheets) expect(f.bytes, g).toBeLessThan(256 * 1024);
    // The battle sheet loads at every unlock: keep it small (B16, A7's +150 KB budget).
    expect(SFX_SHEETS.battle!.bytes).toBeLessThan(330 * 1024);
  });

  it('has an AAC copy of every file, a sync time for every sheet, and stingers in every age key', () => {
    for (const [g, sh] of Object.entries(sfxFiles.sheets)) {
      expect(sh.alt, g).toMatch(/\.m4a$/);
      expect(sh.sync, g).toBeGreaterThan(0.01);
      expect(sh.sync, g).toBeLessThan(0.05);
      expect(altSource(sh.src)).toBe(sh.alt);
    }
    for (const [cue, f] of Object.entries(MUSIC_FILES)) expect(f.alt, cue).toMatch(/\.m4a$/);
    for (const base of ['stinger.victory', 'stinger.defeat']) {
      // one per evolve key of the eight-age chain (A17.8: +2, +4, +5, +6, +7, +8, +9)
      for (const k of [2, 4, 5, 6, 7, 8, 9]) expect(MUSIC_FILES[`${base}.k${k}`], `${base}.k${k}`).toBeDefined();
      const d = fileMusic[base]!;
      if (d.kind !== 'file') throw new Error(base);
      expect(Object.keys(d.keys ?? {}).sort()).toEqual(['2', '4', '5', '6', '7', '8', '9']);
    }
  });

  it('tries the AAC copy first where Opus cannot play, and as the retry elsewhere', () => {
    const sheet = SFX_SHEETS.ui!;
    expect(sourceOrder(sheet.src, true)).toEqual([sheet.src, sheet.alt]);
    expect(sourceOrder(sheet.src, false)).toEqual([sheet.alt, sheet.src]);
    expect(sourceOrder('audio/unknown.ogg', false)).toEqual(['audio/unknown.ogg']);
  });

  it('builds the file music manifest with fallbacks, stems and prefetch', () => {
    for (const cue of MUSIC_CUES) {
      const d = fileMusic[cue]!;
      expect(d.kind, cue).toBe('file');
      if (d.kind !== 'file') continue;
      expect(d.fallback, cue).toBeDefined();
      expect(d.role).toBe(seqMusic[cue]!.role);
    }
    const stone = fileMusic['music.stone']!;
    if (stone.kind !== 'file') throw new Error('stone is not a file');
    expect(Object.keys(stone.layers ?? {}).sort()).toEqual(['intensity', 'overdrive', 'siege']);
    expect(stone.prefetch).toEqual(['music.bronze', 'stinger.victory', 'stinger.defeat']);
    // every age has its own intensity stem, the A17 ages included
    for (const c of AGE_CUES) {
      const d = fileMusic[c]!;
      if (d.kind !== 'file') throw new Error(c);
      expect(d.layers?.intensity, c).toBeDefined();
    }
  });

  it('resolves asset paths against the site base', () => {
    expect(assetUrl('audio/x.ogg').endsWith('/audio/x.ogg')).toBe(true);
    expect(assetUrl('/abs.ogg')).toBe('/abs.ogg');
    expect(assetUrl('https://a.b/c.ogg')).toBe('https://a.b/c.ogg');
  });
});

describe('SfxFileBank', () => {
  it('slices clips from a decoded sheet and loads each sheet once', async () => {
    const loads: string[] = [];
    const bank = new SfxFileBank(FILES, (src) => {
      loads.push(src);
      return Promise.resolve(new FakeBuffer(1, 48000 * 2, 48000) as unknown as AudioBuffer);
    });
    expect(bank.clips('hit_blunt')).toBeUndefined();
    bank.request('hit_blunt');
    bank.request('hit_blunt');
    await tick();
    expect(loads).toEqual(['audio/sfx/battle.test.ogg']);
    const clips = bank.clips('hit_blunt')!;
    expect(clips.map((c) => [c.offset, c.duration])).toEqual([
      [0.05, 0.3],
      [0.4, 0.3],
      [0.8, 0.3],
    ]);
    expect(bank.sheetState('battle')).toBe('ready');
    expect(bank.sheetState('ui')).toBe('idle');
  });

  it('finds the sync burst and shifts the clips by a decoder start delay', async () => {
    const synced: SfxFiles = { sheets: { battle: { ...FILES.sheets.battle!, sync: 0.02 } }, entries: { hit_blunt: FILES.entries.hit_blunt! } };
    const make = (delay: number): AudioBuffer => {
      const b = new FakeBuffer(1, 48000 * 2, 48000);
      const at = Math.round((0.02 + delay) * 48000);
      for (let i = 0; i < 100; i++) b.data[0]![at + i] = 0.5 * Math.sin(i / 7);
      return b as unknown as AudioBuffer;
    };
    expect(detectSync(make(0))).toBeCloseTo(0.02, 3);
    const late = new SfxFileBank(synced, () => Promise.resolve(make(0.0214)));
    await late.loadSheet('battle');
    expect(late.sheetShift('battle')).toBeCloseTo(0.0214, 3);
    expect(late.clips('hit_blunt')![0]!.offset).toBeCloseTo(0.05 + 0.0214, 3);
    const exact = new SfxFileBank(synced, () => Promise.resolve(make(0)));
    await exact.loadSheet('battle');
    expect(exact.clips('hit_blunt')![0]!.offset).toBeCloseTo(0.05, 6);
    // A silent or unreadable start changes nothing.
    const silent = new SfxFileBank(synced, () => Promise.resolve(new FakeBuffer(1, 48000 * 2, 48000) as unknown as AudioBuffer));
    await silent.loadSheet('battle');
    expect(silent.sheetShift('battle')).toBe(0);
  });

  it('marks the bank failed when a sheet cannot be decoded', async () => {
    const errors: string[] = [];
    const bank = new SfxFileBank(FILES, () => Promise.reject(new Error('EncodingError')), (m) => errors.push(m));
    expect(await bank.loadSheet('ui')).toBe(false);
    expect(bank.failed).toBe(true);
    expect(errors[0]).toContain('synthesized fallback');
  });

  it('an optional sheet that fails once the format works fails on its own and loads again after retryFailed (A1)', async () => {
    const errors: [string, boolean][] = [];
    let down = true;
    const bank = new SfxFileBank(
      FILES,
      (src) => (down && src.includes('battle') ? Promise.reject(new Error('aborted')) : Promise.resolve(new FakeBuffer(1, 48000 * 2, 48000) as unknown as AudioBuffer)),
      (m, global) => errors.push([m, global]),
      () => 0,
      (sheet) => sheet === 'battle',
    );
    expect(await bank.loadSheet('ui')).toBe(true);
    expect(await bank.loadSheet('battle')).toBe(false);
    // only that sheet: the bank keeps its files, and a play does not ask for the failed sheet again and again
    expect(bank.failed).toBe(false);
    expect(bank.sheetState('battle')).toBe('failed');
    expect(errors).toEqual([[expect.stringContaining('until it loads'), false]]);
    expect(bank.clips('ui_click')).toHaveLength(2);
    bank.request('hit_blunt');
    expect(bank.sheetState('battle')).toBe('failed');
    // the next cue: idle again, and it loads
    down = false;
    expect(bank.retryFailed()).toEqual(['battle']);
    bank.request('hit_blunt');
    await tick();
    expect(bank.sheetState('battle')).toBe('ready');
    expect(bank.clips('hit_blunt')).toHaveLength(3);
  });

  it('an optional sheet the decoder refuses before any sheet has decoded still switches everything to ZzFX (A1)', async () => {
    const encoding = Object.assign(new Error('Unable to decode audio data'), { name: 'EncodingError' });
    const global: boolean[] = [];
    const bank = new SfxFileBank(FILES, () => Promise.reject(encoding), (_m, g) => global.push(g), () => 0, () => true);
    expect(await bank.loadSheet('battle')).toBe(false);
    expect(bank.failed).toBe(true);
    expect(global).toEqual([true]);
    expect(bank.retryFailed()).toEqual([]);
  });
});

describe('WebAudioService with sound files', () => {
  it('loads the boot sheets after unlock and plays sheet slices once decoded', async () => {
    const { svc, ctx, fetched } = fileService();
    await svc.unlock();
    // Before the sheet is decoded the ZzFX fallback plays.
    svc.play('hit_blunt');
    const first = ctx.effectSources().at(-1)!;
    expect(first.offset).toBe(0);
    expect(first.duration).toBeNull();
    await tick();
    await tick();
    expect(fetched.slice(0, 2)).toEqual(['audio/sfx/ui.test.ogg', 'audio/sfx/battle.test.ogg']);
    ctx.advance(1);
    svc.play('hit_blunt');
    const src = ctx.effectSources().at(-1)!;
    expect(src.buffer!.length).toBe(96000);
    expect(src.offset).toBeGreaterThan(0);
    expect(src.duration).toBeCloseTo(0.3, 6);
    expect(svc.sheetStates()).toMatchObject({ ui: 'ready', battle: 'ready' });
  });

  it('plays a file clip at its mastered level, ignoring the ZzFX trim', async () => {
    const custom = { ...sounds, hit_blunt: { ...sounds.hit_blunt!, gainDb: -9 } };
    const { svc, ctx } = fileService({ sounds: custom, random: () => 0.5 });
    await svc.unlock();
    await tick();
    await tick();
    svc.play('hit_blunt');
    const gain = ctx.effectSources().at(-1)!.outputs[0] as unknown as { gain: { value: number } };
    // random 0.5 = no volume variation: 0 dB.
    expect(gain.gain.value).toBeCloseTo(1, 6);
  });

  it('falls back to ZzFX for good when a sheet cannot be decoded, and warns once', async () => {
    const { svc, ctx, warns } = fileService({ fail: true });
    await svc.unlock();
    await tick();
    await tick();
    expect(svc.files!.failed).toBe(true);
    expect(warns).toHaveLength(1);
    svc.play('ui_click');
    expect(ctx.effectSources().at(-1)!.duration).toBeNull();
    expect(svc.stats.started).toBe(1);
  });

  it('previews one exact variant from the file or from ZzFX', async () => {
    const { svc, ctx } = fileService();
    await svc.unlock();
    await tick();
    await tick();
    expect(svc.variantCount('hit_blunt')).toBe(3);
    expect(svc.preview('hit_blunt', 2)).toBe(true);
    expect(ctx.effectSources().at(-1)!.offset).toBeCloseTo(0.8, 6);
    expect(svc.preview('hit_blunt', 0, { source: 'zzfx' })).toBe(true);
    expect(ctx.effectSources().at(-1)!.duration).toBeNull();
  });

  it('loads the next age sheets when the music moves on', async () => {
    const files: SfxFiles = { sheets: { ...FILES.sheets, gunpowder: { src: 'audio/sfx/gp.ogg', bytes: 1, seconds: 1 } }, entries: FILES.entries };
    const { svc, fetched } = fileService({ sfxFiles: files });
    await svc.unlock();
    svc.music.setCue('music.medieval');
    for (let k = 0; k < 6; k++) await tick();
    expect(fetched).toContain('audio/sfx/gp.ogg');
  });
});

/** The two-sheet manifest plus the battle bed and two era sheets (P7), each bed a 1.2 s loop window. */
const ERA_FILES: SfxFiles = {
  sheets: {
    ...FILES.sheets,
    era_ancient: { src: 'audio/sfx-rec/era_ancient.test.ogg', bytes: 1, seconds: 2 },
    era_powder: { src: 'audio/sfx-rec/era_powder.test.ogg', bytes: 1, seconds: 2 },
  },
  entries: {
    ...FILES.entries,
    ambience_battle: { sheet: 'battle', variants: [[0.05, 1.5]], loop: [0, 1.2] },
    ambience_ancient: { sheet: 'era_ancient', variants: [[0.05, 1.5]], loop: [0, 1.2] },
    ambience_powder: { sheet: 'era_powder', variants: [[0.05, 1.5]], loop: [0, 1.2] },
    ...Object.fromEntries(ERA_EVENTS.era_ancient.map((id) => [id, { sheet: 'era_ancient', variants: [[1.6, 0.2]] }])),
    ...Object.fromEntries(ERA_EVENTS.era_powder.map((id) => [id, { sheet: 'era_powder', variants: [[1.6, 0.2]] }])),
  },
};

describe('the era ambience with sound files (audio release pass A1, A4, A5)', () => {
  const flush = async (n = 6): Promise<void> => {
    for (let k = 0; k < n; k++) await tick();
  };

  it('a failed era sheet fails on its own: the battle bed plays, its one-shots wait, other sounds keep their files, the next cue tries again', async () => {
    let down = true;
    const fetched: string[] = [];
    const { svc, ctx, warns } = fileService({
      sfxFiles: ERA_FILES,
      fetchFile: (src) => (fetched.push(src), down && src.includes('era_powder') ? Promise.reject(new Error('aborted')) : Promise.resolve(new ArrayBuffer(8))),
    });
    await svc.unlock();
    svc.music.setCue('music.stone');
    await flush();
    svc.setBattleAmbience(0.6);
    expect(svc.ambienceBed).toBe('ambience_ancient');
    // the evolve into the black-powder era: its sheet's download is cut off
    svc.music.setCue('music.medieval');
    await flush();
    expect(svc.sheetStates().era_powder).toBe('failed');
    expect(svc.files!.failed).toBe(false);
    expect(svc.usesFiles).toBe(true);
    expect(warns).toEqual([expect.stringContaining('until it loads')]);
    // the battle's own bed takes over (not the Stone bed in the wrong era), and no far one-shot plays its ZzFX stand-in
    svc.setBattleAmbience(0.6);
    expect(svc.ambienceBed).toBe('ambience_battle');
    for (let t = 0; t < 30; t += 0.25) {
      ctx.advance(0.25);
      svc.setBattleAmbience(0.6);
    }
    expect(svc.lastAmbientOneShot).toBeNull();
    expect((svc as unknown as { buffers: Map<string, unknown> }).buffers.size).toBe(0);
    // every other sound still plays its file
    svc.play('ui_click');
    expect(ctx.effectSources().at(-1)!.duration).toBeCloseTo(0.1, 6);
    // the next cue (the same era) tries the sheet again, and its bed cross-fades in
    down = false;
    const tries = fetched.filter((f) => f.includes('era_powder')).length;
    svc.music.setCue('music.gunpowder');
    await flush();
    expect(fetched.filter((f) => f.includes('era_powder')).length).toBe(tries + 1);
    expect(svc.sheetStates().era_powder).toBe('ready');
    svc.setBattleAmbience(0.6);
    expect(svc.ambienceBed).toBe('ambience_powder');
    svc.dispose();
  });

  it('starts a bed at a random place in its loop window, not at its top (A4)', async () => {
    const { svc, ctx } = fileService({ sfxFiles: ERA_FILES, random: () => 0.25 });
    await svc.unlock();
    svc.music.setCue('music.stone');
    await flush();
    svc.setBattleAmbience(0.5);
    const bed = ctx.of(FakeBufferSource).filter((s) => s.loop).at(-1)!;
    expect(bed.loopEnd - bed.loopStart).toBeCloseTo(1.2, 6);
    expect(bed.offset).toBeCloseTo(bed.loopStart + 0.25 * 1.2, 6);
    svc.dispose();
  });

  it("lets go of the last era's sheet once its bed has stopped in the new era, without the idle minute (A5)", async () => {
    let now = 0;
    const { svc, ctx } = fileService({ sfxFiles: ERA_FILES, now: () => now });
    await svc.unlock();
    svc.music.setCue('music.stone');
    await flush();
    svc.setBattleAmbience(0.6);
    svc.music.setCue('music.medieval');
    await flush();
    svc.setBattleAmbience(0.6);
    expect(svc.ambienceBed).toBe('ambience_powder');
    // the Stone bed still fades out: its sheet stays (also through an idle check)
    now += 6000;
    svc.tick();
    now += 1;
    expect(svc.sheetStates().era_ancient).toBe('ready');
    // stopped: it goes at once, not at the next idle check (POLISH-PERF D12); the battle's era and sheets stay
    ctx.advance(AMBIENCE_STOP_S + 0.1);
    svc.setBattleAmbience(0.6);
    svc.tick();
    expect(now).toBeLessThan(SFX_SHEET_IDLE_MS);
    expect(svc.sheetStates()).toMatchObject({ era_ancient: 'idle', era_powder: 'ready', ui: 'ready', battle: 'ready' });
    svc.dispose();
  });
});

/**
 * An era sheet at real size (POLISH-PERF D12): a sync burst 10 ms late, three one-shots (two variants each) at
 * 0.15-6.2 s, then the bed at 6.5-9.9 s, a 300 Hz tone with a 3 s loop window.
 */
const BIG_ERA: SfxFiles = {
  sheets: { ...FILES.sheets, era_ancient: { src: 'audio/sfx-rec/era_ancient.big.ogg', bytes: 1, seconds: 10, sync: 0.02 } },
  entries: {
    ...FILES.entries,
    ...Object.fromEntries(ERA_EVENTS.era_ancient.map((id, k) => [id, { sheet: 'era_ancient', variants: [[0.15 + 2 * k, 1], [1.2 + 2 * k, 1]] }])),
    ambience_ancient: { sheet: 'era_ancient', variants: [[6.5, 3.4]], loop: [0.25, 3.0] },
  },
};
const RATE = 48_000;
/** The decoded era sheet: the burst at 30 ms, a ramp in the one-shots, the bed's tone. */
function bigEraBuffer(rate: number = RATE): FakeBuffer {
  const b = new FakeBuffer(1, rate * 10, rate);
  const d = b.getChannelData(0);
  d[Math.round(0.03 * rate)] = 1;
  for (let i = Math.round(0.15 * rate); i < Math.round(6.21 * rate); i++) d[i] = ((i % 480) - 240) / 1000;
  for (let i = Math.round(6.51 * rate); i < Math.round(9.91 * rate); i++) d[i] = 0.4 * Math.sin((2 * Math.PI * 300 * i) / rate);
  return b;
}

describe('compacted era sheets (POLISH-PERF D12)', () => {
  const flush = async (n = 40): Promise<void> => {
    for (let k = 0; k < n; k++) await tick();
  };
  const service = () => {
    // the era sheet's bytes are 16 long, every other file's 8
    const made = fileService({ sfxFiles: BIG_ERA, fetchFile: (src) => Promise.resolve(new ArrayBuffer(src.includes('era_') ? 16 : 8)) });
    const big = bigEraBuffer();
    made.ctx.decodeAudioData = (d: ArrayBuffer) => Promise.resolve(d.byteLength === 16 ? big : new FakeBuffer(1, RATE, RATE));
    return { ...made, big };
  };

  it('keeps the one-shots at the decoded rate and the bed at half of it, and lets go of the decoded sheet', async () => {
    const { svc, ctx, big } = service();
    await svc.unlock();
    svc.music.setCue('music.stone');
    await flush();
    expect(svc.sheetStates().era_ancient).toBe('ready');
    expect(svc.files!.sheetShift('era_ancient')).toBeCloseTo(0.01, 6);
    const held = svc.files!.decodedSheets().filter((s) => s.sheet === 'era_ancient').map((s) => s.buffer);
    expect(held).toHaveLength(2);
    const [head, bed] = held as [FakeBuffer & AudioBuffer, FakeBuffer & AudioBuffer];
    expect(held).not.toContain(big);
    // the one-shots: up to the last one's end (6.2 s + the shift + 10 ms), at 48 kHz, sample for sample
    expect(head.sampleRate).toBe(RATE);
    expect(head.length).toBe(Math.round(6.22 * RATE));
    const src = big.getChannelData(0);
    expect(head.getChannelData(0).every((x, i) => x === src[i])).toBe(true);
    const shot = svc.files!.clips('amb_ancient_drums')!;
    for (const c of shot) expect(c.buffer).toBe(head);
    expect(shot.map((c) => [c.offset, c.duration])).toEqual([[expect.closeTo(4.16, 6), 1], [expect.closeTo(5.21, 6), 1]]);
    // the bed: its variant from 6.51 s, at 24 kHz, the same tone
    expect(bed.sampleRate).toBe(RATE / 2);
    expect(bed.length).toBe(Math.ceil((3.4 * RATE) / 2));
    const d = bed.getChannelData(0);
    for (let j = 1000; j < bed.length - 1000; j += 997) expect(d[j]).toBeCloseTo(0.4 * Math.sin((2 * Math.PI * 300 * (2 * j + Math.round(6.51 * RATE))) / RATE), 3);
    const bedClip = svc.files!.clips('ambience_ancient')!;
    expect(bedClip).toHaveLength(1);
    expect(bedClip[0]!.buffer).toBe(bed);
    expect([bedClip[0]!.offset, bedClip[0]!.duration]).toEqual([0, 3.4]);
    // memory: the two copies (about 1.2 + 0.33 MB), not the 1.9 MB sheet, and the loader no longer holds it
    const stats = svc.decodedStats();
    expect(stats.bySource.era_ancient).toBeCloseTo(Math.round(((head.length + bed.length) * 4) / 1e5) / 10, 6);
    expect([...(svc as unknown as { fileLoads: Map<string, unknown> }).fileLoads.keys()]).not.toContain('audio/sfx-rec/era_ancient.big.ogg');
    // the bed loops its window (seconds, as before) from its own buffer
    svc.setBattleAmbience(0.5);
    const loop = ctx.of(FakeBufferSource).filter((s) => s.loop).at(-1)!;
    expect(loop.buffer).toBe(bed);
    expect([loop.loopStart, loop.loopEnd]).toEqual([0.25, 3.25]);
    svc.dispose();
  });

  it('yields to the page while it filters a bed, and stops when cancelled; leaves sheets without a bed (or a bed among the one-shots) whole', async () => {
    const make = (ch: number, len: number, rate: number) => new FakeBuffer(ch, len, rate) as unknown as AudioBuffer;
    const big = bigEraBuffer() as unknown as AudioBuffer;
    let pauses = 0;
    // with no time budget it yields after every chunk: measuring the bed's brightness takes its 163,200 samples at 48 kHz
    // in chunks of 16,384 (9 pauses), and filtering its 81,600 at 24 kHz in chunks of 8,192 (9 more)
    const done0 = await compactSheet('era_ancient', BIG_ERA.entries, big, 0, { makeBuffer: make, pause: async () => void pauses++, budgetMs: 0 });
    expect(done0).not.toBeNull();
    expect(pauses).toBe(18);
    pauses = 0;
    expect(await compactSheet('era_ancient', BIG_ERA.entries, big, 0, { makeBuffer: make, pause: async () => void pauses++, budgetMs: 0 }, () => pauses >= 2)).toBeNull();
    expect(pauses).toBe(2);
    expect(await compactSheet('battle', BIG_ERA.entries, big, 0, { makeBuffer: make, pause: async () => undefined })).toBeNull();
    const late = { ...BIG_ERA.entries, amb_ancient_horn: { sheet: 'era_ancient', variants: [[8, 1]] as [number, number][] } };
    expect(await compactSheet('era_ancient', late, big, 0, { makeBuffer: make, pause: async () => undefined })).toBeNull();
    const done = await compactSheet('era_ancient', BIG_ERA.entries, big, 0, { makeBuffer: make, pause: async () => undefined });
    expect(done && [done.head.length, [...done.beds.keys()]]).toEqual([Math.round(6.21 * RATE), ['ambience_ancient']]);
  });

  it('leaves a sheet whole when its bed is bright (energy above 4 kHz over -30 dB), and at a context under 44.1 kHz', async () => {
    const make = (ch: number, len: number, rate: number) => new FakeBuffer(ch, len, rate) as unknown as AudioBuffer;
    const c = { makeBuffer: make, pause: async () => undefined };
    // the dark bed with a crackle layer: an 8 kHz tone 20 dB under its 300 Hz body (energy above 4 kHz: -20 dB)
    const withLayer = (level: number): AudioBuffer => {
      const b = bigEraBuffer();
      const d = b.getChannelData(0);
      for (let i = Math.round(6.51 * RATE); i < Math.round(9.91 * RATE); i++) d[i] = (d[i] as number) + level * 0.4 * Math.sin((2 * Math.PI * 8000 * i) / RATE);
      return b as unknown as AudioBuffer;
    };
    expect(await compactSheet('era_ancient', BIG_ERA.entries, withLayer(0.1), 0, c)).toBeNull();
    // the same layer 40 dB under the body (-40 dB) is dark enough: halved
    expect(await compactSheet('era_ancient', BIG_ERA.entries, withLayer(0.01), 0, c)).not.toBeNull();
    // a 32 kHz context: the half-rate bed would stop at 8 kHz, so the sheet stays whole, though its bed is as dark as
    // at 44.1 kHz, where the same sheet compacts (only the rate keeps it whole; D12 review 2, nit 1)
    expect(await compactSheet('era_ancient', BIG_ERA.entries, bigEraBuffer(44_100) as unknown as AudioBuffer, 0, c)).not.toBeNull();
    expect(await compactSheet('era_ancient', BIG_ERA.entries, bigEraBuffer(32_000) as unknown as AudioBuffer, 0, c)).toBeNull();
  });

  it('keeps a bright bed whole in the service: the era sheet stays decoded as it is', async () => {
    const made = fileService({ sfxFiles: BIG_ERA, fetchFile: (src) => Promise.resolve(new ArrayBuffer(src.includes('era_') ? 16 : 8)) });
    const big = bigEraBuffer();
    const d = big.getChannelData(0);
    for (let i = Math.round(6.51 * RATE); i < Math.round(9.91 * RATE); i++) d[i] = (d[i] as number) + 0.1 * Math.sin((2 * Math.PI * 9000 * i) / RATE);
    made.ctx.decodeAudioData = (b: ArrayBuffer) => Promise.resolve(b.byteLength === 16 ? big : new FakeBuffer(1, RATE, RATE));
    const { svc } = made;
    await svc.unlock();
    svc.music.setCue('music.stone');
    for (let k = 0; k < 40; k++) await tick();
    expect(svc.sheetStates().era_ancient).toBe('ready');
    const held = svc.files!.decodedSheets().filter((s) => s.sheet === 'era_ancient').map((s) => s.buffer);
    expect(held).toEqual([big]);
    expect(svc.files!.clips('ambience_ancient')![0]!.buffer).toBe(big);
    svc.dispose();
  });
});

describe('decoded audio memory (2026-10-18)', () => {
  const fileCue = (src: string, prefetch: string[] = []): MusicDef => ({ kind: 'file', src, loopStart: 0.3, loopLength: 50, role: 'battle', prefetch }) as MusicDef;

  it('fetches the next age ahead without decoding it, decodes it from those bytes when the evolve begins, and lets go of the old age', async () => {
    const m: Record<string, MusicDef> = { ...seqMusic, 'music.stone': fileCue('audio/music/stone.ogg', ['music.bronze']), 'music.bronze': fileCue('audio/music/bronze.ogg', ['music.medieval']), 'music.medieval': fileCue('audio/music/medieval.ogg') };
    const { svc, ctx, fetched } = fileService({ music: m, sfxFiles: null });
    let decodes = 0;
    ctx.decodeAudioData = (_d: ArrayBuffer) => (decodes++, Promise.resolve(new FakeBuffer(2, 48000 * 51, 48000)));
    await svc.unlock();
    svc.music.setCue('music.stone');
    for (let k = 0; k < 3; k++) await tick();
    // Stone decoded; Bronze only fetched
    expect(fetched).toEqual(['audio/music/stone.ogg', 'audio/music/bronze.ogg']);
    expect(decodes).toBe(1);
    // a power's short duck changes nothing; the Ascension's long duck decodes Bronze from the bytes in hand
    svc.music.duck(-3, 800);
    await tick();
    expect(decodes).toBe(1);
    svc.music.duck(-8, PREPARE_DUCK_MS + 500);
    for (let k = 0; k < 3; k++) await tick();
    expect(decodes).toBe(2);
    expect(fetched.filter((f) => f.includes('bronze'))).toHaveLength(1);
    // the fanfare: Bronze takes over with its file at once, Medieval is fetched, and Stone goes once faded
    svc.music.setCue('music.bronze', { fadeMs: 150 });
    for (let k = 0; k < 3; k++) await tick();
    expect(svc.engine!.playing.at(-1)).toMatchObject({ cue: 'music.bronze', source: 'file' });
    expect(fetched).toContain('audio/music/medieval.ogg');
    expect(decodes).toBe(2);
    for (let k = 0; k < 20; k++) {
      ctx.advance(0.05);
      svc.tick();
    }
    const decoded = (svc as unknown as { fileLoads: Map<string, unknown> }).fileLoads;
    expect([...decoded.keys()]).toEqual(['audio/music/bronze.ogg']);
  });

  it('lets go of an age effect sheet nothing played from for a minute, never the kept ones; asked again, it loads again', async () => {
    let now = 0;
    const files: SfxFiles = { sheets: { ...FILES.sheets, gunpowder: { src: 'audio/sfx/gp.ogg', bytes: 1, seconds: 2 } }, entries: { ...FILES.entries, hit_slash: { sheet: 'gunpowder', variants: [[0.05, 0.1]] } } };
    const { svc, ctx, fetched } = fileService({ sfxFiles: files, now: () => now });
    await svc.unlock();
    for (let k = 0; k < 3; k++) await tick();
    svc.play('hit_slash');
    for (let k = 0; k < 3; k++) await tick();
    expect(svc.sheetStates()).toMatchObject({ ui: 'ready', battle: 'ready', gunpowder: 'ready' });
    // played from now and then, it stays
    now += SFX_SHEET_IDLE_MS / 2;
    svc.play('hit_slash');
    svc.tick();
    now += SFX_SHEET_IDLE_MS / 2 + 10;
    svc.tick();
    expect(svc.sheetStates().gunpowder).toBe('ready');
    // a minute without a sound from it: let go of (the UI and battle sheets stay)
    now += SFX_SHEET_IDLE_MS;
    svc.tick();
    expect(svc.sheetStates()).toMatchObject({ ui: 'ready', battle: 'ready', gunpowder: 'idle' });
    expect([...(svc as unknown as { fileLoads: Map<string, unknown> }).fileLoads.keys()]).not.toContain('audio/sfx/gp.ogg');
    // asked again: the synthesized fallback plays while the sheet loads again
    ctx.advance(1);
    svc.play('hit_slash');
    expect(ctx.effectSources().at(-1)!.duration).toBeNull();
    for (let k = 0; k < 3; k++) await tick();
    expect(fetched.filter((f) => f === 'audio/sfx/gp.ogg')).toHaveLength(2);
    expect(svc.sheetStates().gunpowder).toBe('ready');
  });

  it('reports the decoded audio it holds, each buffer once, and stops counting a sheet it let go of (MEM follow-up)', async () => {
    let now = 0;
    const files: SfxFiles = { sheets: { ...FILES.sheets, gunpowder: { src: 'audio/sfx/gp.ogg', bytes: 1, seconds: 2 } }, entries: { ...FILES.entries, hit_slash: { sheet: 'gunpowder', variants: [[0.05, 0.1]] } } };
    const { svc } = fileService({ sfxFiles: files, now: () => now });
    expect(svc.decodedStats()).toMatchObject({ bytes: 0, buffers: 0 });
    await svc.unlock();
    svc.play('hit_slash');
    for (let k = 0; k < 4; k++) await tick();
    // each fake sheet decodes to 2 s of mono at 48 kHz: 96,000 float samples, 384,000 bytes
    const sheet = 48000 * 2 * 4;
    const held = svc.decodedStats();
    expect(held.sheets).toEqual({ count: 3, bytes: 3 * sheet });
    // a sheet's file load holds the same buffer as the sheet: counted once
    expect(held.files).toEqual({ count: 0, bytes: 0 });
    expect(held.bytes).toBe(3 * sheet + held.fallback.bytes);
    expect(held.bySource).toMatchObject({ ui: 0.4, battle: 0.4, gunpowder: 0.4 });
    now += 2 * SFX_SHEET_IDLE_MS;
    svc.tick();
    expect(svc.sheetStates().gunpowder).toBe('idle');
    expect(svc.decodedStats().sheets).toEqual({ count: 2, bytes: 2 * sheet });
    expect(svc.decodedStats().bySource).not.toHaveProperty('gunpowder');
  });

  it('boots the live game without a signature sheet; a drop\'s sheet loads on its first cue and then stays (R2 review)', async () => {
    let now = 0;
    // the shipped manifest: the rendered sheets and the recorded signature sheets
    const { svc, fetched } = fileService({ sfxFiles, now: () => now });
    const recorded = Object.entries(RECORDED_SFX_SHEETS);
    expect(recorded.map(([g]) => g)).toEqual(expect.arrayContaining(['signatures', 'signatures2']));
    const fetchedSheet = (g: string): boolean => {
      const s = RECORDED_SFX_SHEETS[g]!;
      return fetched.some((f) => f.endsWith(s.src) || (s.alt !== undefined && f.endsWith(s.alt)));
    };
    await svc.unlock();
    for (let k = 0; k < 20; k++) await tick();
    // the boot loads the UI, battle, match and opening ages' sheets, and no drop's: the live game plays no drop, so
    // no signature cue can sound, and each sheet would cost every player its download and about 8 MB decoded
    expect(svc.sheetStates()).toMatchObject({ ui: 'ready', currency: 'ready', battle: 'ready', stone: 'ready', bronze: 'ready', match: 'ready' });
    for (const [g] of recorded) {
      expect(svc.sheetStates()[g], g).toBe('idle');
      expect(fetchedSheet(g), g).toBe(false);
    }
    // a drop's content (the dev preview, a drop once live) plays a cue: the ZzFX fallback plays it while the sheet loads
    svc.play('shield_glance');
    for (let k = 0; k < 5; k++) await tick();
    expect(svc.sheetStates().signatures).toBe('ready');
    expect(fetchedSheet('signatures')).toBe(true);
    for (const [g] of recorded) if (g !== 'signatures') expect(svc.sheetStates()[g], g).toBe('idle');
    // and it stays through the idle minute (its cues sound in every age)
    now += 2 * SFX_SHEET_IDLE_MS;
    svc.tick();
    expect(svc.sheetStates().signatures).toBe('ready');
    // drop 2's content: its first cue (the Sapper surfacing) loads drop 2's sheet the same way
    svc.play('surface_crack');
    for (let k = 0; k < 5; k++) await tick();
    expect(svc.sheetStates()).toMatchObject({ signatures: 'ready', signatures2: 'ready' });
    expect(fetchedSheet('signatures2')).toBe(true);
  });

  it('warms a drop\'s signature sheets when a battle on its content asks, before or after unlock, and no others (AUDIO-3)', async () => {
    expect([signatureDropOf('signatures'), signatureDropOf('signatures2'), signatureDropOf('battle'), signatureDropOf('ui')]).toEqual([1, 2, 0, 0]);
    const sigSheets = Object.keys(RECORDED_SFX_SHEETS).filter((g) => signatureDropOf(g) > 0);
    expect(sigSheets).toContain('signatures');
    const top = Math.max(...sigSheets.map(signatureDropOf));
    const fetches = (fetched: string[], g: string): number => fetched.filter((f) => f.endsWith(RECORDED_SFX_SHEETS[g]!.src) || f.endsWith(RECORDED_SFX_SHEETS[g]!.alt ?? '\0')).length;
    // asked before unlock (a battle set up before the first tap): the sheet loads right after the boot sheets, once,
    // with no cue played; a higher drop's sheet stays idle
    {
      const { svc, fetched } = fileService({ sfxFiles });
      svc.warmSignatures(1);
      svc.warmSignatures(1);
      await svc.unlock();
      for (let k = 0; k < 20; k++) await tick();
      for (const g of sigSheets) expect(svc.sheetStates()[g], g).toBe(signatureDropOf(g) <= 1 ? 'ready' : 'idle');
      expect(fetches(fetched, 'signatures')).toBe(1);
      expect(svc.stats.started).toBe(0);
    }
    // asked after unlock: the live game (drop 0) warms nothing; a drop's battle loads its sheets and every lower drop's
    {
      const { svc } = fileService({ sfxFiles });
      await svc.unlock();
      for (let k = 0; k < 20; k++) await tick();
      svc.warmSignatures(0);
      svc.warmSignatures(Number.NaN);
      for (let k = 0; k < 5; k++) await tick();
      for (const g of sigSheets) expect(svc.sheetStates()[g], g).toBe('idle');
      svc.warmSignatures(top);
      for (let k = 0; k < 10; k++) await tick();
      for (const g of sigSheets) expect(svc.sheetStates()[g], g).toBe('ready');
    }
  });

  it('warms the sheets a screen or a battle names, before or after unlock, once each, and keeps them (UI-SOUNDS)', async () => {
    let now = 0;
    const { svc, fetched } = fileService({ sfxFiles, now: () => now });
    const fetches = (g: string): number => fetched.filter((f) => f.endsWith(RECORDED_SFX_SHEETS[g]!.src) || f.endsWith(RECORDED_SFX_SHEETS[g]!.alt ?? '\0')).length;
    // the Result of a battle with ranks on asks before the first tap: the rewards sheet follows the boot sheets
    svc.warmSheets(['rewards', 'no_such_sheet']);
    await svc.unlock();
    for (let k = 0; k < 20; k++) await tick();
    expect(svc.sheetStates()).toMatchObject({ ui: 'ready', rewards: 'ready', mint: 'idle' });
    // a battle with the Mint asks after unlock: at once; asked again, nothing loads twice
    svc.warmSheets(['mint']);
    svc.warmSheets(['mint', 'rewards']);
    for (let k = 0; k < 5; k++) await tick();
    expect(svc.sheetStates()).toMatchObject({ rewards: 'ready', mint: 'ready' });
    expect([fetches('rewards'), fetches('mint')]).toEqual([1, 1]);
    // warmed sheets stay through the idle minute (a promotion can come with any Result, a payout any 10 s)
    now += 2 * SFX_SHEET_IDLE_MS;
    svc.tick();
    expect(svc.sheetStates()).toMatchObject({ rewards: 'ready', mint: 'ready' });
    // without a warm-up the rewards sheet is no boot sheet: the live game loads it only on a first cue
    const cold = fileService({ sfxFiles });
    await cold.svc.unlock();
    for (let k = 0; k < 20; k++) await tick();
    expect(cold.svc.sheetStates()).toMatchObject({ rewards: 'idle', mint: 'idle' });
  });
});

describe('music files', () => {
  function engineWith(manifest: Record<string, MusicDef>, loader: (src: string) => Promise<AudioBuffer>) {
    const ctx = new FakeContext();
    ctx.state = 'running';
    const released: string[] = [];
    const engine = new MusicEngine(ctx as unknown as BaseAudioContext, ctx.createGain() as unknown as AudioNode, {
      manifest,
      loadFile: loader,
      releaseFile: (s) => released.push(s),
      warn: () => undefined,
    });
    return { ctx, engine, released };
  }
  const buf = (ctx: FakeContext, seconds: number): AudioBuffer => ctx.createBuffer(2, Math.round(48000 * seconds), 48000) as unknown as AudioBuffer;
  const loopDef = (src: string, extra: Partial<MusicDef> = {}): MusicDef =>
    ({ kind: 'file', src, loopStart: 0.3, loopLength: 50, role: 'battle', layers: { siege: { src: 'siege.ogg', loopStart: 0.3, loopLength: 10 } }, ...extra }) as MusicDef;

  it('loops the loop window and aligns the stems to it', async () => {
    let ctxRef: FakeContext | null = null;
    const { ctx, engine } = engineWith({ 'music.stone': loopDef('stone.ogg') }, (src) => Promise.resolve(buf(ctxRef!, src === 'siege.ogg' ? 10.6 : 50.6)));
    ctxRef = ctx;
    engine.setCue('music.stone', 0);
    await tick();
    const [main, stem] = ctx.of(FakeBufferSource).filter((s) => s.buffer && s.buffer.length > 1000);
    expect(main!.loop).toBe(true);
    expect(main!.loopStart).toBeCloseTo(0.3, 9);
    expect(main!.loopEnd).toBeCloseTo(50.3, 9);
    expect(main!.offset).toBeCloseTo(0.3, 9);
    expect(stem!.loopEnd).toBeCloseTo(10.3, 9);
  });

  it('continues at the same point of the loop on an evolve', async () => {
    let ctxRef: FakeContext | null = null;
    const m = { 'music.stone': loopDef('stone.ogg'), 'music.medieval': loopDef('medieval.ogg') };
    const { ctx, engine } = engineWith(m, (src) => Promise.resolve(buf(ctxRef!, src === 'siege.ogg' ? 10.6 : 50.6)));
    ctxRef = ctx;
    engine.setCue('music.stone', 0);
    await tick();
    ctx.advance(62.5); // one full loop and 12.47 s more
    engine.setCue('music.medieval', 600);
    await tick();
    const mains = ctx.of(FakeBufferSource).filter((s) => s.buffer && s.buffer.length === Math.round(48000 * 50.6));
    const next = mains.at(-1)!;
    // Stone started at 0.03 s: at 62.53 s it is 12.5 s into its loop.
    expect(next.offset - 0.3).toBeCloseTo(12.5, 2);
    const stems = ctx.of(FakeBufferSource).filter((s) => s.buffer && s.buffer.length === Math.round(48000 * 10.6));
    expect(stems.at(-1)!.offset - 0.3).toBeCloseTo(2.5, 2);
  });

  it('plays the fallback score while a file is slow, then fades the file in', async () => {
    const ctx0 = { ref: null as FakeContext | null };
    let resolve: (b: AudioBuffer) => void = () => undefined;
    const def = { ...loopDef('slow.ogg'), layers: {}, fallback: (seqMusic['music.stone'] as unknown as { score: never }).score } as MusicDef;
    const { ctx, engine } = engineWith({ 'music.stone': def }, () => new Promise((r) => (resolve = r)));
    ctx0.ref = ctx;
    engine.setCue('music.stone', 0);
    engine.update();
    expect(ctx.of(FakeOscillator)).toHaveLength(0);
    ctx.advance(FALLBACK_AFTER_S + 0.05);
    engine.update();
    ctx.advance(0.1);
    engine.update();
    expect(ctx.of(FakeOscillator).length).toBeGreaterThan(0);
    expect(engine.playing[0]!.source).toBe('fallback');
    resolve(buf(ctx, 50.6));
    await tick();
    expect(engine.playing[0]!.source).toBe('file');
    const player = (engine as unknown as { players: FilePlayer[] }).players[0]!;
    expect(player.phaseAt(ctx.currentTime + 1)).not.toBeNull();
  });

  it('crossfades cues with equal-power curves', async () => {
    let ctxRef: FakeContext | null = null;
    const m = { 'music.stone': loopDef('stone.ogg'), 'music.medieval': loopDef('medieval.ogg') };
    const { ctx, engine } = engineWith(m, () => Promise.resolve(buf(ctxRef!, 50.6)));
    ctxRef = ctx;
    engine.setCue('music.stone', 600);
    await tick();
    ctx.advance(5);
    engine.setCue('music.medieval', 600);
    // the playing Stone file hands over once the Medieval file is in
    await tick();
    const curves = ctx.nodes.flatMap((n) => ((n as unknown as { gain?: { events: { kind: string; value?: number; duration?: number }[] } }).gain?.events ?? []).filter((e) => e.kind === 'curve'));
    // Stone faded in, Stone fades out, Medieval fades in: three 0.6 s curves, one of them to silence.
    expect(curves.filter((e) => Math.abs((e.duration ?? 0) - 0.6) < 1e-9)).toHaveLength(3);
    expect(curves.some((e) => e.value === 0)).toBe(true);
  });

  it('plays the stinger recorded in the key the battle ended in', async () => {
    const loads: string[] = [];
    const m: Record<string, MusicDef> = {
      'music.future': loopDef('future.ogg', { prefetch: ['stinger.victory'] } as Partial<MusicDef>),
      'stinger.victory': { kind: 'file', src: 'victory.ogg', keys: { 6: 'victory.k6.ogg' }, role: 'stinger' },
    };
    let ctxRef: FakeContext | null = null;
    const { ctx, engine } = engineWith(m, (src) => {
      loads.push(src);
      return Promise.resolve(buf(ctxRef!, src === 'victory.k6.ogg' ? 7 : src === 'victory.ogg' ? 6 : 50.6));
    });
    ctxRef = ctx;
    engine.setCue('music.future', 0);
    expect(loads).toContain('victory.ogg');
    engine.transpose(6);
    // The key change prefetches the stinger in the new key.
    expect(loads).toContain('victory.k6.ogg');
    await tick();
    engine.setCue('stinger.victory', 300);
    await tick();
    const played = ctx.of(FakeBufferSource).filter((s) => s.buffer && !s.loop);
    expect(played).toHaveLength(1);
    expect(played[0]!.buffer!.length).toBe(48000 * 7);
  });

  it('prefetches the next cue and releases files no cue needs', async () => {
    const loads: string[] = [];
    const m: Record<string, MusicDef> = {
      'music.stone': loopDef('stone.ogg', { prefetch: ['music.medieval'] } as Partial<MusicDef>),
      'music.medieval': loopDef('medieval.ogg', { prefetch: ['music.gunpowder'] } as Partial<MusicDef>),
      'music.gunpowder': loopDef('gunpowder.ogg'),
    };
    let ctxRef: FakeContext | null = null;
    const { ctx, engine, released } = engineWith(m, (src) => {
      loads.push(src);
      return Promise.resolve(buf(ctxRef!, 50.6));
    });
    ctxRef = ctx;
    engine.setCue('music.stone', 0);
    expect(loads).toContain('medieval.ogg');
    await tick();
    engine.setCue('music.medieval', 0);
    await tick();
    for (let k = 0; k < 5; k++) {
      ctx.advance(0.3);
      engine.update();
    }
    engine.setCue('music.gunpowder', 0);
    expect(released).toContain('stone.ogg');
    expect(released).not.toContain('siege.ogg');
  });

  it('a cue replacing a playing file waits for its own file: the old one plays on (no fallback), then both cross at one moment', async () => {
    let land: (b: AudioBuffer) => void = () => undefined;
    const fallback = (seqMusic['music.medieval'] as unknown as { score: never }).score;
    const m = { 'music.stone': loopDef('stone.ogg', { layers: {} }), 'music.medieval': loopDef('medieval.ogg', { layers: {}, fallback } as Partial<MusicDef>) };
    let ctxRef: FakeContext | null = null;
    const { ctx, engine } = engineWith(m, (src) => (src === 'medieval.ogg' ? new Promise((r) => (land = r)) : Promise.resolve(buf(ctxRef!, 50.6))));
    ctxRef = ctx;
    engine.setCue('music.stone', 0);
    await tick();
    const stone = ctx.of(FakeBufferSource).find((s) => s.buffer?.length === Math.round(48000 * 50.6))!;
    ctx.advance(10);
    engine.setCue('music.medieval', 150);
    for (let k = 0; k < 40; k++) {
      ctx.advance(0.025);
      engine.update();
    }
    // a second later Stone still plays at full level and no synthesized fallback started
    expect(stone.stoppedAt).toBeNull();
    expect(ctx.of(FakeOscillator)).toHaveLength(0);
    expect(engine.playing.map((p) => p.cue)).toEqual(['music.stone', 'music.medieval']);
    land(buf(ctx, 50.6));
    await tick();
    expect(stone.stoppedAt).not.toBeNull();
    const players = (engine as unknown as { players: FilePlayer[] }).players;
    const medieval = players.at(-1)!;
    // the new player lets go of the old one once its file started (its loop is freed with it), and the options it
    // keeps hold neither the old player nor its phase (review 2 N-a)
    expect((medieval as unknown as { phaseFrom: unknown; replaces: unknown }).phaseFrom).toBeNull();
    expect((medieval as unknown as { replaces: unknown }).replaces).toBeNull();
    expect(Object.keys((medieval as unknown as { o: object }).o).sort()).toEqual(['fadeMs', 'lookahead']);
    for (let k = 0; k < 20; k++) {
      ctx.advance(0.05);
      engine.update();
    }
    expect(players.length === 1 || (engine as unknown as { players: FilePlayer[] }).players.length === 1).toBe(true);
    const gone = players[0] as unknown as { sources: unknown[] };
    expect(gone.sources).toEqual([]);
  });

  it(`past ${HANDOFF_MAX_S} s without its file the replaced cue fades out and the fallback plays`, async () => {
    const fallback = (seqMusic['music.medieval'] as unknown as { score: never }).score;
    const m = { 'music.stone': loopDef('stone.ogg', { layers: {} }), 'music.medieval': loopDef('medieval.ogg', { layers: {}, fallback } as Partial<MusicDef>) };
    let ctxRef: FakeContext | null = null;
    const { ctx, engine } = engineWith(m, (src) => (src === 'medieval.ogg' ? new Promise<AudioBuffer>(() => undefined) : Promise.resolve(buf(ctxRef!, 50.6))));
    ctxRef = ctx;
    engine.setCue('music.stone', 0);
    await tick();
    const stone = ctx.of(FakeBufferSource).find((s) => s.buffer?.length === Math.round(48000 * 50.6))!;
    engine.setCue('music.medieval', 150);
    for (let t = 0; t < HANDOFF_MAX_S + 0.5; t += 0.025) {
      ctx.advance(0.025);
      engine.update();
    }
    expect(stone.stoppedAt).not.toBeNull();
    expect(engine.playing.at(-1)).toMatchObject({ cue: 'music.medieval', source: 'fallback' });
  });

  it('decodes the next age when told it is coming (prepare), and only then', async () => {
    const decoded: string[] = [];
    const fetched: string[] = [];
    const m: Record<string, MusicDef> = {
      'music.stone': loopDef('stone.ogg', { prefetch: ['music.medieval', 'stinger.victory'] } as Partial<MusicDef>),
      'music.medieval': loopDef('medieval.ogg'),
      'stinger.victory': { kind: 'file', src: 'victory.ogg', role: 'stinger' },
    };
    const ctx = new FakeContext();
    ctx.state = 'running';
    const engine = new MusicEngine(ctx as unknown as BaseAudioContext, ctx.createGain() as unknown as AudioNode, {
      manifest: m,
      warn: () => undefined,
      loadFile: (src) => (decoded.push(src), Promise.resolve(buf(ctx, 50.6))),
      prefetchFile: (src) => (fetched.push(src), Promise.resolve()),
    });
    engine.setCue('music.stone', 0);
    expect(decoded).toEqual(['stone.ogg', 'siege.ogg']);
    // the shared stem is decoded already; the rest of what comes is fetched
    expect(fetched).toEqual(['medieval.ogg', 'victory.ogg']);
    engine.prepareNext();
    expect(decoded).toEqual(['stone.ogg', 'siege.ogg', 'medieval.ogg']);
    // a stinger is never prepared ahead (it decodes in a moment when the battle ends)
    expect(decoded).not.toContain('victory.ogg');
  });
});
