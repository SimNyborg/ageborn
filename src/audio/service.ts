/**
 * `WebAudioService`, the real `AudioService` (DESIGN B7, A13, B15 `audio.ts`).
 *
 * - Sound effects play from pre-rendered files (`files.ts`, made by `tools/audio`): one Ogg Opus
 *   sprite sheet per sound group, fetched after unlock (UI and shared battle sounds first, the age
 *   and capsule sheets when the music says they are coming, or on first use).
 * - The ZzFX definitions (`sounds.ts`, `bank.ts`) are the fallback while a sheet loads and on
 *   browsers that cannot decode it: `prerender()` renders the boot groups before the first gesture
 *   (< 300 ms, B16); a sound that is not rendered yet renders on first use; `renderLazily()` renders
 *   the rest in idle time only when there are no files (or they failed).
 * - Music plays the composed files (`fileMusic`) with the sequenced scores as their fallback.
 * - The AudioContext is created and resumed by `unlock()` on the first user gesture (iOS). When that
 *   attempt does not start it (the event carried no user activation, such as a touch `pointerdown`),
 *   every following gesture retries until it runs (`unlock.ts`). Effects played before that are
 *   dropped (nobody could hear them); the music cue, layers, transposition and bus volumes are
 *   remembered and applied on unlock.
 * - `play` goes through the voice policy (`voices.ts`): 4 voices per id, an absolute 40 ms retrigger
 *   gap, a global cap, priority for the caps (higher wins; pass a higher `priority` for sounds the
 *   player caused), a random variant, pitch ±8% and volume ±3 dB. `pitchBp` scales the rate (10000 =
 *   as is), `volumeDb` adds gain and `pan` (-1..1) places the sound with a balance law (`balancePan`:
 *   a panned sound at the centre is as loud as an unpanned one). Non-finite numbers fall back to the
 *   defaults instead of throwing inside the caller's frame.
 * - Two or three identical world effects on the same frame play as a stack (queue item 38, A7): the
 *   extra blows start 11-27 ms later at another pitch, a little softer; a busy burst of world effects is
 *   softened and capped (`voices.ts`), so a clash stays a crash, not noise.
 * - `setBattleAmbience(level)` (duck-typed, not in the contract; the battle view calls it about every
 *   250 ms) plays the battle ambience loop from the battle sheet at a smoothed level, starts it on the
 *   first level above 0 and stops it once it has been silent for a few seconds.
 * - `music.duck(db, ms)` lowers the music bus by |db| for `ms` (A13: 6 dB during powers, evolves and
 *   walkouts); `music.transpose(semitones)` sets the total key change (see `musicEngine.ts`).
 * - Decoded audio is float samples, 37 MB for a 96.6 s stereo loop and 30 MB for the 158 s match sheet at
 *   48 kHz, and iOS counts it against the tab (memory round 2026-10-18). Music decodes only the cues that
 *   play: upcoming cues are fetched compressed (`prefetchFile`, about 0.6 MB a loop) and decoded when they
 *   start, or ahead when the battle's evolve begins (the Ascension's long duck, `PREPARE_DUCK_MS`). Effect
 *   sheets of an age nothing has played for `SFX_SHEET_IDLE_MS` are let go of (they load again if asked): a
 *   Long War kept every age's sheet decoded. An era's ambience sheet goes as soon as its bed has stopped in
 *   another era. An optional sheet that fails to load fails on its own (`files.ts`): its sounds play the ZzFX
 *   fallback, and the next cue tries it again.
 */
import type { AudioService, Bus, MusicCueId, MusicLayer, SoundId } from '@/contracts';
import { SoundBank, type RenderStats } from './bank';
import { ANNOUNCE_SOUND_PREFIX, ANNOUNCER_LINE_GAIN_DB, announcerEnabled, announcerSpeaks } from './announcer';
import { ELEVEN_ANNOUNCER, type AnnouncerFile } from './eleven.gen';
import { assetUrl, canPlayOpus, decodedBytes, sfxFiles as defaultSfxFiles, SfxFileBank, sourceOrder, type Clip, type SfxFiles, type SheetState } from './files';
import { holdParam, Mixer } from './mixer';
import { continuesBattle, fileMusic, music as seqMusic, type MusicDef, type MusicRole } from './music';
import { MUSIC_LAYERS, MusicEngine } from './musicEngine';
import {
  BOOT_GROUPS,
  DEFAULT_GAP_MS,
  DEFAULT_MAX_VOICES,
  DEFAULT_PITCH_VAR_BP,
  DEFAULT_VOL_VAR_DB,
  SOUND_GROUPS,
  signatureDropOf,
  sounds as defaultSounds,
  type EraGroup,
  type SoundDef,
  type SoundGroup,
} from './sounds';
import { currentSoundSet, hasLivePicks, musicFor, sfxFilesFor, type SoundSet } from './soundSet';
import { createAudioContext, isRunning, keepAlive, unlockContext } from './unlock';
import {
  balancePan,
  dbToGain,
  DEFAULT_MAX_TOTAL_VOICES,
  pickVariant,
  rollVariation,
  STACK_JITTER_S,
  STACK_MAX,
  STACK_SPREAD,
  UI_PRIORITY_BONUS,
  VoicePolicy,
} from './voices';

export type PlayOptions = Parameters<AudioService['play']>[1];

export interface WebAudioServiceOptions {
  /** The ZzFX manifest (the fallback, and the mix settings of every id). */
  sounds?: Readonly<Record<SoundId, SoundDef>>;
  /** Pre-rendered effect sheets (default: the generated ones; null plays ZzFX only). */
  sfxFiles?: SfxFiles | null;
  /** Music manifest (default: the composed files with their scores as fallback). */
  music?: Readonly<Record<MusicCueId, MusicDef>>;
  /** Creates the AudioContext on unlock (default: the browser's AudioContext). */
  createContext?: () => AudioContext | null;
  /** Random source for variants and variation (default Math.random). */
  random?: () => number;
  /** 'interval' runs the music scheduler on a timer; 'manual' leaves `tick()` to the caller (tests). */
  scheduler?: 'interval' | 'manual';
  /** Global cap on simultaneous effect voices. */
  maxVoices?: number;
  /** Render rate for effects (default 32 kHz, see bank.ts). */
  sampleRate?: number;
  /** Adds a peak meter after the limiter (dev soundboard). */
  meter?: boolean;
  /** Where gestures are heard to resume after an interruption (default document). */
  gestureTarget?: EventTarget | null;
  /** Loads a file sound or cue (default fetch + decodeAudioData). */
  fetchFile?: (src: string) => Promise<ArrayBuffer>;
  /** The clock (ms) of the effect sheets' idle release (default `performance.now`). */
  now?: () => number;
  /** The announcer's lines (default `ELEVEN_ANNOUNCER`, the owner's voice B, P7). */
  announcer?: Readonly<Record<string, AnnouncerFile>>;
  /** Whether the announcer may speak (default the release switch `ANNOUNCER_LIVE` or `?dev=1&announcer=1`). */
  announcerLive?: boolean;
  /**
   * The game's language (`i18n.locale`), for the announcer's English-only guard. Read first; without it the guard uses
   * the language the last warm named (`warmAnnouncer(locale)`: a battle's), and with neither no line is said (the
   * guard fails closed: review r1 FIX 1). The capsule show names none, so its "Legendary!" needs this option.
   */
  locale?: () => string | undefined;
  warn?: (msg: string) => void;
}

/**
 * A music duck at least this long is the evolve's Ascension (the riser's duck lasts `ascendMs`, 2.5 s; power
 * and moment ducks last 0.8-1.8 s): the next age's loop is decoded then, so it starts on the fanfare.
 */
export const PREPARE_DUCK_MS = 2000;

/** An age's effect sheet nothing has played from for this long (ms) is let go of; it loads again if asked. */
export const SFX_SHEET_IDLE_MS = 60_000;

/** How often (ms) the idle effect sheets are looked for. */
const SFX_IDLE_CHECK_MS = 5000;

/**
 * Effect sheets never let go of once loaded: the UI and its Amber and Dust (queue item 48), the shared battle sounds,
 * the match's, the signature cues (`recorded.gen.ts`, drops 1 and 2; a drop's mechanics play in every age) and the
 * menus' reward moments (a promotion can come with any Result). None of the recorded sheets boots (`BOOT_SHEETS`):
 * each loads when a screen or a battle warms it (`warmSheets`, `warmSignatures`) or on its first cue.
 */
