/**
 * Pre-rendered audio files (DESIGN B7 "any id can later point to a file"): the sound-effect sprite
 * sheets and the music files made by `tools/audio` (see `assets.gen.ts`).
 *
 * - Sound effects come in one Ogg Opus sprite sheet per sound group. `SfxFileBank` fetches and
 *   decodes a sheet once, and hands out clips (buffer, offset, duration) that play straight from the
 *   decoded sheet with `AudioBufferSourceNode.start(when, offset, duration)`, so nothing is copied.
 * - Every file also exists as AAC (`.m4a`, the manifest's `alt`). Browsers that cannot play Ogg Opus
 *   (older Safari and iOS) load the AAC copy first; everywhere else the AAC copy is the retry when the
 *   Ogg file fails to decode. Only when both fail does the service fall back to ZzFX.
 * - Each sheet starts with a sync burst at a known time (`sync`). After decoding, the bank finds the
 *   burst and shifts every clip by the difference, so a decoder that keeps the AAC encoder priming
 *   (about 21-46 ms) cannot cut off the attacks.
 * - Until a sheet is decoded, and on browsers that cannot decode it, the service plays the ZzFX
 *   definitions from `sounds.ts` instead (the fallback), so the game is never silent.
 * - A sheet that fails to load switches every sound to that fallback (`failed`) only when it is a sheet the
 *   game cannot do without (the boot sheets) or the format does not decode here. An optional sheet that fails
 *   once the format is known to work (an era's ambience or an age's sheet in mid-battle, a dropped connection)
 *   fails on its own: its sounds play their fallback, and it loads again on the next cue (`retryFailed`;
 *   audio release pass A1).
 * - A sheet with a looped bed (an era's ambience; an entry with a `loop` window) is compacted once decoded
 *   (POLISH-PERF D12): its one-shots are copied out at the decoded rate and each bed at half that rate, and the
 *   decoded sheet is let go of. Only a dark bed is halved (its energy above 4 kHz under -30 dB of the whole: the
 *   Ancient and Machine beds, -32 to -36 dB; the Gunpowder and Future beds, -17 to -29 dB, stay whole), and only at
 *   44.1 kHz or more: played at half the rate it loses about 1 dB at 4-8 kHz, 3-4 dB at 8-10 kHz, 5-8 dB at
 *   10-12 kHz and what lies above 12 kHz, all far under such a bed. That takes an era sheet
 *   from 8.9 MB to 6.0 MB at 48 kHz (`compactSheet`); a bright bed keeps its whole sheet.
 */
import type { SoundId } from '@/contracts';
import { BRIGHT_LIMIT_DB, halveRate, highShareDb } from './halfRate';
import { MUSIC_FILES, SFX_FILES, SFX_SHEETS, type MusicFile, type SfxFileEntry, type SfxSheetFile } from './assets.gen';
import { ELEVEN_MUSIC_FILES, ELEVEN_SFX_SHEETS } from './eleven.gen';
import { RECORDED_SFX_FILES, RECORDED_SFX_SHEETS } from './recorded.gen';

export { MUSIC_FILES, type MusicFile };

export interface SfxFiles {
  /** Sheet per sound group. */
  sheets: Readonly<Record<string, SfxSheetFile>>;
  /** Sheet and [offset, duration] per variant, per sound id. */
  entries: Readonly<Record<SoundId, SfxFileEntry>>;
}

/**
 * The shipped effect files: the sheets `tools/audio/build.py` rendered (`assets.gen.ts`) and the groups made from
 * recorded takes (`recorded.gen.ts`, `tools/audio/eleven/install_rec.py`: signatures drop 1's cues).
 */
export const sfxFiles: SfxFiles = {
  sheets: { ...SFX_SHEETS, ...RECORDED_SFX_SHEETS },
  entries: { ...SFX_FILES, ...RECORDED_SFX_FILES },
};

/**
 * AAC copies by Ogg source path (from the manifests' `alt`), the ElevenLabs test batch's files included (they play
 * behind the dev switch, `soundSet.ts`).
 */
const ALT_SOURCES: ReadonlyMap<string, string> = new Map(
  [...Object.values(SFX_SHEETS), ...Object.values(RECORDED_SFX_SHEETS), ...Object.values(MUSIC_FILES), ...Object.values(ELEVEN_SFX_SHEETS), ...Object.values(ELEVEN_MUSIC_FILES)].flatMap((f) =>
    f.alt ? [[f.src, f.alt] as const] : [],
  ),
);

