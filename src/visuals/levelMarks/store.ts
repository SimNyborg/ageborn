/**
 * The level marks' data per age (P3 phase 1): the marks bundle (`art/marks/<age>.json`: per unit its spots and their
 * per-frame placement, written by the art pipeline's anchors pass) and the age's kit (`art/marks/<age>.kit.json` and
 * `.kit.hd.json`: a Pixi spritesheet over one small page of Blender-rendered pieces). The kit's source comes from the
 * visual manifest (`marks.<age>`, the swap point), the page density from the screen (the unit sheets' HD rule).
 *
 * Both load once per age, on first use, in the background: a unit drawn before its age's marks arrive shows none and
 * picks them up on a later frame (`version` counts arrivals). A missing or broken file is a warning, never an error.
 * Checked loosely on load: spots and frames that do not fit the schema are dropped one by one.
 */
import { Assets, type Texture } from 'pixi.js';
import type { AgeId } from '@/contracts/ids';
import { packFrames, type KitPiece, type MarkFrame, type MarkSpot, type MarksBundle, type MarksKit, type MarksUnitData, type PackedFrames } from './types';

/** The ages that ship a marks kit and bundle (phase 1: Stone; then an age at a time: Bronze). */
export const MARKS_AGES: readonly AgeId[] = ['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic'];

/** `art/marks/<age>.json`, relative to the app base. */
export function marksBundleSource(age: AgeId): string {
  return `art/marks/${age}.json`;
}

/** `art/marks/<age>.kit.json` (the 1x sheet; the HD sheet is `.kit.hd.json`), relative to the app base. */
export function marksKitSource(age: AgeId): string {
  return `art/marks/${age}.kit.json`;
}

/** Is this a marks kit source (`art/marks/...`)? Such manifest entries are never unit or world sheets. */
export function isMarksSource(source: string): boolean {
  return /^art\/marks\//.test(source);
}

/** The age of a unit sheet source (`art/units/<age>/<slug>...json`), or null. */
export function marksAgeOf(source: string): AgeId | null {
  const m = /art\/units\/([a-z]+)\//.exec(source);
  return m?.[1] ? (m[1] as AgeId) : null;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function spotOk(s: unknown): MarkSpot | null {
  if (typeof s !== 'object' || s === null) return null;
  const o = s as Record<string, unknown>;
  const tier = o['tier'];
  if (typeof o['id'] !== 'string' || typeof o['piece'] !== 'string' || !isNum(o['size']) || o['size'] <= 0) return null;
  if (tier !== 4 && tier !== 7 && tier !== 10) return null;
  const layer = o['layer'] === 'behind' ? 'behind' : 'front';
  return { id: o['id'], tier, piece: o['piece'], size: o['size'], layer, turn: isNum(o['turn']) ? o['turn'] : 0 };
}

function framesOk(v: unknown): (MarkFrame | null)[] | null {
  if (!Array.isArray(v)) return null;
  const out: (MarkFrame | null)[] = [];
  for (const f of v) {
    if (f === null) out.push(null);
    else if (Array.isArray(f) && f.length >= 5 && f.slice(0, 5).every(isNum)) out.push(f as unknown as MarkFrame);
    else return null;
  }
  return out;
}

/** One unit's entry, or null when it does not fit the schema (the unit then wears no marks). */
export function parseMarksUnit(v: unknown): MarksUnitData | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (!Array.isArray(o['spots'])) return null;
  const spots = (o['spots'] as unknown[]).map(spotOk).filter((s): s is MarkSpot => s !== null);
  if (spots.length === 0) return null;
  const clips: Record<string, Record<string, PackedFrames>> = {};
  if (typeof o['clips'] === 'object' && o['clips'] !== null) {
    for (const [clip, per] of Object.entries(o['clips'] as Record<string, unknown>)) {
      if (typeof per !== 'object' || per === null) continue;
      const c: Record<string, PackedFrames> = {};
      for (const [id, list] of Object.entries(per as Record<string, unknown>)) {
        const f = framesOk(list);
        if (f) c[id] = packFrames(f);
      }
      clips[clip] = c;
    }
  }
  return { spots, clips };
}