const KEPT_SHEETS: readonly string[] = ['ui', 'currency', 'battle', 'match', 'signatures', 'signatures2', 'rewards'];

/** Effect groups the battle trim (N12) leaves alone: the capsule show's and the menus' reward moments keep their level. */
const UNTRIMMED_GROUPS: readonly string[] = ['capsule', 'rewards'];

/** The battle ambience loop's sound id (a loop window in the battle sheet, `SfxFileEntry.loop`). */
export const AMBIENCE_ID = 'ambience_battle';
/**
 * Its level at `setBattleAmbience(1)`, relative to the rendered loop (dB): the loop is -38.5 LUFS, so a full
 * fight's bed sits about 4 LU under the battle music and 15 LU under a single hit.
 */
export const AMBIENCE_TRIM_DB = 1;
/** The level curve: gain = level ** AMBIENCE_CURVE (linear: half the fight -6 dB, a third -10 dB). */
export const AMBIENCE_CURVE = 1;
/**
 * The era whose ambience a battle cue plays (item 55 audit 2, P7: AA-6): its sheet holds the bed that loops in place of
 * `ambience_battle` and the far one-shots dropped in now and then. Cues outside a battle have none.
 */
const ERA_OF_CUE: Readonly<Record<string, EraGroup>> = {
  'music.stone': 'era_ancient',
  'music.bronze': 'era_ancient',
  'music.medieval': 'era_powder',
  'music.shogun': 'era_powder',
  'music.gunpowder': 'era_powder',
  'music.industrial': 'era_machine',
  'music.modern': 'era_machine',
  'music.future': 'era_future',
  'music.cosmic': 'era_future',
};
/** Each era's bed (a seamless loop window in its sheet) and its far one-shots. */
export const ERA_BED: Readonly<Record<EraGroup, SoundId>> = { era_ancient: 'ambience_ancient', era_powder: 'ambience_powder', era_machine: 'ambience_machine', era_future: 'ambience_future' };
export const ERA_EVENTS: Readonly<Record<EraGroup, readonly SoundId[]>> = {
  era_ancient: ['amb_ancient_horn', 'amb_ancient_cry', 'amb_ancient_drums'],
  era_powder: ['amb_powder_volley', 'amb_powder_cannon', 'amb_powder_fife'],
  era_machine: ['amb_machine_shell', 'amb_machine_whistle', 'amb_machine_engine'],
  era_future: ['amb_future_zap', 'amb_future_flyby', 'amb_future_pulse'],
};
/** The gap between two far one-shots (s): random between these, so the far battle never runs on a fixed circle. */
export const AMBIENT_EVENT_MIN_S = 3;
export const AMBIENT_EVENT_MAX_S = 9;
/** How far each one-shot pans at most (-1..1). */
export const AMBIENT_EVENT_PAN = 0.7;

/** The era of a music cue, or null outside a battle cue. */
export function eraOfCue(cue: MusicCueId | null): EraGroup | null {
  return cue !== null && Object.hasOwn(ERA_OF_CUE, cue) ? ERA_OF_CUE[cue]! : null;
}

/**
 * The next far one-shot: one of the era's three in random order, never the one just played (`random` in [0, 1)).
 */
export function nextAmbientEvent(era: EraGroup, last: SoundId | null, random: () => number): SoundId {
  const pool = ERA_EVENTS[era].filter((id) => id !== last);
  return pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]!;
}

/** The announcer's lines (P7: the owner's voice B): the countdown's words, the result and the Legendary reveal. */
export const ANNOUNCER_LINES = ['three', 'two', 'one', 'fight', 'victory', 'defeat', 'legendary'] as const;
export type AnnouncerLine = (typeof ANNOUNCER_LINES)[number];
/** The lines said on a result's stinger: they start on the stinger's first note (`announce` waits for the music). */
const RESULT_LINES: ReadonlySet<string> = new Set(['victory', 'defeat']);
/**
 * How long a result line waits for its stinger to begin (ms) before it is said anyway: a stinger's file is decoded
 * ahead and begins about 0.1 s after its cue (review r1 note 5); one that is late or missing does not hold the line.
 */
export const RESULT_LINE_WAIT_MS = 400;
/** How far the music ducks under an announcer line (dB), as under the narrator. */
export const ANNOUNCER_DUCK_DB = -6;

/** Smoothing time constant of the ambience level (s): the 250 ms updates glide, a battle's end fades. */
export const AMBIENCE_TAU_S = 0.6;
/** The loop stops after this long at level 0 (s), by then about 40 dB down. */
export const AMBIENCE_STOP_S = 3;

interface VoiceHandle {
  src: AudioBufferSourceNode;
  gain: GainNode;
}

interface AmbienceVoice {
  /** The bed it loops (`ambience_battle` or an era's). */
  id: SoundId;
  src: AudioBufferSourceNode;
  gain: GainNode;
  /** Audio time the level went to 0, or null while it is above 0. */
  silentSince: number | null;
}

/**
 * How many identical starts of a sound one frame may stack (A7): world effects that vary their pitch,
 * three; UI sounds and sounds that must hold their pitch (musical, timed, caller-pitched) never stack.
 */
export function stackLimit(def: SoundDef): number {
  if (def.bus !== 'sfx') return 1;
  if ((def.pitchVarBp ?? DEFAULT_PITCH_VAR_BP) === 0) return 1;
  return Math.min(STACK_MAX, def.maxVoices ?? DEFAULT_MAX_VOICES);
}

/**
 * Sheets to load for a music cue: the age now playing and the next one (DESIGN B7 lazy loading), and the era
 * ambience of the age now playing (P7; the next era's loads with the next cue, and the old bed plays until it decodes).
 */
const SHEETS_FOR_CUE: Readonly<Record<MusicCueId, readonly string[]>> = {
  // The eight ages in match order (A17.8): each cue fetches its age and the next one.
  'music.stone': ['stone', 'bronze', 'match', 'era_ancient'],
  'music.bronze': ['bronze', 'medieval', 'match', 'era_ancient'],
  'music.medieval': ['medieval', 'gunpowder', 'match', 'era_powder'],
  'music.gunpowder': ['gunpowder', 'industrial', 'match', 'era_powder'],
  'music.industrial': ['industrial', 'modern', 'match', 'era_machine'],
  'music.modern': ['modern', 'future', 'match', 'era_machine'],
  'music.future': ['future', 'cosmic', 'match', 'era_future'],
  'music.cosmic': ['cosmic', 'match', 'era_future'],
  'music.capsule': ['capsule'],
};
/**
 * Sheets loaded right after unlock, in order (every match opens in Stone and moves to Bronze). The small `currency`
 * sheet (queue item 48) comes with the UI's: a quest or a road reward can be claimed in the first minute. No signature
 * drop's sheet boots (R2 review): the live game plays no drop, so its cues cannot sound, and a boot sheet would cost
 * every player its download and about 8 MB decoded (42.5 s mono at 48 kHz) for nothing. A drop's sheet loads when a
 * battle on its content warms it (`warmSignatures`), else on its first cue (the ZzFX fallback plays that one), and
 * stays (`KEPT_SHEETS`).
 */
const BOOT_SHEETS: readonly string[] = ['ui', 'currency', 'battle', 'stone', 'bronze', 'match'];

/**
 * The decoded audio the service holds now (`decodedStats`, the dev memory hook; MEM follow-up): effect sheets, music
 * and other files, and the ZzFX fallback renders, each as buffers and decoded bytes (32-bit float PCM). A music loop
 * the engine still plays after the service let go of it is not counted.
 */
export interface DecodedAudioStats {
  bytes: number;
  buffers: number;
  /** The context's sample rate (decoded sizes scale with it), or null while locked. */
  sampleRate: number | null;
  sheets: { count: number; bytes: number };
  /** Music and the other decoded files (sound ids that point to a file, the announcer's lines). */
  files: { count: number; bytes: number };
  fallback: { count: number; bytes: number };
  /** Decoded MB per effect sheet and file (rounded to 0.1). */
  bySource: Record<string, number>;
}

export interface ServiceStats {
  started: number;
  dropped: { gap: number; idCap: number; totalCap: number; burst: number; locked: number; unknown: number; loading: number };
  stolen: number;
  /** Starts that played as an extra blow of a same-frame stack (A7). */
  stacked: number;
  voices: number;
}

const SCHEDULER_MS = 25;
/** Crossfade and fade-out time when the caller gives none. */
const DEFAULT_FADE_MS = 600;

function defaultNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/** `x` when it is a finite number, else `fallback`. */
function finite(x: number | undefined, fallback: number): number {
  return x !== undefined && Number.isFinite(x) ? x : fallback;
}

export class WebAudioService implements AudioService {
  readonly bank: SoundBank;
  /** The pre-rendered effect sheets (null when the service plays ZzFX only). */
  readonly files: SfxFileBank | null;
  ctx: AudioContext | null = null;
  mixer: Mixer | null = null;
  engine: MusicEngine | null = null;
  readonly stats: ServiceStats = { started: 0, dropped: { gap: 0, idCap: 0, totalCap: 0, burst: 0, locked: 0, unknown: 0, loading: 0 }, stolen: 0, stacked: 0, voices: 0 };

  private readonly soundDefs: Readonly<Record<SoundId, SoundDef>>;
  private readonly musicDefs: Readonly<Record<MusicCueId, MusicDef>>;
  private readonly random: () => number;
  private readonly voices: VoicePolicy<VoiceHandle>;
  private readonly buffers = new Map<SoundId, AudioBuffer[]>();
  /** Decoded files (music and effect sheets) by manifest source. */
  private readonly fileLoads = new Map<string, Promise<AudioBuffer>>();
  /** A load's buffer once decoded, by its promise (weak: it goes when `fileLoads` lets go of the load; `decodedStats`). */
  private readonly settled = new WeakMap<Promise<AudioBuffer>, AudioBuffer>();
  /** Fetched, not yet decoded files (upcoming music, `prefetchFile`), by manifest source: compressed bytes. */
  private readonly fetchedFiles = new Map<string, Promise<ArrayBuffer>>();
  private lastIdleCheck = 0;
  private readonly now: () => number;
  private readonly lastVariant = new Map<SoundId, number>();
  /** Per id, the playback rate of its latest stack's first voice (the extra blows spread from it). */
  private readonly stackRate = new Map<SoundId, number>();
  /** The battle ambience: the level asked for (0..1) and the loop playing, if any. */
  private ambienceLevel = 0;
  private ambience: AmbienceVoice | null = null;
  /** Beds an era change cross-faded out, stopped once silent (P7). */
  private ambienceFading: AmbienceVoice[] = [];
  /** Audio time the next far one-shot is due (0: not scheduled yet), and the one played last (P7). */
  private nextAmbientEventAt = 0;
  private lastAmbientEvent: SoundId | null = null;
  /** The announcer's lines: loads in flight and decoded buffers (P7), and whether a battle asked to warm them. */
  private readonly announcerLoads = new Map<string, Promise<AudioBuffer>>();
  private readonly announcerBuffers = new Map<string, AudioBuffer>();
  /** The lines a caller asked to warm that could not load yet: before unlock, or while the voices are off. */
  private readonly announcerWarm = new Set<string>();
  /** Lines the announcer stands down from, with how many holders (`holdAnnouncer`). */
  private readonly announcerHolds = new Map<string, number>();
  /** A result line waiting for its stinger's first note (`play('announce_victory')`), and since when (page ms). */
  private pendingResultLine: { line: string; since: number } | null = null;
  /** When the last stinger begins (context time) and when that was known (context time), for a line asked just after. */
  private lastStingerStart: { at: number; known: number } | null = null;
  private readonly announcerFiles: Readonly<Record<string, AnnouncerFile>>;
  private readonly announcerLive: boolean;
  /** The player's switch for the voices (Settings, `setAnnouncer`). */
  private announcerWanted = true;
  /** The line said last, so that switching the voices off or hiding the page ends it (`cutAnnouncer`). */
  private announcerVoice: VoiceHandle | null = null;
  /** The language the last `warmAnnouncer(locale)` named. */
  private announcerLocale: string | undefined = undefined;
  private readonly volumes: Record<Bus, number> = { master: 1, music: 1, sfx: 1, ui: 1, voice: 1 };
  private readonly warned = new Set<string>();
  /** Music requests made before the context exists. */
  private pendingCue: { cue: MusicCueId; fadeMs: number } | null = null;
  private readonly pendingLayers: Record<MusicLayer, number> = { intensity: 0, overdrive: 0, siege: 0 };
  private pendingTranspose = 0;
  private unlocking: Promise<void> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private stopKeepAlive: (() => void) | null = null;
  private lazyStarted = false;
  /** renderLazily() was asked for while files were expected; it runs if they fail. */
  private lazyWanted: ((task: () => void) => void) | null | undefined = undefined;
  /** The sheets callers asked to warm (`warmSheets`, `warmSignatures`), in the order asked; kept once loaded. */
  private readonly warmed: string[] = [];

  constructor(private readonly o: WebAudioServiceOptions = {}) {
    this.soundDefs = o.sounds ?? defaultSounds;
    this.musicDefs = o.music ?? fileMusic;
    this.announcerFiles = o.announcer ?? ELEVEN_ANNOUNCER;
    this.announcerLive = o.announcerLive ?? announcerEnabled();
    this.random = o.random ?? Math.random;
    this.now = o.now ?? defaultNow;
    this.voices = new VoicePolicy<VoiceHandle>(o.maxVoices ?? DEFAULT_MAX_TOTAL_VOICES);
    this.bank = new SoundBank(this.soundDefs, o.sampleRate !== undefined ? { sampleRate: o.sampleRate } : {});
    const files = o.sfxFiles === undefined ? defaultSfxFiles : o.sfxFiles;
    this.files = files
      ? new SfxFileBank(
          files,
          (src) => this.loadFile(src),
          (msg, global) => {
            this.warnOnce(msg);
            // Files are out: render the ZzFX fallback ahead of use after all (one optional sheet's failure is not that).
            if (global && this.lazyWanted !== undefined) this.renderLazily(this.lazyWanted ?? undefined);
          },
          this.now,
          // Audio release pass A1: only the boot sheets (and the dev batch that boots with them) switch every sound to
          // ZzFX when they fail; an era's or an age's sheet in mid-battle fails on its own and loads again on the next cue.
          (sheet) => !BOOT_SHEETS.includes(sheet) && (SOUND_GROUPS as readonly string[]).includes(sheet),
          // POLISH-PERF D12: an era sheet keeps its one-shots at the context's rate and its bed at half of it, and the
          // decoded sheet is let go of (here too: `fileLoads` would otherwise keep it)
          {
            makeBuffer: (channels, length, rate) => {
              if (!this.ctx) throw new Error('audio is locked');
              return this.ctx.createBuffer(channels, length, rate);
            },
            done: (src) => this.fileLoads.delete(src),
          },
        )
      : null;
  }

  /**
   * The decoded audio held now, read only (the dev memory hook, `__agebornDev.memory().audio`): effect sheets, music
   * and other files, the ZzFX fallback renders. Each buffer counts once.
   */
  decodedStats(): DecodedAudioStats {
    const seen = new Set<AudioBuffer>();
    const out: DecodedAudioStats = { bytes: 0, buffers: 0, sampleRate: this.ctx?.sampleRate ?? null, sheets: { count: 0, bytes: 0 }, files: { count: 0, bytes: 0 }, fallback: { count: 0, bytes: 0 }, bySource: {} };
    const add = (b: AudioBuffer, to: { count: number; bytes: number }, source?: string): void => {
      if (seen.has(b)) return;
      seen.add(b);
      const n = decodedBytes(b);
      to.count += 1;
      to.bytes += n;
      out.buffers += 1;
      out.bytes += n;
      if (source !== undefined) out.bySource[source] = Math.round(((out.bySource[source] ?? 0) + n / 1e6) * 10) / 10;
    };
    for (const { sheet, buffer } of this.files?.decodedSheets() ?? []) add(buffer, out.sheets, sheet);
    for (const [src, p] of this.fileLoads) {
      const b = this.settled.get(p);
      if (b) add(b, out.files, src);
    }
    // the announcer's lines (P7, about 1.5 MB once warmed; audio release pass A6) count with the files
    for (const [line, b] of this.announcerBuffers) add(b, out.files, `announce:${line}`);
    for (const list of this.buffers.values()) for (const b of list) add(b, out.fallback);
    return out;
  }

  /** Per sheet: idle, loading, ready or failed (dev soundboard). */
  sheetStates(): Record<string, SheetState> {
    const out: Record<string, SheetState> = {};
    if (this.files) for (const s of this.files.sheets()) out[s] = this.files.sheetState(s);
    return out;
  }