/** The AAC copy of a file, if the manifest has one. */
export function altSource(src: string): string | undefined {
  return ALT_SOURCES.get(src);
}

let opusSupport: boolean | undefined;

/** Whether this browser says it can play Ogg Opus (true where it cannot be asked, e.g. in tests). */
export function canPlayOpus(): boolean {
  if (opusSupport !== undefined) return opusSupport;
  try {
    const doc = (globalThis as { document?: { createElement?: (t: string) => { canPlayType?: (t: string) => string } } }).document;
    const el = doc?.createElement?.('audio');
    opusSupport = typeof el?.canPlayType === 'function' ? el.canPlayType('audio/ogg; codecs="opus"') !== '' : true;
  } catch {
    opusSupport = true;
  }
  return opusSupport;
}

/** The sources to try for a file, in order: the Ogg file and its AAC copy, AAC first without Opus. */
export function sourceOrder(src: string, opus: boolean = canPlayOpus()): string[] {
  const alt = altSource(src);
  if (!alt) return [src];
  return opus ? [src, alt] : [alt, src];
}

/**
 * Where the sync burst sits in a decoded sheet (seconds): the first sample above 10% of the peak of
 * the first 0.1 s, the same detection `tools/audio/build.py` stores as `sync`. Null when the buffer
 * cannot be read or is silent there.
 */
export function detectSync(buffer: AudioBuffer): number | null {
  if (typeof buffer.getChannelData !== 'function' || buffer.numberOfChannels < 1) return null;
  const data = buffer.getChannelData(0);
  const n = Math.min(data.length, Math.round(0.1 * buffer.sampleRate));
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(data[i] ?? 0));
  if (peak <= 1e-4) return null;
  for (let i = 0; i < n; i++) if (Math.abs(data[i] ?? 0) > 0.1 * peak) return i / buffer.sampleRate;
  return null;
}

/** Largest start delay the sync correction accepts (seconds); anything else is ignored as noise. */
export const MAX_SYNC_SHIFT_S = 0.08;

/** A playable slice of a decoded buffer. */
export interface Clip {
  buffer: AudioBuffer;
  /** Start inside the buffer, seconds. */
  offset: number;
  /** Length, seconds. */
  duration: number;
}

/** The site base (Vite `base`, `/ageborn/` on Pages), so relative asset paths work on any host. */
export function assetBase(): string {
  const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
  return env?.BASE_URL ?? '/';
}

/** Resolves a manifest path (`audio/...`) against the site base; absolute URLs pass through. */
export function assetUrl(path: string): string {
  if (/^([a-z]+:|\/)/i.test(path)) return path;
  const base = assetBase();
  return `${base.endsWith('/') ? base : `${base}/`}${path}`;
}

export type SheetState = 'idle' | 'loading' | 'ready' | 'failed';

/** Makes an empty AudioBuffer (the context's `createBuffer`). */
export type MakeBuffer = (channels: number, length: number, sampleRate: number) => AudioBuffer;

/** How a bank compacts the sheets with a looped bed (`compactSheet`). */
export interface SheetCompaction {
  makeBuffer: MakeBuffer;
  /** Awaited when a bed's filtering has used its time budget (default: a macrotask, so frames can run in between). */
  pause?: () => Promise<void>;
  /** The filtering's main-thread time between two pauses (ms; `halveRate`'s default when left out). */
  budgetMs?: number;
  /** A sheet was compacted: the loader may let go of the decoded sheet it holds (its manifest source). */
  done?: (src: string) => void;
}

/** A compacted sheet: its one-shots at the decoded rate (from 0 s) and each looped bed at half that rate. */
export interface CompactSheet {
  head: AudioBuffer;
  beds: Map<SoundId, AudioBuffer>;
}

/** Below this many decoded bytes a bed is not worth compacting (a test's tiny buffer, a short loop). */
const MIN_COMPACT_BYTES = 256 * 1024;
/**
 * The lowest decoded rate a sheet is compacted at: half of it (22.05 kHz) still carries every band a bed holds above
 * its noise. A 16 or 32 kHz context (a phone's headset in call mode) would cut the half-rate bed at 8 kHz or lower.
 */
const MIN_COMPACT_RATE = 44_100;

