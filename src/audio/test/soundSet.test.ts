import { describe, expect, it } from 'vitest';
import { ELEVEN_ANNOUNCER, ELEVEN_MUSIC_FILES, ELEVEN_MUSIC_GAIN_DB, ELEVEN_SFX_FILES, ELEVEN_SFX_SHEETS } from '../eleven.gen';
import { altSource, sfxFiles } from '../files';
import { fileMusic, MUSIC_CUES } from '../music';
import { ANNOUNCER_LINES, createWebAudioService } from '../service';
import { currentSoundSet, hasLivePicks, LIVE_PICKS, musicFor, sfxFilesFor, soundSetFromSearch, type LivePicks } from '../soundSet';
import { SOUND_IDS } from '../sounds';

describe('the ElevenLabs test batch behind the dev switch (queue items 53 and 54)', () => {
  it('is asked for only with ?dev=1&sound=eleven', () => {
    expect(soundSetFromSearch('')).toBe('shipped');
    expect(soundSetFromSearch('?sound=eleven')).toBe('shipped');
    expect(soundSetFromSearch('?dev=1')).toBe('shipped');
    expect(soundSetFromSearch('?dev=1&sound=other')).toBe('shipped');
    expect(soundSetFromSearch('?dev=1&sound=eleven')).toBe('eleven');
    expect(soundSetFromSearch('?sound=eleven&quick=short&dev=1')).toBe('eleven');
    // no page (tests, tools): the shipped files
    expect(currentSoundSet()).toBe('shipped');
  });

  it('lists only known ids and cues, inside their files, with AAC copies, in its own folder', () => {
    const ids = new Set<string>(SOUND_IDS);
    for (const [g, sh] of Object.entries(ELEVEN_SFX_SHEETS)) {
      expect(sh.src, g).toMatch(/^audio\/eleven\/.+\.ogg$/);
      expect(sh.alt, g).toMatch(/^audio\/eleven\/.+\.m4a$/);
      expect(altSource(sh.src)).toBe(sh.alt);
      expect(sh.sync, g).toBeGreaterThan(0.01);
      expect(sh.sync, g).toBeLessThan(0.05);
      // never a shipped group's name: the shipped sheet would be replaced for every id in it
      expect(Object.keys(sfxFiles.sheets), g).not.toContain(g);
    }
    for (const [id, e] of Object.entries(ELEVEN_SFX_FILES)) {
      expect(ids.has(id), id).toBe(true);
      const sheet = ELEVEN_SFX_SHEETS[e.sheet];
      expect(sheet, id).toBeDefined();
      // frequent sounds keep several variants (AUD-7)
      expect(e.variants.length, id).toBeGreaterThanOrEqual(3);
      for (const [offset, duration] of e.variants) {
        expect(offset, id).toBeGreaterThan(0.1);
        expect(duration, id).toBeGreaterThan(0.05);
        expect(offset + duration, id).toBeLessThanOrEqual(sheet!.seconds + 1e-3);
      }
    }
    for (const [cue, f] of Object.entries(ELEVEN_MUSIC_FILES)) {
      expect(MUSIC_CUES, cue).toContain(cue);
      expect(f.src, cue).toMatch(/^audio\/eleven\/.+\.ogg$/);
      expect(altSource(f.src)).toBe(f.alt);
      expect(f.loopStart!, cue).toBeGreaterThanOrEqual(0);
      expect(f.loopLength!, cue).toBeGreaterThan(30);
      expect(f.loopStart! + f.loopLength!, cue).toBeLessThanOrEqual(f.seconds);
    }
    for (const [cue, g] of Object.entries(ELEVEN_MUSIC_GAIN_DB)) {
      expect(ELEVEN_MUSIC_FILES[cue], cue).toBeDefined();
      expect(Number.isFinite(g) && Math.abs(g) < 24, cue).toBe(true);
    }
  });

  it('replaces only the ids and cues it covers', () => {
    // the shipped set: the shipped files with only the owner's picks pointed at the batch (P7 step 2)
    const shippedSet = sfxFilesFor('shipped');
    for (const [id, e] of Object.entries(sfxFiles.entries)) expect(shippedSet.entries[id], id).toBe(LIVE_PICKS.sfx.includes(id) ? ELEVEN_SFX_FILES[id] : e);
    for (const cue of MUSIC_CUES) if (!LIVE_PICKS.music.includes(cue)) expect(musicFor('shipped')[cue], cue).toBe(fileMusic[cue]);
    const s = sfxFilesFor('eleven');
    for (const [id, e] of Object.entries(sfxFiles.entries)) {
      if (Object.hasOwn(ELEVEN_SFX_FILES, id)) expect(s.entries[id]).toBe(ELEVEN_SFX_FILES[id]);
      else expect(s.entries[id], id).toBe(e);
    }
    for (const g of Object.keys(sfxFiles.sheets)) expect(s.sheets[g]).toBe(sfxFiles.sheets[g]);
    const m = musicFor('eleven');
    for (const cue of MUSIC_CUES) {
      const was = fileMusic[cue]!;
      const now = m[cue]!;
      const f = Object.hasOwn(ELEVEN_MUSIC_FILES, cue) ? ELEVEN_MUSIC_FILES[cue] : undefined;
      if (!f || was.kind !== 'file' || now.kind !== 'file') {
        expect(now, cue).toBe(was);
        continue;
      }
      expect(now.src).toBe(f.src);
      expect(now.loopStart).toBe(f.loopStart);
      expect(now.loopLength).toBe(f.loopLength);
      expect(now.role).toBe(was.role);
      expect(now.fallback).toBe(was.fallback);
      expect(now.prefetch).toEqual(was.prefetch);
      expect(now.gainDb).toBe(ELEVEN_MUSIC_GAIN_DB[cue] ?? was.gainDb);
    }
  });

  it('is what the service plays when asked for, and not otherwise', () => {
    const shipped = createWebAudioService({ prerender: false, lazy: false, gestureTarget: null }).service;
    const eleven = createWebAudioService({ soundSet: 'eleven', prerender: false, lazy: false, gestureTarget: null }).service;
    for (const id of Object.keys(ELEVEN_SFX_FILES)) {
      expect(eleven.files!.sheetOf(id), id).toBe(ELEVEN_SFX_FILES[id]!.sheet);
      // every player: the batch's take only where the owner picked it
      expect(shipped.files!.sheetOf(id), id).toBe(LIVE_PICKS.sfx.includes(id) ? ELEVEN_SFX_FILES[id]!.sheet : sfxFiles.entries[id]?.sheet);
    }
    expect(shipped.files!.sheets()).toEqual(Object.keys(sfxFilesFor('shipped').sheets));
  });
});