  /**
   * Sheets that are no sound group's: the dev switch's test batch (`soundSet.ts`), which holds UI and battle sounds,
   * so it loads with the boot sheets and is never let go of.
   */
  private extraSheets(): string[] {
    return this.files ? this.files.sheets().filter((s) => !(SOUND_GROUPS as readonly string[]).includes(s)) : [];
  }

  /**
   * Preloads effect sheets a screen or a battle is about to need, so its first cue already plays the recording, not the
   * ZzFX fallback while the sheet loads: the menus' reward moments (`rewards`, when ranks or the level marks are live),
   * the Mint's (`mint`, a battle with the Mint), a signature drop's (`warmSignatures`). A sheet nothing asks for loads
   * on its first cue as before, so the live game loads none of these until their features are on. Asked before unlock,
   * the sheets load right after the boot sheets; asked again, a sheet already warmed is not loaded twice. A warmed
   * sheet is kept for the session. Unknown names are ignored. Duck-typed: not part of the `AudioService` contract.
   */
  warmSheets(sheets: readonly string[]): void {
    const files = this.files;
    if (!files) return;
    const known = files.sheets();
    const fresh = sheets.filter((s) => known.includes(s) && !this.warmed.includes(s));
    if (fresh.length === 0) return;
    this.warmed.push(...fresh);
    this.loadSheets(fresh);
  }

  /**
   * Preloads the signature sheets a drop's content plays (drops 1 to `drop`: `signatures`, `signatures2`, ...), so a
   * battle's first signature cue already plays its recording. A battle calls it when its content carries signatures:
   * a drop's preview (`?dev=1&sig=<drop>`) or, once a drop is switched on, the live game. Without a drop nothing calls
   * it, so the live game loads no signature sheet (R2). Drop 0 or a bad number warms nothing (`warmSheets`).
   */
  warmSignatures(drop: number): void {
    if (!this.files || !Number.isFinite(drop) || drop < 1) return;
    const upTo = Math.floor(drop);
    const sheets = this.files.sheets().filter((s) => signatureDropOf(s) >= 1 && signatureDropOf(s) <= upTo);
    this.warmSheets(sheets.sort((a, b) => signatureDropOf(a) - signatureDropOf(b)));
  }

  /** Loads effect sheets in order, one after the other (after unlock). */
  private loadSheets(sheets: readonly string[]): void {
    const files = this.files;
    if (!files || files.failed || !this.ctx) return;
    const next = (k: number): void => {
      const s = sheets[k];
      if (s === undefined || files.failed) return;
      void files.loadSheet(s).then(() => next(k + 1));
    };
    next(0);
  }

  /** 'locked' before the first gesture, then the context's state. */
  get state(): 'locked' | AudioContextState {
    return this.ctx ? this.ctx.state : 'locked';
  }

  // ------------------------------------------------------------------------------------------------
  // Pre-rendering

  /** True while the recorded sheets are in use (the ZzFX renders are only their fallback). */
  get usesFiles(): boolean {
    return this.files !== null && !this.files.failed;
  }

  /** Renders sound groups now (default: the boot groups, B7). Returns what it did and how long it took. */
  prerender(groups: readonly SoundGroup[] = BOOT_GROUPS): RenderStats {
    return this.bank.renderGroups(groups);
  }

  /**
   * Renders every remaining sound one at a time when the browser is idle (B7 "the rest render
   * lazily"). `idle` defaults to requestIdleCallback, or a 0 ms timeout.
   */
  renderLazily(idle?: (task: () => void) => void): void {
    if (this.files && !this.files.failed) {
      // The files replace the ZzFX renders; keep the request in case they fail.
      this.lazyWanted = idle ?? null;
      return;
    }
    if (this.lazyStarted) return;
    this.lazyStarted = true;
    const schedule = idle ?? defaultIdle;
    const queue = this.bank.pending(SOUND_GROUPS);
    const next = (): void => {
      const t0 = defaultNow();
      // A few sounds per slice, never much more than a frame's worth of work.
      while (queue.length > 0 && defaultNow() - t0 < 8) {
        const id = queue.shift() as SoundId;
        if (this.bank.isRendered(id) || this.buffers.has(id)) continue;
        this.bank.renderIds([id]);
        if (this.ctx) this.buffersFor(id);
      }
      if (queue.length > 0) schedule(next);
    };
    schedule(next);
  }

  // ------------------------------------------------------------------------------------------------
  // Unlock

  unlock(): Promise<void> {
    if (!this.ctx) {
      const ctx = (this.o.createContext ?? createAudioContext)();
      if (!ctx) return Promise.resolve();
      this.ctx = ctx;
      this.setUpGraph(ctx);
    }
    const ctx = this.ctx;
    if (isRunning(ctx)) return Promise.resolve();
    if (!this.unlocking) {
      this.unlocking = unlockContext(ctx).finally(() => {
        this.unlocking = null;
      });
    }
    return this.unlocking;
  }

  private setUpGraph(ctx: AudioContext): void {
    this.mixer = new Mixer(ctx, { meter: this.o.meter === true });
    for (const bus of Object.keys(this.volumes) as Bus[]) this.mixer.setVolume(bus, this.volumes[bus]);
    const fallbackGainDb: Record<MusicCueId, number> = {};
    for (const [cue, d] of Object.entries(seqMusic)) fallbackGainDb[cue] = d.gainDb ?? 0;
    this.engine = new MusicEngine(ctx, this.mixer.input('music'), {
      manifest: this.musicDefs,
      loadFile: (src) => this.loadFile(src),
      releaseFile: (src) => this.fileLoads.delete(src),
      prefetchFile: (src) => this.prefetchFile(src),
      forgetFile: (src) => this.fetchedFiles.delete(src),
      fallbackGainDb,
      onStart: (_cue, role, at) => this.onMusicStart(role, at),
      ...(this.o.warn ? { warn: this.o.warn } : {}),
    });
    for (const l of MUSIC_LAYERS) this.engine.setLayer(l, this.pendingLayers[l]);
    this.engine.transpose(this.pendingTranspose);
    if (this.pendingCue) {
      const { cue, fadeMs } = this.pendingCue;
      this.pendingCue = null;
      // The cue was asked for before audio could start: begin it now, with the layers it had.
      this.engine.setCue(cue, fadeMs);
      for (const l of MUSIC_LAYERS) this.engine.setLayer(l, this.pendingLayers[l]);
      this.engine.transpose(this.pendingTranspose);
    }
    // the sheets a screen or a battle asked to warm before unlock come after the boot sheets
    this.loadSheets([...BOOT_SHEETS, ...this.extraSheets(), ...this.warmed]);
    this.loadWarmLines();
    const cue = this.engine.cue;
    if (cue) this.loadSheets(SHEETS_FOR_CUE[cue] ?? []);
    const doc = typeof document !== 'undefined' ? document : null;
    this.stopKeepAlive = keepAlive(ctx, this.o.gestureTarget !== undefined ? this.o.gestureTarget : doc, doc, () => this.cutAnnouncer(false));
    if (this.o.scheduler !== 'manual') this.timer = setInterval(() => this.tick(), SCHEDULER_MS);
  }

  /** Runs the music scheduler once (the interval does this every 25 ms), and now and then the sheets' idle release. */
  tick(): void {
    if (this.engine && this.ctx && isRunning(this.ctx)) this.engine.update();
    const pending = this.pendingResultLine;
    // the stinger is late or never came (a cue that did not change, a failed file): the line is said now
    if (pending && this.now() - pending.since >= RESULT_LINE_WAIT_MS) {
      this.pendingResultLine = null;
      this.announce(pending.line);
    }
    this.stopSilentAmbience();
    const now = this.now();
    if (now - this.lastIdleCheck >= SFX_IDLE_CHECK_MS) {
      this.lastIdleCheck = now;
      this.releaseIdleSheets(now);
    }
  }

  /**
   * Lets go of the effect sheets nothing has played from for `SFX_SHEET_IDLE_MS`, but for the UI, battle and
   * match sheets and those of the music now (an age and the next; Stone and Bronze outside a battle, where the
   * next one starts), and at once of an era sheet whose bed has stopped in another era (A5). A voice playing from
   * a released sheet plays on; a sound asked for again loads it again.
   */
  private releaseIdleSheets(now: number): string[] {
    const files = this.files;
    if (!files || files.failed) return [];
    const cue = this.engine ? this.engine.cue : null;
    const keep = new Set<string>([...KEPT_SHEETS, ...this.extraSheets(), ...this.warmed, ...(cue !== null && SHEETS_FOR_CUE[cue] ? SHEETS_FOR_CUE[cue] : ['stone', 'bronze'])]);
    const gone = files.releaseIdle(keep, SFX_SHEET_IDLE_MS, now);
    this.forgetSheetFiles(gone);
    return [...gone, ...this.releaseFinishedEras(now)];
  }