function macrotask(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * The compacted copy of a decoded sheet whose entries include looped beds (an era sheet: three one-shots, two variants
 * each, then the bed): the one-shots' span copied at the decoded rate, from 0 s so their offsets stay the manifest's,
 * and each bed's variant at half the rate (`halveRate`), so its loop window (seconds) is unchanged. Null when there is
 * nothing to gain (no bed, a bed too short, a buffer that cannot be read), when a bed is bright (more energy above
 * 4 kHz than `BRIGHT_LIMIT_DB`: halving would dull it), when the context runs under 44.1 kHz, or when `cancelled()`
 * says so midway.
 */
export async function compactSheet(
  sheet: string,
  entries: Readonly<Record<SoundId, SfxFileEntry>>,
  buffer: AudioBuffer,
  shift: number,
  c: SheetCompaction,
  cancelled: () => boolean = () => false,
): Promise<CompactSheet | null> {
  if (typeof buffer.getChannelData !== 'function' || buffer.numberOfChannels < 1) return null;
  const rate = buffer.sampleRate;
  if (rate < MIN_COMPACT_RATE) return null;
  const mine = Object.entries(entries).filter(([, e]) => e.sheet === sheet);
  const beds = mine.filter(([, e]) => e.loop !== undefined && e.variants.length === 1);
  if (beds.length === 0) return null;
  const toSample = (s: number): number => Math.min(buffer.length, Math.max(0, Math.round((s + shift) * rate)));
  // the one-shots' span (every entry that is not a bed), with 10 ms to spare
  let headEnd = 0;
  for (const [, e] of mine) if (!beds.some(([, b]) => b === e)) for (const [o, d] of e.variants) headEnd = Math.max(headEnd, toSample(o + d + 0.01));
  const spans = beds.map(([id, e]) => {
    const [o, d] = e.variants[0] as readonly [number, number];
    return { id, from: toSample(o), to: toSample(o + d) };
  });
  // the beds must come after every one-shot (as in an era sheet; the battle sheet's bed sits between its sounds)
  if (spans.some((s) => s.from < headEnd)) return null;
  // what the copies save against keeping the decoded sheet
  const kept = headEnd + spans.reduce((a, s) => a + Math.ceil((s.to - s.from) / 2), 0);
  if ((buffer.length - kept) * buffer.numberOfChannels * 4 < MIN_COMPACT_BYTES) return null;
  const pause = c.pause ?? macrotask;
  // only dark beds are halved: a bed with energy above 4 kHz keeps the whole sheet (`BRIGHT_LIMIT_DB`)
  for (const s of spans) {
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const db = cancelled() ? null : await highShareDb(buffer.getChannelData(ch).subarray(s.from, s.to), rate, pause, cancelled, c.budgetMs);
      if (db === null || db > BRIGHT_LIMIT_DB) return null;
    }
  }
  const head = c.makeBuffer(buffer.numberOfChannels, Math.max(1, headEnd), rate);
  const out = new Map<SoundId, AudioBuffer>();
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) head.copyToChannel(buffer.getChannelData(ch).subarray(0, headEnd), ch);
  for (const s of spans) {
    const bed = c.makeBuffer(buffer.numberOfChannels, Math.max(1, Math.ceil((s.to - s.from) / 2)), rate / 2);
    // straight into the bed's own samples (`getChannelData` is the buffer's storage), so no third copy is made
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      if (cancelled() || !(await halveRate(buffer.getChannelData(ch).subarray(s.from, s.to), bed.getChannelData(ch), pause, cancelled, c.budgetMs))) return null;
    }
    out.set(s.id, bed);
  }
  return { head, beds: out };
}

export class SfxFileBank {
  /** Per decoded sheet: the decoded buffer, or a compacted sheet's one-shots (`compactSheet`). */
  private readonly decoded = new Map<string, AudioBuffer>();
  /** Per compacted sheet: its looped beds at half the decoded rate. */
  private readonly beds = new Map<string, ReadonlyMap<SoundId, AudioBuffer>>();
  private readonly loads = new Map<string, Promise<boolean>>();
  private readonly state = new Map<string, SheetState>();
  private readonly clipCache = new Map<SoundId, Clip[]>();
  /** Per sheet: seconds to add to every manifest offset (a decoder's start delay, see `detectSync`). */
  private readonly shift = new Map<string, number>();
  /** Per decoded sheet: when a sound last played from it, or it loaded (`releaseIdle`). */
  private readonly lastUsed = new Map<string, number>();
  /**
   * Set when a sheet the game cannot do without could not be fetched or decoded (the format is not supported, or
   * offline at boot): every sound plays the synthesized fallback from then on. An optional sheet's failure is its own.
   */
  failed = false;
  /** A sheet has decoded in this session: the format works here, so a later failure is the file's or the network's. */
  private decodedOnce = false;