describe("the owner's picks from the test batch, for every player (item 55 audit 2, P7 step 2)", () => {
  it('plays exactly the shipped files while the owner has not answered', () => {
    expect(hasLivePicks()).toBe(LIVE_PICKS.sfx.length + LIVE_PICKS.music.length > 0);
    const none: LivePicks = { sfx: [], music: [] };
    expect(sfxFilesFor('shipped', sfxFiles, none)).toBe(sfxFiles);
    expect(musicFor('shipped', fileMusic, none)).toBe(fileMusic);
  });

  it('points only the picked ids and cues at the batch, and only ids and cues the batch has', () => {
    for (const id of LIVE_PICKS.sfx) expect(Object.keys(ELEVEN_SFX_FILES), id).toContain(id);
    for (const cue of LIVE_PICKS.music) expect(Object.keys(ELEVEN_MUSIC_FILES), cue).toContain(cue);
    const picks: LivePicks = { sfx: ['hit_pierce', 'spawn_pop'], music: ['music.menu'] };
    const files = sfxFilesFor('shipped', sfxFiles, picks);
    expect(files.entries.hit_pierce).toEqual(ELEVEN_SFX_FILES.hit_pierce);
    expect(files.entries.spawn_pop).toEqual(ELEVEN_SFX_FILES.spawn_pop);
    // the ids the owner did not pick keep their shipped files
    expect(files.entries.hit_blunt).toEqual(sfxFiles.entries.hit_blunt);
    expect(files.entries.coin_gain).toEqual(sfxFiles.entries.coin_gain);
    expect(Object.keys(files.sheets)).toEqual(expect.arrayContaining([...Object.keys(sfxFiles.sheets), ...Object.keys(ELEVEN_SFX_SHEETS)]));
    const music = musicFor('shipped', fileMusic, picks);
    const menu = music['music.menu'];
    expect(menu?.kind === 'file' ? menu.src : null).toBe(ELEVEN_MUSIC_FILES['music.menu']!.src);
    for (const cue of MUSIC_CUES) if (cue !== 'music.menu') expect(music[cue], cue).toEqual(fileMusic[cue]);
    // the dev switch still plays the whole batch, picks or none
    expect(sfxFilesFor('eleven', sfxFiles, picks).entries.coin_gain).toEqual(ELEVEN_SFX_FILES.coin_gain);
  });

  it('builds the service on the picks only when there are some', () => {
    const shipped = createWebAudioService({ soundSet: 'shipped', prerender: false, lazy: false }).service;
    expect(shipped.files!.sheets()).toEqual(Object.keys(sfxFilesFor('shipped').sheets));
  });
});