  /**
   * Lets go of every era sheet whose bed has stopped while the cue is another era's (audio release pass A5): eras only
   * move forward in a battle, so waiting the idle time only held two era sheets after every evolve. Called on the idle
   * check and the moment a faded bed stops (POLISH-PERF D12), so the old era's sheet goes with its bed.
   */
  private releaseFinishedEras(now: number = this.now()): string[] {
    const files = this.files;
    if (!files || files.failed) return [];
    const done = new Set<string>(this.finishedEraSheets());
    if (done.size === 0) return [];
    const gone = files.releaseIdle(new Set(files.sheets().filter((x) => !done.has(x))), 0, now);
    this.forgetSheetFiles(gone);
    return gone;
  }

  /** Drops released sheets' decoded files from `fileLoads` too (a sheet not compacted is held there as well). */
  private forgetSheetFiles(sheets: readonly string[]): void {
    for (const sheet of sheets) {
      const src = this.files?.files.sheets[sheet]?.src;
      if (src) this.fileLoads.delete(src);
    }
  }

  /** The era sheets neither the cue's era nor a bed still playing (or fading out) needs (A5). */
  private finishedEraSheets(): EraGroup[] {
    const era = eraOfCue(this.cue);
    const playing = new Set([this.ambience, ...this.ambienceFading].flatMap((a) => (a ? [a.id] : [])));
    return (Object.keys(ERA_BED) as EraGroup[]).filter((e) => e !== era && !playing.has(ERA_BED[e]));
  }

  // ------------------------------------------------------------------------------------------------
  // Effects

  play(id: SoundId, o?: PlayOptions): void {
    const def = Object.hasOwn(this.soundDefs, id) ? this.soundDefs[id] : undefined;
    // an announcer line carried as a cue (the capsule show's `announce_legendary`): said only where the announcer is on
    if (!def && id.startsWith(ANNOUNCE_SOUND_PREFIX)) {
      const line = id.slice(ANNOUNCE_SOUND_PREFIX.length);
      if (!this.announcerOn(line)) return;
      if (RESULT_LINES.has(line)) this.announceOnStinger(line);
      else this.announce(line);
      return;
    }
    if (!def) {
      this.stats.dropped.unknown++;
      this.warnOnce(`Unknown sound id "${id}"`);
      return;
    }
    const ctx = this.ctx;
    const mixer = this.mixer;
    if (!ctx || !mixer || !isRunning(ctx)) {
      this.stats.dropped.locked++;
      return;
    }
    const found = this.clipsFor(id);
    if (!found || found.clips.length === 0) {
      this.stats.dropped.loading++;
      return;
    }
    const clips = found.clips;
    const now = ctx.currentTime;
    const priority = (o?.priority ?? 0) + (def.bus === 'ui' ? UI_PRIORITY_BONUS : 0);
    const burst = def.bus === 'sfx';
    const verdict = this.voices.admit(id, priority, now, { maxVoices: def.maxVoices ?? DEFAULT_MAX_VOICES, gapMs: def.gapMs ?? DEFAULT_GAP_MS, stack: stackLimit(def), burst });
    if (!verdict.ok) {
      this.stats.dropped[verdict.reason]++;
      return;
    }
    for (const v of verdict.steal) {
      this.stopVoice(v.handle, now);
      this.voices.ended(v.handle);
      this.stats.stolen++;
    }

    const k = pickVariant(this.random, clips.length, this.lastVariant.get(id));
    this.lastVariant.set(id, k);
    const clip = clips[k] as Clip;
    const vary = rollVariation(this.random, def.pitchVarBp ?? DEFAULT_PITCH_VAR_BP, def.volVarDb ?? DEFAULT_VOL_VAR_DB);
    // A non-finite option would make the AudioParam setters throw inside the caller's frame.
    const asked = finite(o?.pitchBp, 10000) / 10000;
    // An extra blow of a stack: a few ms after the first, at a pitch spread from the first one's, softer.
    const spread = STACK_SPREAD[verdict.stack] ?? (STACK_SPREAD[0] as (typeof STACK_SPREAD)[number]);
    const first = verdict.stack > 0 ? this.stackRate.get(id) : undefined;
    const rate = Math.max(0.25, Math.min(4, first !== undefined ? first * spread.rate : vary.rate * asked));
    if (verdict.stack === 0) this.stackRate.set(id, rate);
    const delay = verdict.stack > 0 ? spread.delayS + this.random() * STACK_JITTER_S : 0;
    const panned = finite(o?.pan, 0) !== 0 && typeof ctx.createStereoPanner === 'function' ? balancePan(finite(o?.pan, 0)) : null;
    // Files are mastered to their level; the manifest trim belongs to the ZzFX designs.
    const gainDb = (found.file ? 0 : (def.gainDb ?? 0)) + vary.gainDb + finite(o?.volumeDb, 0) + spread.gainDb + verdict.burstDb;

    const src = ctx.createBufferSource();
    src.buffer = clip.buffer;
    src.playbackRate.value = rate;
    const gain = ctx.createGain();
    gain.gain.value = dbToGain(gainDb) * (panned ? panned.gain : 1);
    src.connect(gain);
    let last: AudioNode = gain;
    if (panned) {
      const p = ctx.createStereoPanner();
      p.pan.value = panned.pan;
      gain.connect(p);
      last = p;
    }
    // the battle's effects pass the battle trim (N12); the capsule show, the reward moments and the UI keep their own levels
    last.connect(def.bus === 'sfx' && !UNTRIMMED_GROUPS.includes(def.group) ? mixer.battleInput() : mixer.input(def.bus));
    const handle: VoiceHandle = { src, gain };
    src.onended = () => {
      this.voices.ended(handle);
      last.disconnect();
      gain.disconnect();
    };
    startClip(src, now + delay, clip);
    this.voices.started({ id, priority, start: now + delay, end: now + delay + clip.duration / rate, handle }, verdict.stack, burst, now);
    this.stats.started++;
    if (verdict.stack > 0) this.stats.stacked++;
    this.stats.voices = this.voices.count(now);
  }

  // ------------------------------------------------------------------------------------------------
  // The battle ambience (A7)

  /**
   * Sets the battle ambience's level (0..1, from the number of engaged units; the battle view calls this
   * about every 250 ms, and with 0 when the battle ends or pauses). Duck-typed: not part of the contract.
   * The loop starts on the first level above 0 once the battle sheet is decoded, glides to each new level
   * and stops a few seconds after the level went to 0. Before unlock it only remembers the level.
   */
  setBattleAmbience(level: number): void {
    const v = Math.min(1, Math.max(0, finite(level, 0)));
    this.ambienceLevel = v;
    const ctx = this.ctx;
    const mixer = this.mixer;
    if (!ctx || !mixer || !isRunning(ctx)) return;
    const now = ctx.currentTime;
    if (v <= 0) {
      const a = this.ambience;
      if (a && a.silentSince === null) {
        a.silentSince = now;
        holdAndGlide(a.gain.gain, 0, now);
      }
      this.nextAmbientEventAt = 0;
      return;
    }
    const want = this.ambienceLoop();
    if (this.ambience && want && want.id !== this.ambience.id && want.ready) {
      // the battle moved into another era and its bed has decoded: cross-fade to it (the old one fades, then stops)
      const old = this.ambience;
      old.silentSince = now;
      holdAndGlide(old.gain.gain, 0, now);
      this.ambienceFading.push(old);
      this.ambience = null;
    }
    if (!this.ambience) {
      if (!want) return;
      const src = ctx.createBufferSource();
      src.buffer = want.buffer;
      src.loop = true;
      src.loopStart = want.start;
      src.loopEnd = want.end;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(gain);
      gain.connect(mixer.battleInput());
      // A random place in the loop (audio release pass A4): the level drops to 0 every lull and the bed starts again,
      // so starting at the window's top would play its first seconds over and over, and its loudest moment on cue.
      src.start(now, want.start + this.random() * Math.max(0, want.end - want.start));
      this.ambience = { id: want.id, src, gain, silentSince: null };
    }
    const a = this.ambience;
    a.silentSince = null;
    holdAndGlide(a.gain.gain, dbToGain(AMBIENCE_TRIM_DB) * v ** AMBIENCE_CURVE, now);
    this.ambientEvent(now, v);
  }