  constructor(
    readonly files: SfxFiles,
    private readonly load: (src: string) => Promise<AudioBuffer>,
    /** A sheet failed: `global` when every sound now plays the fallback, false when only that sheet's do. */
    private readonly onError: (msg: string, global: boolean) => void = () => undefined,
    private readonly now: () => number = () => (typeof performance !== 'undefined' ? performance.now() : 0),
    /** Sheets whose failure stays their own (the service: every sheet but the boot sheets). None by default. */
    private readonly optional: (sheet: string) => boolean = () => false,
    /** Compacts the sheets with a looped bed once decoded (`compactSheet`); none without it. */
    private readonly compaction?: SheetCompaction,
  ) {}

  /** The sheet (sound group) a sound id lives in, if it has a file. */
  sheetOf(id: SoundId): string | undefined {
    return Object.hasOwn(this.files.entries, id) ? this.files.entries[id]?.sheet : undefined;
  }

  sheetState(sheet: string): SheetState {
    return this.state.get(sheet) ?? 'idle';
  }

  has(id: SoundId): boolean {
    return this.sheetOf(id) !== undefined;
  }

  /** Fetches and decodes a sheet (once). Resolves true when it is ready. */
  loadSheet(sheet: string): Promise<boolean> {
    const known = this.loads.get(sheet);
    if (known) return known;
    const file = Object.hasOwn(this.files.sheets, sheet) ? this.files.sheets[sheet] : undefined;
    if (!file) return Promise.resolve(false);
    this.state.set(sheet, 'loading');
    const p: Promise<boolean> = this.load(file.src).then(
      (buffer): boolean | Promise<boolean> => {
        // let go of while it loaded (`releaseIdle` only takes decoded sheets, so this is a fresh load's)
        if (this.loads.get(sheet) !== p) return false;
        const shift = syncShift(file, buffer);
        const ready = (head: AudioBuffer, beds: ReadonlyMap<SoundId, AudioBuffer> | null): boolean => {
          if (this.loads.get(sheet) !== p) return false;
          this.decoded.set(sheet, head);
          if (beds) this.beds.set(sheet, beds);
          this.shift.set(sheet, shift);
          this.state.set(sheet, 'ready');
          this.lastUsed.set(sheet, this.now());
          this.decodedOnce = true;
          return true;
        };
        const c = this.compaction;
        if (!c) return ready(buffer, null);
        // the sheet stays `loading` while its beds are filtered (a few frames), then only the copies are held
        return compactSheet(sheet, this.files.entries, buffer, shift, c, () => this.loads.get(sheet) !== p).then(
          (compact): boolean => {
            if (!compact) return ready(buffer, null);
            const ok = ready(compact.head, compact.beds);
            if (ok) c.done?.(file.src);
            return ok;
          },
          () => ready(buffer, null),
        );
      },
      (err: unknown): boolean => {
        const why = err instanceof Error ? err.message : String(err);
        // An optional sheet fails on its own unless the format itself may be the cause (nothing decoded yet and the
        // decoder refused it): its sounds play the fallback, and the next cue loads it again (`retryFailed`).
        if (this.optional(sheet) && (this.decodedOnce || !isDecodeError(err))) {
          if (this.loads.get(sheet) === p) this.loads.delete(sheet);
          this.state.set(sheet, 'failed');
          this.onError(`Could not load sound sheet "${file.src}" (${why}); its sounds use the synthesized fallback until it loads`, false);
          return false;
        }
        this.failed = true;
        this.state.set(sheet, 'failed');
        this.onError(`Could not load sound sheet "${file.src}" (${why}); using the synthesized fallback`, true);
        return false;
      },
    );
    this.loads.set(sheet, p);
    return p;
  }

