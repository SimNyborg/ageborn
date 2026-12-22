/**
 * The dev switch for the ElevenLabs test batch (owner queue items 53 and 54): `?dev=1&sound=eleven` plays the test
 * batch's files (`eleven.gen.ts`, made by `tools/audio/eleven/install.py`) in place of the shipped ones for the sound
 * ids and music cues it covers; every other id and cue plays as shipped. Without the switch nothing changes, so
 * players only get the new sounds once the owner has heard and approved them.
 *
 * The switch is read once, when the service is built (`createWebAudioService`); a reload with or without it swaps
 * the sets.
 */
import type { MusicCueId } from '@/contracts';
import { ELEVEN_MUSIC_FILES, ELEVEN_MUSIC_GAIN_DB, ELEVEN_SFX_FILES, ELEVEN_SFX_SHEETS } from './eleven.gen';
import { sfxFiles as shippedSfxFiles, type SfxFiles } from './files';
import { fileMusic, type MusicDef } from './music';

export type SoundSet = 'shipped' | 'eleven';

/** The set a page URL asks for: the test batch only with both `dev=1` and `sound=eleven`. */
export function soundSetFromSearch(search: string): SoundSet {
  const q = new URLSearchParams(search);
  return q.get('dev') === '1' && q.get('sound') === 'eleven' ? 'eleven' : 'shipped';
}

/** The set this page asks for ('shipped' where there is no page, as in tests and tools). */
export function currentSoundSet(): SoundSet {
  try {
    const loc = (globalThis as { location?: { search?: unknown } }).location;
    return typeof loc?.search === 'string' ? soundSetFromSearch(loc.search) : 'shipped';
  } catch {
    return 'shipped';
  }
}

/** The effect sheets of a set: the test batch's sheet added and its ids pointed at it. */
export function sfxFilesFor(set: SoundSet, base: SfxFiles = shippedSfxFiles): SfxFiles {
  if (set !== 'eleven') return base;
  return { sheets: { ...base.sheets, ...ELEVEN_SFX_SHEETS }, entries: { ...base.entries, ...ELEVEN_SFX_FILES } };
}

/**
 * The music of a set: each test-batch cue keeps its role, layers, fallback score and prefetch list and takes the new
 * file, loop window and level trim.
 */
export function musicFor(set: SoundSet, base: Readonly<Record<MusicCueId, MusicDef>> = fileMusic): Readonly<Record<MusicCueId, MusicDef>> {
  if (set !== 'eleven') return base;
  const out: Record<MusicCueId, MusicDef> = { ...base };
  for (const [cue, f] of Object.entries(ELEVEN_MUSIC_FILES)) {
    const def = Object.hasOwn(base, cue) ? base[cue] : undefined;
    if (!def || def.kind !== 'file') continue;
    const gainDb = Object.hasOwn(ELEVEN_MUSIC_GAIN_DB, cue) ? ELEVEN_MUSIC_GAIN_DB[cue] : def.gainDb;
    out[cue] = {
      ...def,
      src: f.src,
      ...(f.loopStart !== undefined ? { loopStart: f.loopStart } : {}),
      ...(f.loopLength !== undefined ? { loopLength: f.loopLength } : {}),
      ...(gainDb !== undefined ? { gainDb } : {}),
    };
  }
  return out;
}