  /**
   * The far one-shots (P7): while the ambience plays, one of the era's events every `AMBIENT_EVENT_MIN_S` to
   * `AMBIENT_EVENT_MAX_S`, in random order, panned at random, as loud as the ambience is. With files, only once the
   * era's sheet has decoded (a ZzFX stand-in for a distant war horn would be worse than silence).
   */
  private ambientEvent(now: number, level: number): void {
    const era = eraOfCue(this.cue);
    if (!era) return;
    const gap = (): number => AMBIENT_EVENT_MIN_S + this.random() * (AMBIENT_EVENT_MAX_S - AMBIENT_EVENT_MIN_S);
    if (this.nextAmbientEventAt === 0) {
      this.nextAmbientEventAt = now + gap();
      return;
    }
    if (now < this.nextAmbientEventAt) return;
    this.nextAmbientEventAt = now + gap();
    const id = nextAmbientEvent(era, this.lastAmbientEvent, this.random);
    const files = this.files;
    if (files && !files.failed && files.has(id) && !files.clips(id)) {
      files.request(id);
      return;
    }
    this.lastAmbientEvent = id;
    this.play(id, { volumeDb: 20 * Math.log10(Math.max(level, 0.05)), pan: (this.random() * 2 - 1) * AMBIENT_EVENT_PAN });
  }

  /** The level last asked for (dev pages and tests). */
  get battleAmbience(): number {
    return this.ambienceLevel;
  }

  /** The bed the ambience loops now: `ambience_battle` or the battle's era bed (dev pages and tests). */
  get ambienceBed(): SoundId | null {
    return this.ambience?.id ?? null;
  }

  /** The far one-shot played last (dev pages and tests). */
  get lastAmbientOneShot(): SoundId | null {
    return this.lastAmbientEvent;
  }

  /** True while the ambience loop is playing (or fading out). */
  get ambiencePlaying(): boolean {
    return this.ambience !== null;
  }

  /**
   * The loop to play: the battle's era bed (P7) once its sheet is decoded (asking for it otherwise), else the battle
   * sheet's `ambience_battle` window, or, without files, the ZzFX fallback's first variant whole. `ready` says the
   * bed is the one wanted (its file decoded, or no files at all), so an era change may cross-fade to it.
   */
  private ambienceLoop(): { id: SoundId; buffer: AudioBuffer; start: number; end: number; ready: boolean } | null {
    const era = eraOfCue(this.cue);
    const bed = era ? ERA_BED[era] : null;
    if (bed) {
      const l = this.loopOf(bed);
      if (l) return { ...l, ready: true };
    }
    const l = this.loopOf(AMBIENCE_ID);
    // An era sheet that failed to load (A1) leaves `ambience_battle` as the bed wanted until the next cue tries again,
    // so the last era's bed does not play on in the wrong era.
    const failed = era !== null && this.files !== null && this.files.sheetState(era) === 'failed';
    return l ? { ...l, ready: bed === null || failed } : null;
  }

  /** A bed's seamless window: from its decoded sheet (requested if not yet), or its ZzFX fallback without files. */
  private loopOf(id: SoundId): { id: SoundId; buffer: AudioBuffer; start: number; end: number } | null {
    const files = this.files;
    if (files && !files.failed && files.has(id)) {
      const clip = files.clips(id)?.[0];
      if (!clip) {
        files.request(id);
        return null;
      }
      const win = files.files.entries[id]?.loop;
      const start = clip.offset + (win ? win[0] : 0);
      const end = Math.min(clip.offset + clip.duration, win ? start + win[1] : clip.offset + clip.duration);
      return end - start > 0.5 ? { id, buffer: clip.buffer, start, end } : null;
    }
    if (files && !files.failed) return null;
    const buffer = this.buffersFor(id)?.[0];
    return buffer ? { id, buffer, start: 0, end: buffer.duration } : null;
  }

  /** Stops the ambience loop (and any bed an era change faded out) once silent for `AMBIENCE_STOP_S` (from `tick`). */
  private stopSilentAmbience(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const done = (a: AmbienceVoice): boolean => a.silentSince !== null && ctx.currentTime - a.silentSince >= AMBIENCE_STOP_S;
    const faded = this.ambienceFading.filter(done);
    for (const a of faded) stopVoice(a);
    this.ambienceFading = this.ambienceFading.filter((a) => !done(a));
    const a = this.ambience;
    const stopped = a !== null && done(a);
    if (stopped) {
      this.ambience = null;
      stopVoice(a);
    }
    // an era's bed has faded out: its sheet goes now, not at the next idle check (POLISH-PERF D12)
    if (faded.length > 0 || stopped) this.releaseFinishedEras();
  }

  /**
   * Dev and soundboard: plays one exact variant with no variation and no voice limits. Returns false
   * while audio is locked or the sound is not available.
   */
  preview(id: SoundId, variant: number, o?: { source?: 'file' | 'zzfx' }): boolean {
    const def = Object.hasOwn(this.soundDefs, id) ? this.soundDefs[id] : undefined;
    const ctx = this.ctx;
    const mixer = this.mixer;
    if (!def || !ctx || !mixer || !isRunning(ctx)) return false;
    const found = this.clipsFor(id, o?.source);
    const clip = found?.clips[Math.max(0, Math.min(found.clips.length - 1, variant))];
    if (!found || !clip) return false;
    const src = ctx.createBufferSource();
    src.buffer = clip.buffer;
    const gain = ctx.createGain();
    gain.gain.value = dbToGain(found.file ? 0 : (def.gainDb ?? 0));
    src.connect(gain);
    gain.connect(mixer.input(def.bus));
    src.onended = () => gain.disconnect();
    startClip(src, ctx.currentTime, clip);
    return true;
  }

  /** How many variants a sound has in the file sheets (or its ZzFX definition). */
  variantCount(id: SoundId): number {
    const e = this.files?.files.entries[id];
    if (e) return e.variants.length;
    const d = this.soundDefs[id];
    return d && d.kind !== 'file' ? d.variants.length : 1;
  }

  /**
   * The clips to play for a sound: the file sheet's when it is decoded (asking for it otherwise),
   * else the ZzFX fallback. `source` forces one of the two (soundboard comparisons).
   */
  private clipsFor(id: SoundId, source?: 'file' | 'zzfx'): { clips: Clip[]; file: boolean } | undefined {
    const files = this.files;
    if (files && !files.failed && files.has(id) && source !== 'zzfx') {
      const clips = files.clips(id);
      if (clips) {
        // The fallback is not needed any more.
        this.buffers.delete(id);
        return { clips, file: true };
      }
      files.request(id);
    }
    if (source === 'file') return undefined;
    const buffers = this.buffersFor(id);
    return buffers ? { clips: buffers.map((buffer) => ({ buffer, offset: 0, duration: buffer.duration })), file: false } : undefined;
  }

  /** Fades a voice out over a few ms (no click) and stops it. */
  private stopVoice(h: VoiceHandle, now: number): void {
    try {
      h.gain.gain.setTargetAtTime(0, now, 0.005);
      h.src.stop(now + 0.03);
    } catch {
      // already stopped
    }
  }

  /** The AudioBuffers of a sound, creating them (and rendering if needed) on first use. */
  private buffersFor(id: SoundId): AudioBuffer[] | undefined {
    const ready = this.buffers.get(id);
    if (ready) return ready;
    const ctx = this.ctx;
    const def = this.soundDefs[id];
    if (!ctx || !def) return undefined;
    if (def.kind === 'file') {
      void this.loadFile(def.src).then(
        (b) => this.buffers.set(id, [b]),
        () => this.warnOnce(`Could not load sound file "${def.src}" for "${id}"`),
      );
      return undefined;
    }
    const rendered = this.bank.get(id);
    if (!rendered) return undefined;
    const list = rendered.variants.map((samples) => {
      const b = ctx.createBuffer(1, Math.max(1, samples.length), rendered.sampleRate);
      b.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
      return b;
    });
    this.buffers.set(id, list);
    // The AudioBuffers hold the samples now; keep only one copy.
    this.bank.forget(id);
    return list;
  }