// Node's fs, kept out of the browser bundle's import graph (as in `visuals/test/worldHd.test.ts`).
const nodeMod = async <T>(name: string): Promise<T> => (await import(/* @vite-ignore */ ['node', name].join(':'))) as T;

describe('the batch ships only what its manifest lists (release review F13)', () => {
  it('every file in public/audio/eleven is a sheet, cue or announcer line of eleven.gen.ts, and each listed file is there', async () => {
    const fs = await nodeMod<{ readdirSync(path: URL): string[]; statSync(path: URL): { size: number } }>('fs');
    const root = new URL('../../../', import.meta.url);
    const listed = new Set(
      [...Object.values(ELEVEN_SFX_SHEETS), ...Object.values(ELEVEN_MUSIC_FILES), ...Object.values(ELEVEN_ANNOUNCER)].flatMap((f) => [f.src, ...(f.alt ? [f.alt] : [])]),
    );
    const shipped = fs.readdirSync(new URL('public/audio/eleven/', root)).map((n) => `audio/eleven/${n}`);
    // nothing deploys to Pages that no code can play
    expect(shipped.filter((f) => !listed.has(f))).toEqual([]);
    for (const f of listed) expect(fs.statSync(new URL(`public/${f}`, root)).size, f).toBeGreaterThan(0);
  });

  it("holds the announcer's lines next to the tools until a hook says them (A6): every line of the index is there, in English", async () => {
    const fs = await nodeMod<{ readdirSync(path: URL): string[]; readFileSync(path: URL, enc: 'utf8'): string; statSync(path: URL): { size: number } }>('fs');
    const dir = new URL('../../../tools/audio/eleven/announcer/', import.meta.url);
    const index = JSON.parse(fs.readFileSync(new URL('announcer.json', dir), 'utf8')) as Record<string, { src: string; alt: string; lang: string }>;
    expect(Object.keys(index).sort()).toEqual([...ANNOUNCER_LINES].sort());
    const held = fs.readdirSync(dir).filter((n) => n.startsWith('announce_'));
    expect(held.sort()).toEqual(Object.values(index).flatMap((f) => [f.src, f.alt]).sort());
    for (const n of held) expect(fs.statSync(new URL(n, dir)).size, n).toBeGreaterThan(0);
    // English for now: a hook announces only while the game speaks it
    for (const f of Object.values(index)) expect(f.lang).toBe('en');
    // none of them deploys before then
    expect(ELEVEN_ANNOUNCER).toEqual({});
  });
});

