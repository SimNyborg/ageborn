/**
 * The dev switch for the ElevenLabs test batch (owner queue items 53 and 54): `?dev=1&sound=eleven` plays the test
 * batch's files (`eleven.gen.ts`, made by `tools/audio/eleven/install.py`) in place of the shipped ones for the sound
 * ids and music cues it covers; every other id and cue plays as shipped. Without the switch nothing changes, so
 * players only get the new sounds once the owner has heard and approved them.
 *
 * The switch is read once, when the service is built (`createWebAudioService`); a reload with or without it swaps
 * the sets.
 *
 * The owner's picks (`LIVE_PICKS`, item 55 audit 2 P7 step 2, the listening page's answers E1) are the part of the
 * batch every player hears: the shipped set is the shipped files with the picked ids and cues pointed at the batch.
 * Until the owner answers, the picks are empty and the shipped set is exactly the shipped files.
 */
import type { MusicCueId, SoundId } from '@/contracts';
import { ELEVEN_MUSIC_FILES, ELEVEN_MUSIC_GAIN_DB, ELEVEN_SFX_FILES, ELEVEN_SFX_SHEETS } from './eleven.gen';
import { sfxFiles as shippedSfxFiles, type SfxFiles } from './files';
import { fileMusic, type MusicDef } from './music';

export type SoundSet = 'shipped' | 'eleven';

/** Which ids and cues of the test batch play for every player. */
export interface LivePicks {
  readonly sfx: readonly SoundId[];
  readonly music: readonly MusicCueId[];
}

/**
 * The owner's picks from the test batch (E1): empty until the owner answers the listening page. The switch-on is
 * this one line (`tools/audio/eleven/switch_on.py` writes it); a menu take other than the installed one is installed
 * first (`install.py --music`, README "ElevenLabs takes").
 */
export const LIVE_PICKS: LivePicks = { sfx: ['base_hit', 'coin_gain', 'die_bio', 'hit_blunt', 'hit_heavy', 'hit_pierce', 'hit_slash', 'spawn_pop', 'swing_whoosh', 'ui_click'], music: ['music.menu'] };

/** Whether any pick is live, so the shipped set differs from the shipped files. */
export function hasLivePicks(picks: LivePicks = LIVE_PICKS): boolean {
  return picks.sfx.length > 0 || picks.music.length > 0;
}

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

/**
 * The effect sheets of a set: the test batch's sheet added and its ids pointed at it (all of them behind the dev
 * switch; in the shipped set only the picked ones, and nothing at all while there are no picks).
 */
export function sfxFilesFor(set: SoundSet, base: SfxFiles = shippedSfxFiles, picks: LivePicks = LIVE_PICKS): SfxFiles {
  if (set === 'eleven') return { sheets: { ...base.sheets, ...ELEVEN_SFX_SHEETS }, entries: { ...base.entries, ...ELEVEN_SFX_FILES } };
  const picked = picks.sfx.filter((id) => Object.hasOwn(ELEVEN_SFX_FILES, id));
  if (picked.length === 0) return base;
  const entries: Record<string, SfxFiles['entries'][SoundId]> = { ...base.entries };
  for (const id of picked) entries[id] = ELEVEN_SFX_FILES[id]!;
  return { sheets: { ...base.sheets, ...ELEVEN_SFX_SHEETS }, entries };
}

/**
 * The music of a set: each test-batch cue keeps its role, layers, fallback score and prefetch list and takes the new
 * file, loop window and level trim.
 */
export function musicFor(set: SoundSet, base: Readonly<Record<MusicCueId, MusicDef>> = fileMusic, picks: LivePicks = LIVE_PICKS): Readonly<Record<MusicCueId, MusicDef>> {
  const cues = set === 'eleven' ? Object.keys(ELEVEN_MUSIC_FILES) : picks.music.filter((c) => Object.hasOwn(ELEVEN_MUSIC_FILES, c));
  if (cues.length === 0) return base;
  const out: Record<MusicCueId, MusicDef> = { ...base };
  for (const cue of cues) {
    const f = ELEVEN_MUSIC_FILES[cue]!;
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