  private loadFile(src: string): Promise<AudioBuffer> {
    const ctx = this.ctx;
    if (!ctx) return Promise.reject(new Error('audio is locked'));
    let p = this.fileLoads.get(src);
    if (!p) {
      const fetchFile = this.o.fetchFile ?? defaultFetch;
      // The Ogg Opus file, then its AAC copy (AAC first where Opus is not supported); the first one's bytes
      // may be in already (`prefetchFile`; decoding takes them over, so they are not kept twice).
      const order = sourceOrder(src);
      const ahead = this.fetchedFiles.get(src);
      this.fetchedFiles.delete(src);
      const attempt = (k: number): Promise<AudioBuffer> => {
        const s = order[k] as string;
        const bytes = k === 0 && ahead ? ahead.catch(() => fetchFile(s)) : fetchFile(s);
        const next = bytes.then((data) => ctx.decodeAudioData(data));
        return k + 1 < order.length ? next.catch(() => attempt(k + 1)) : next;
      };
      const load = attempt(0);
      p = load;
      this.fileLoads.set(src, p);
      load.then(
        (b) => this.settled.set(load, b),
        () => undefined,
      );
      // A failed load may succeed later (a flaky network): do not cache the failure.
      p.catch(() => {
        if (this.fileLoads.get(src) === p) this.fileLoads.delete(src);
      });
    }
    return p;
  }

  /**
   * Fetches a file an upcoming cue needs without decoding it (its compressed bytes, kept until it is decoded
   * or no cue needs it); nothing when it is decoded or fetched already. A failed fetch is forgotten.
   */
  private prefetchFile(src: string): Promise<unknown> {
    if (this.fileLoads.has(src) || this.fetchedFiles.has(src)) return Promise.resolve();
    const fetchFile = this.o.fetchFile ?? defaultFetch;
    const first = sourceOrder(src)[0] ?? src;
    const p = fetchFile(first);
    this.fetchedFiles.set(src, p);
    p.catch(() => {
      if (this.fetchedFiles.get(src) === p) this.fetchedFiles.delete(src);
    });
    return p;
  }

  // ------------------------------------------------------------------------------------------------
  // Buses and music

  setBusVolume(bus: Bus, v01: number): void {
    this.volumes[bus] = Number.isFinite(v01) ? Math.min(1, Math.max(0, v01)) : 1;
    this.mixer?.setVolume(bus, this.volumes[bus]);
  }

  getBusVolume(bus: Bus): number {
    return this.volumes[bus];
  }

  /**
   * Whether the announcer says `line` here (P7): the release switch is on (`ANNOUNCER_LIVE`, or `?dev=1&announcer=1`),
   * the player has the voices on (`setAnnouncer`), the line ships, it is in the game's language (the English-only guard
   * until a Danish set is rendered) and nobody holds it (`holdAnnouncer`: a narrator moment due for the same beat, the
   * tutorial). Every hook asks this before it calls `announce`. Duck-typed: not part of the contract.
   */
  announcerOn(line: string): boolean {
    return this.announcerLive && this.announcerWanted && !this.announcerHolds.has(line) && announcerSpeaks(this.announcerFiles, line, this.gameLocale());
  }

  /**
   * The player's voice switch (Settings › Voices, which covers the narrator too; `app/boot.ts` applies it). Off, no line
   * is said or fetched, and one being said or waiting for its stinger ends. On again, also in the middle of a battle,
   * the lines asked for meanwhile load at once, so the next one is said. Duck-typed: not part of the contract.
   */
  setAnnouncer(on: boolean): void {
    this.announcerWanted = on;
    if (on) {
      this.loadWarmLines();
      return;
    }
    this.pendingResultLine = null;
    this.cutAnnouncer(true);
  }