/** A whole bundle; unknown or broken entries are left out. */
export function parseMarksBundle(v: unknown): MarksBundle | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as Record<string, unknown>;
  if (o['v'] !== 1 || typeof o['units'] !== 'object' || o['units'] === null) return null;
  const units: Record<string, MarksUnitData> = {};
  for (const [slug, e] of Object.entries(o['units'] as Record<string, unknown>)) {
    const u = parseMarksUnit(e);
    if (u) units[slug] = u;
  }
  return { v: 1, units };
}

/** What a loaded kit sheet gives: its textures by frame name and its JSON (a Pixi `Spritesheet` fits). */
export interface KitSheet {
  textures: Readonly<Record<string, Texture>>;
  data: { meta?: { ageborn?: unknown } };
}

/** A kit sheet as the runtime's pieces, or null when its data does not fit (no marks for the age). */
export function parseKit(age: AgeId, sheet: KitSheet): MarksKit | null {
  const m = sheet.data.meta?.ageborn;
  if (typeof m !== 'object' || m === null) return null;
  const o = m as Record<string, unknown>;
  if (o['v'] !== 1 || !isNum(o['pxPerLu']) || o['pxPerLu'] <= 0 || typeof o['pieces'] !== 'object' || o['pieces'] === null) return null;
  const pieces = new Map<string, KitPiece>();
  for (const [name, info] of Object.entries(o['pieces'] as Record<string, unknown>)) {
    const tex = sheet.textures[name];
    if (!tex || typeof info !== 'object' || info === null) continue;
    const p = info as Record<string, unknown>;
    const tier = p['tier'];
    if ((tier !== 4 && tier !== 7 && tier !== 10) || typeof p['piece'] !== 'string' || !isNum(p['lu']) || p['lu'] <= 0) continue;
    const kp: KitPiece = { name, tier, piece: p['piece'], lu: p['lu'], texture: tex };
    if (isNum(p['seg'])) kp.seg = p['seg'];
    if (isNum(p['len'])) kp.len = p['len'];
    if (typeof p['bits'] === 'string' && /^#[0-9a-f]{6}$/i.test(p['bits'])) kp.bits = Number.parseInt(p['bits'].slice(1), 16);
    pieces.set(name, kp);
  }
  return pieces.size > 0 ? { age, pxPerLu: o['pxPerLu'], pieces } : null;
}

/**
 * A spot's pieces: the size class of its kit piece closest to the spot's size by ratio, as one texture (or one per
 * segment, in order), and the class scale (size / the class's native lu). Null when the kit has no such piece.
 */
export function choosePiece(kit: MarksKit, piece: string, size: number): { parts: KitPiece[]; scale: number } | null {
  let best: KitPiece | null = null;
  let bestR = Infinity;
  for (const p of kit.pieces.values()) {
    if (p.piece !== piece || (p.seg ?? 0) !== 0) continue;
    const r = Math.abs(Math.log(size / p.lu));
    if (r < bestR) {
      bestR = r;
      best = p;
    }
  }
  if (!best) return null;
  const parts: KitPiece[] = [best];
  if (best.seg !== undefined) {
    const stem = best.name.replace(/\.\d+$/, '');
    for (let i = 1; ; i++) {
      const next = kit.pieces.get(`${stem}.${i}`);
      if (!next) break;
      parts.push(next);
    }
  }
  return { parts, scale: size / best.lu };
}

export type JsonFetch = (url: string) => Promise<unknown>;
export type SheetLoad = (url: string) => Promise<KitSheet>;

const defaultFetch: JsonFetch = async (url) => {
  const r = await fetch(url);
  // a dev or preview server answers a file it does not have with the app's page (the SPA fallback): missing, as a 404
  const page = /text\/html/i.test(r.headers.get('content-type') ?? '');
  if (!r.ok || page) throw new Error(`${url}: ${page ? 404 : r.status}`);
  return (await r.json()) as unknown;
};

const defaultSheet: SheetLoad = async (url) => (await Assets.load(url)) as KitSheet;

function baseUrl(): string {
  const env = (import.meta as unknown as { env?: { BASE_URL?: string } }).env;
  return env?.BASE_URL ?? '/';
}

/**
 * The marks this page has loaded, one store per page (the art provider's views share it). `hd` picks the kit page
 * (set by the provider from the screen, as for the unit sheets); `sourceOf` maps an age to its kit's manifest source.
 */
export class LevelMarksStore {
  private readonly loading = new Map<AgeId, Promise<void>>();
  private readonly done = new Set<AgeId>();
  private readonly units = new Map<string, { age: AgeId; data: MarksUnitData }>();
  private readonly kits = new Map<AgeId, MarksKit>();
  /** Counts arrivals: a view that drew without its marks checks again only when something new came in. */
  version = 0;
  hd = false;
  sourceOf: (age: AgeId) => string | null = (age) => (MARKS_AGES.includes(age) ? marksKitSource(age) : null);

  constructor(
    private readonly fetchJson: JsonFetch = defaultFetch,
    private readonly loadSheet: SheetLoad = defaultSheet,
    private readonly base: () => string = baseUrl,
    private readonly warn: (msg: string) => void = (m) => console.warn(m),
  ) {}

  /** Starts loading an age's bundle and kit once (later calls return the same promise; a failure is not retried). */
  request(age: AgeId): Promise<void> {
    const had = this.loading.get(age);
    if (had) return had;
    const src = this.sourceOf(age);
    if (!src) {
      const p = Promise.resolve();
      this.loading.set(age, p);
      this.done.add(age);
      return p;
    }
    const kitUrl = `${this.base()}${this.hd ? src.replace(/\.json$/, '.hd.json') : src}`;
    const bundle = this.fetchJson(`${this.base()}${marksBundleSource(age)}`).then(parseMarksBundle);
    const kit = this.loadSheet(kitUrl).then((s) => parseKit(age, s));
    const p = Promise.all([bundle, kit])
      .then(([b, k]) => {
        if (!b || !k) this.warn(`[marks] ${age}: ${!b ? 'not a marks bundle' : 'not a marks kit'}; its troops wear no marks`);
        else this.add(age, b, k);
      })
      .catch((e: unknown) => {
        if (!/404/.test(String(e))) this.warn(`[marks] ${age}: ${String(e)}`);
      })
      .finally(() => {
        this.done.add(age);
        this.version++;
      });
    this.loading.set(age, p);
    return p;
  }

  /** Puts a parsed bundle and kit in place (the loader, tests and the gallery). */
  add(age: AgeId, b: MarksBundle, kit: MarksKit): void {
    this.kits.set(age, kit);
    for (const [slug, u] of Object.entries(b.units)) this.units.set(slug, { age, data: u });
    this.done.add(age);
    this.version++;
  }

  /** Whether an age's marks have loaded (or failed). */
  loaded(age: AgeId): boolean {
    return this.done.has(age);
  }

  /** A unit's entry and its age's kit: the skin's own (`<slug>@<skin>`) when there is one, else the unit's; or null. */
  entry(slug: string): { data: MarksUnitData; kit: MarksKit } | null {
    const e = this.units.get(slug) ?? this.units.get(slug.split('@')[0] ?? slug);
    const kit = e ? this.kits.get(e.age) : undefined;
    return e && kit ? { data: e.data, kit } : null;
  }

  clear(): void {
    this.loading.clear();
    this.done.clear();
    this.units.clear();
    this.kits.clear();
    this.version++;
  }
}

/** The page's marks (the atlas unit views read them). */
export const levelMarks = new LevelMarksStore();