  /**
   * Lets go of the decoded sheets outside `keep` that no sound has played from for `idleMs` (memory round
   * 2026-10-18: a Long War kept every age's sheet decoded, about 125 MB at 48 kHz). A released sheet is
   * `idle` again: its sounds play the synthesized fallback while it loads again on their first use, and a
   * voice already playing from it plays on. Returns the sheets let go of.
   */
  releaseIdle(keep: ReadonlySet<string>, idleMs: number, now: number = this.now()): string[] {
    const gone: string[] = [];
    for (const [sheet, at] of [...this.lastUsed]) {
      if (keep.has(sheet) || now - at < idleMs || !this.decoded.has(sheet)) continue;
      this.decoded.delete(sheet);
      this.beds.delete(sheet);
      this.loads.delete(sheet);
      this.shift.delete(sheet);
      this.lastUsed.delete(sheet);
      this.state.set(sheet, 'idle');
      for (const [id, entry] of Object.entries(this.files.entries)) if (entry.sheet === sheet) this.clipCache.delete(id);
      gone.push(sheet);
    }
    return gone;
  }

  /**
   * Makes every optional sheet that failed on its own loadable again (`idle`): the service calls it on each music cue,
   * which then loads its sheets, and a sound of another such sheet loads it on its next use. A sheet failure that
   * switched everything to the fallback (`failed`) stays. Returns the sheets made idle.
   */
  retryFailed(): string[] {
    if (this.failed) return [];
    const again: string[] = [];
    for (const [sheet, st] of this.state) {
      if (st !== 'failed') continue;
      this.state.set(sheet, 'idle');
      again.push(sheet);
    }
    return again;
  }

  /** Loads the sheet of a sound id in the background (no-op when loaded, loading or failed). */
  request(id: SoundId): void {
    const sheet = this.sheetOf(id);
    if (sheet !== undefined && this.sheetState(sheet) === 'idle') void this.loadSheet(sheet);
  }

  /** The clips of a sound once its sheet is decoded; undefined before that. Marks the sheet used. */
  clips(id: SoundId): Clip[] | undefined {
    const entry = Object.hasOwn(this.files.entries, id) ? this.files.entries[id] : undefined;
    if (!entry) return undefined;
    const cached = this.clipCache.get(id);
    if (cached) {
      this.lastUsed.set(entry.sheet, this.now());
      return cached;
    }
    const buffer = this.decoded.get(entry.sheet);
    if (!buffer) return undefined;
    this.lastUsed.set(entry.sheet, this.now());
    const bed = this.beds.get(entry.sheet)?.get(id);
    if (bed) {
      // a compacted sheet's bed: its own buffer at half the rate, the sync shift already taken out
      const clips = [{ buffer: bed, offset: 0, duration: Math.max(0.001, Math.min(entry.variants[0]?.[1] ?? bed.duration, bed.duration)) }];
      this.clipCache.set(id, clips);
      return clips;
    }
    const shift = this.shift.get(entry.sheet) ?? 0;
    const clips = entry.variants.map(([offset, duration]) => {
      const start = Math.min(Math.max(0, offset + shift), buffer.duration);
      return { buffer, offset: start, duration: Math.max(0.001, Math.min(duration, buffer.duration - start)) };
    });
    this.clipCache.set(id, clips);
    return clips;
  }

  /** The start delay corrected on a decoded sheet (seconds; 0 when none was found). */
  sheetShift(sheet: string): number {
    return this.shift.get(sheet) ?? 0;
  }

  /** Every sheet name, in manifest order. */
  sheets(): string[] {
    return Object.keys(this.files.sheets);
  }

  /** The sheets decoded now, with their buffers (a compacted sheet's one-shots and beds; read only; the dev memory hook). */
  decodedSheets(): { sheet: string; buffer: AudioBuffer }[] {
    return [...this.decoded].flatMap(([sheet, buffer]) => [{ sheet, buffer }, ...[...(this.beds.get(sheet)?.values() ?? [])].map((b) => ({ sheet, buffer: b }))]);
  }
}

/** The decoder refused the bytes (`decodeAudioData` rejects with an EncodingError), as opposed to a fetch that failed. */
function isDecodeError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { name?: unknown }).name === 'EncodingError';
}

/** The bytes an AudioBuffer holds: 32-bit float samples per channel. */
export function decodedBytes(b: Pick<AudioBuffer, 'length' | 'numberOfChannels'>): number {
  return b.length * b.numberOfChannels * 4;
}

/** The offset correction for a decoded sheet: detected sync time minus the manifest's. */
function syncShift(file: SfxSheetFile, buffer: AudioBuffer): number {
  if (file.sync === undefined) return 0;
  const found = detectSync(buffer);
  if (found === null) return 0;
  const d = found - file.sync;
  return Math.abs(d) >= 0.002 && Math.abs(d) <= MAX_SYNC_SHIFT_S ? d : 0;
}