  /**
   * Ends the line being said, or one that waits for its start time. `fade` false ends it at once instead of over a few
   * ms: the page is hidden and its context suspended, and what is left of the line would play when the page comes back,
   * as with the narrator's (`Narrator.stop`).
   */
  private cutAnnouncer(fade: boolean): void {
    const v = this.announcerVoice;
    this.announcerVoice = null;
    if (!v || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (fade) {
      this.stopVoice(v, t);
      return;
    }
    try {
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(0, t);
      v.src.stop(t);
    } catch {
      // already stopped
    }
  }

  /**
   * The announcer stands down from `line` until the returned release is called (each holder releases once). The
   * narration holds "victory" over a first win and "legendary" over a first Legendary, whose moments the narrator
   * names (review r1 ruling 8), and a tutorial battle holds its lines (ruling 10). Duck-typed: not part of the contract.
   */
  holdAnnouncer(line: string): () => void {
    this.announcerHolds.set(line, (this.announcerHolds.get(line) ?? 0) + 1);
    let held = true;
    return () => {
      if (!held) return;
      held = false;
      const n = (this.announcerHolds.get(line) ?? 1) - 1;
      if (n > 0) this.announcerHolds.set(line, n);
      else this.announcerHolds.delete(line);
      if (this.pendingResultLine?.line === line) this.pendingResultLine = null;
    };
  }

  /**
   * Loads announcer lines (P7) so the first one plays on time: before unlock it remembers to, after it loads them now
   * (each about 1 s of mono voice, kept decoded). `lines` are the ones the caller may say (default all): a battle warms
   * its countdown and result, the capsule show "legendary". `locale` is the game's language: only lines in it load, and
   * without the service's `locale` option the guard (`announcerOn`) uses it until the next warm; a warm that names none
   * (the capsule show's) leaves the guard with no language, so it says nothing there unless the app passes `locale`
   * (`app/services.ts` does). With the release switch off it loads nothing; with the player's voices off it remembers the
   * lines until they are on (`setAnnouncer`). Duck-typed: not part of the contract.
   */
  warmAnnouncer(locale?: string, lines: readonly string[] = ANNOUNCER_LINES): void {
    // a warm that names no language (the capsule show's) forgets the last battle's: the guard fails closed
    this.announcerLocale = locale;
    if (!this.announcerLive) return;
    for (const line of lines) this.announcerWarm.add(line);
    this.loadWarmLines();
  }

  /** Loads the lines asked to warm, once the context exists and the voices are on (`warmAnnouncer`, unlock, `setAnnouncer`). */
  private loadWarmLines(): void {
    if (!this.ctx || !this.announcerWanted) return;
    for (const line of this.announcerWarm) if (this.announcerOn(line)) void this.loadAnnouncerLine(line).catch(() => undefined);
    this.announcerWarm.clear();
  }

  /**
   * Says one of the announcer's lines (the owner's voice B: `three`, `two`, `one`, `fight`, `victory`, `defeat`,
   * `legendary`) on the voice bus, at context time `when` (default now), the music ducked under it as under the
   * narrator; the master mute and the voice volume (Settings) apply through the buses. Returns false, and starts
   * loading the line, when it is not decoded yet; false too when audio is locked, the announcer is off, the line is held
   * or not in the game's language (`announcerOn`). The caller simply goes on. Duck-typed: not part of the contract.
   */
  announce(line: string, when?: number): boolean {
    const ctx = this.ctx;
    const mixer = this.mixer;
    if (!this.announcerOn(line) || !ctx || !mixer || !isRunning(ctx)) return false;
    const buffer = this.announcerBuffers.get(line);
    if (!buffer) {
      void this.loadAnnouncerLine(line).catch(() => undefined);
      return false;
    }
    const at = Math.max(ctx.currentTime, when ?? 0);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = 10 ** ((ANNOUNCER_LINE_GAIN_DB[line] ?? 0) / 20);
    src.buffer = buffer;
    src.connect(gain);
    gain.connect(mixer.input('voice'));
    src.start(at);
    this.announcerVoice = { src, gain };
    mixer.duckMusic(ANNOUNCER_DUCK_DB, Math.round((at - ctx.currentTime + buffer.duration) * 1000) + 200);
    return true;
  }

  /**
   * A result line starts on its stinger's first note (review r1 note 5): the battle view sends it right after the
   * stinger's cue, whose file begins a little later (`MusicEngine` `onStart`). A stinger that began just before (a
   * sequenced one starts as it is set) takes the line at once; otherwise the line waits for it, at most
   * `RESULT_LINE_WAIT_MS` (`tick`).
   */
  private announceOnStinger(line: string): void {
    const ctx = this.ctx;
    const last = this.lastStingerStart;
    if (!ctx || !this.engine) {
      this.announce(line);
      return;
    }
    if (last && ctx.currentTime - last.known < 0.05) {
      this.lastStingerStart = null;
      this.announce(line, last.at);
      return;
    }
    this.pendingResultLine = { line, since: this.now() };
  }

  /** The music engine's `onStart`: a stinger's first note says the result line waiting for it. */
  private onMusicStart(role: MusicRole, at: number): void {
    if (role !== 'stinger' || !this.ctx) return;
    const pending = this.pendingResultLine;
    if (pending) {
      this.pendingResultLine = null;
      this.announce(pending.line, at);
    } else this.lastStingerStart = { at, known: this.ctx.currentTime };
  }

  /** The game's language for the announcer's guard: the app's, else the last a caller warmed for; none says nothing. */
  private gameLocale(): string | undefined {
    return this.o.locale?.() ?? this.announcerLocale;
  }

  /** One announcer line's buffer: the Ogg Opus file, or its AAC copy (first where Opus cannot play, else the retry). */
  private loadAnnouncerLine(line: string): Promise<AudioBuffer> {
    const ctx = this.ctx;
    const f = Object.hasOwn(this.announcerFiles, line) ? this.announcerFiles[line] : undefined;
    if (!ctx || !f) return Promise.reject(new Error('no announcer line'));
    let p = this.announcerLoads.get(line);
    if (!p) {
      const fetchFile = this.o.fetchFile ?? defaultFetch;
      const [first, second] = canPlayOpus() ? [f.src, f.alt] : [f.alt, f.src];
      const load = fetchFile(first)
        .then((d) => ctx.decodeAudioData(d))
        .catch(() => fetchFile(second).then((d) => ctx.decodeAudioData(d)));
      p = load;
      this.announcerLoads.set(line, load);
      load.then(
        (b) => this.announcerBuffers.set(line, b),
        () => {
          // a failed load may succeed later: do not cache the failure
          if (this.announcerLoads.get(line) === load) this.announcerLoads.delete(line);
        },
      );
    }
    return p;
  }

  /**
   * The narrator's way out (queue item 39, `narrator.ts`, loaded lazily): the context and the voice bus once
   * the first gesture has created them, else null. The narrator starts a line only while the context runs.
   */
  voiceOut(): { ctx: AudioContext; input: AudioNode } | null {
    return this.ctx && this.mixer ? { ctx: this.ctx, input: this.mixer.input('voice') } : null;
  }

  readonly music: AudioService['music'] = {
    setCue: (cue, o) => {
      const fadeMs = Math.max(0, finite(o?.fadeMs, DEFAULT_FADE_MS));
      const def = Object.hasOwn(this.musicDefs, cue) ? this.musicDefs[cue] : undefined;
      if (!def) {
        this.warnOnce(`Unknown music cue "${cue}"`);
        return;
      }
      // the capsule show opens on its cue: its Legendary walkout may announce (a no-op with the announcer off)
      if (cue === 'music.capsule') this.warmAnnouncer(undefined, ['legendary']);
      if (this.engine) {
        this.engine.setCue(cue, fadeMs);
        this.startScheduler();
        // a sheet that failed on its own (A1) is tried again: the cue's now, any other on its next sound
        this.files?.retryFailed();
        this.loadSheets(SHEETS_FOR_CUE[cue] ?? []);
      } else {
        // The same carry-over rule the engine applies (see music.ts `continuesBattle`).
        const prevRole = this.pendingCue ? (this.musicDefs[this.pendingCue.cue]?.role ?? null) : null;
        if (!continuesBattle(prevRole, def.role)) {
          this.pendingTranspose = 0;
          for (const l of MUSIC_LAYERS) this.pendingLayers[l] = 0;
        }
        this.pendingCue = { cue, fadeMs };
      }
    },
    setLayer: (l, v01) => {
      const v = Math.min(1, Math.max(0, finite(v01, 0)));
      this.pendingLayers[l] = v;
      this.engine?.setLayer(l, v);
    },
    transpose: (semitones) => {
      this.pendingTranspose = Math.round(finite(semitones, 0));
      this.engine?.transpose(this.pendingTranspose);
    },
    duck: (db, ms) => {
      if (!Number.isFinite(db) || !Number.isFinite(ms)) return;
      this.mixer?.duckMusic(db, ms);
      // the evolve's Ascension ducks the music for its whole length: the next age's loop decodes now, so it
      // takes over on the fanfare with its file (an earlier decode would hold two loops for the whole age)
      if (ms >= PREPARE_DUCK_MS) this.engine?.prepareNext();
    },
    stop: (fadeMs) => {
      this.pendingCue = null;
      this.engine?.stop(Math.max(0, finite(fadeMs, DEFAULT_FADE_MS)));
    },
  };

  /** The cue playing now (or waiting for unlock). */
  get cue(): MusicCueId | null {
    return this.engine ? this.engine.cue : (this.pendingCue?.cue ?? null);
  }

  private startScheduler(): void {
    if (this.o.scheduler === 'manual' || this.timer !== null) return;
    this.timer = setInterval(() => this.tick(), SCHEDULER_MS);
  }

  private warnOnce(msg: string): void {
    if (this.warned.has(msg)) return;
    this.warned.add(msg);
    (this.o.warn ?? ((m: string) => console.warn(`[audio] ${m}`)))(msg);
  }

  /** Stops everything and closes the context. */
  dispose(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    for (const a of [this.ambience, ...this.ambienceFading]) if (a) stopVoice(a);
    this.ambience = null;
    this.ambienceFading = [];
    this.stopKeepAlive?.();
    this.engine?.dispose();
    this.mixer?.dispose();
    this.voices.clear();
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.mixer = null;
    this.engine = null;
  }
}

/** Fetches a file relative to the site base; HTTP errors reject. */
function defaultFetch(src: string): Promise<ArrayBuffer> {
  return fetch(assetUrl(src)).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.arrayBuffer();
  });
}

/** Stops and disconnects an ambience bed. */
function stopVoice(a: AmbienceVoice): void {
  try {
    a.src.stop();
  } catch {
    // already stopped
  }
  a.src.disconnect();
  a.gain.disconnect();
}

/** Glides a gain toward `target` from `now` with the ambience's time constant (no zipper, no click). */
function holdAndGlide(p: AudioParam, target: number, now: number): void {
  holdParam(p, now);
  p.setTargetAtTime(target, now, AMBIENCE_TAU_S);
}

/** Starts a source on a clip: the whole buffer, or a slice of a sprite sheet. */
function startClip(src: AudioBufferSourceNode, when: number, clip: Clip): void {
  if (clip.offset === 0 && clip.duration >= (src.buffer?.duration ?? 0)) src.start(when);
  else src.start(when, clip.offset, clip.duration);
}

function defaultIdle(task: () => void): void {
  const g = globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (typeof g.requestIdleCallback === 'function') g.requestIdleCallback(task, { timeout: 500 });
  else setTimeout(task, 0);
}

export interface CreateAudioOptions extends WebAudioServiceOptions {
  /** Render the boot groups now (default true). */
  prerender?: boolean;
  /** Render the rest in idle time (default true). */
  lazy?: boolean;
  idle?: (task: () => void) => void;
  /**
   * Which recorded files play where `sfxFiles` and `music` are not given (default: the page's dev switch,
   * `?dev=1&sound=eleven` for the ElevenLabs test batch; `soundSet.ts`).
   */
  soundSet?: SoundSet;
}

/**
 * Builds the service the app uses: renders the boot sounds (B7, < 300 ms) and queues the rest for idle
 * time. The context itself starts on `unlock()` at the first gesture.
 */
export function createWebAudioService(o: CreateAudioOptions = {}): { service: WebAudioService; boot: RenderStats | null } {
  const set = o.soundSet ?? currentSoundSet();
  const service = new WebAudioService({
    ...o,
    // the dev switch's whole test batch, or the owner's picks from it (`LIVE_PICKS`) for every player
    ...(o.sfxFiles === undefined && (set !== 'shipped' || hasLivePicks()) ? { sfxFiles: sfxFilesFor(set) } : {}),
    ...(o.music === undefined && (set !== 'shipped' || hasLivePicks()) ? { music: musicFor(set) } : {}),
  });
  // With the recorded sheets the boot render is wasted work (perf audit 2026-10-01: 0.6 s of main
  // thread on a mid-range phone, the longest boot task). A sound played before its sheet decodes
  // renders its ZzFX fallback on first use; if the files fail, `renderLazily` renders the rest.
  const boot = o.prerender === false || (o.prerender === undefined && service.usesFiles) ? null : service.prerender();
  if (o.lazy !== false) service.renderLazily(o.idle);
  return { service, boot };
}
