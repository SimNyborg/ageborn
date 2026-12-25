import { describe, expect, it } from 'vitest';
import { ELEVEN_MENU_TAKES, ELEVEN_MUSIC_FILES, ELEVEN_MUSIC_GAIN_DB, ELEVEN_SFX_FILES, ELEVEN_SFX_SHEETS } from '../eleven.gen';
import { altSource, sfxFiles } from '../files';
import { fileMusic, MUSIC_CUES } from '../music';
import { createWebAudioService } from '../service';
import { currentSoundSet, musicFor, sfxFilesFor, soundSetFromSearch } from '../soundSet';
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
    expect(sfxFilesFor('shipped')).toBe(sfxFiles);
    expect(musicFor('shipped')).toBe(fileMusic);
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
      expect(shipped.files!.sheetOf(id), id).toBe(sfxFiles.entries[id]?.sheet);
    }
    expect(shipped.files!.sheets()).toEqual(Object.keys(sfxFiles.sheets));
  });
});

// Node's fs, kept out of the browser bundle's import graph (as in `visuals/test/worldHd.test.ts`).
const nodeMod = async <T>(name: string): Promise<T> => (await import(/* @vite-ignore */ ['node', name].join(':'))) as T;

describe('the paid menu takes, kept in the repository (item 55 audit 2, P7 step 1)', () => {
  it('holds all four takes whole: no loop window, about 80 s, Opus with an AAC copy, the bytes on disk', async () => {
    const fs = await nodeMod<{ statSync(path: URL): { size: number } }>('fs');
    const root = new URL('../../../', import.meta.url);
    expect(Object.keys(ELEVEN_MENU_TAKES)).toEqual(['music.menu.take1', 'music.menu.take2', 'music.menu.take3', 'music.menu.take4']);
    for (const [name, f] of Object.entries(ELEVEN_MENU_TAKES)) {
      expect(f.src, name).toMatch(new RegExp(`^audio/eleven/${name.replace(/\./g, '\\.')}\\.[0-9a-f]{8}\\.ogg$`));
      expect(f.alt, name).toMatch(/^audio\/eleven\/.+\.m4a$/);
      // played through once by the menu pool, so no loop window
      expect(f.loopStart, name).toBeUndefined();
      expect(f.loopLength, name).toBeUndefined();
      expect(f.seconds, name).toBeGreaterThan(75);
      expect(f.seconds, name).toBeLessThanOrEqual(80);
      expect(fs.statSync(new URL(`public/${f.src}`, root)).size, name).toBe(f.bytes);
      expect(fs.statSync(new URL(`public/${f.alt!}`, root)).size, name).toBeGreaterThan(0);
      // stereo Opus at 48 kbps: about 6 KB a second
      expect(f.bytes / f.seconds, name).toBeLessThan(7 * 1024);
    }
    // nothing in the shipped music points at them yet: the pool comes with the music step
    const shipped = new Set(Object.values(fileMusic).flatMap((d) => (d.kind === 'file' ? [d.src] : [])));
    for (const f of Object.values(ELEVEN_MENU_TAKES)) expect(shipped.has(f.src)).toBe(false);
  });
});
