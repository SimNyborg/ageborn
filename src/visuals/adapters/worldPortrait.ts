/**
 * Card and menu portraits for the 3D world art (UI art audit #1 and #2): bases and turrets are drawn
 * from their Blender sheets (`art/bases/<age>.json`, `art/turrets/<age>/<slug>.json`) instead of the
 * old procedural puppets, so Home's diorama, Customize, the Army and Album cards, the Trophy Road and
 * the capsule show all show the same stone, wood and metal as the lane.
 *
 * A portrait composites the sheet's resting frames in the sheet's shared source space (every frame of
 * a world sheet has the same `sourceSize` and anchor), each one over its grey `_team` twin tinted in
 * the side's colour (the lane's "tint-underlay" rule):
 * - bases: the back props and flag, the body at crumble stage 0, then the front props and flag (a prop loop,
 *   round 3, at the step it holds under Reduce motion);
 * - turrets: the mount, then the head at rest (`idle_00`).
 *
 * The union of the drawn frames is fitted into the square, standing on its bottom edge (bases, no
 * plate) or centred on the age plate with the foil frame (turret cards). Pure canvas 2D: the sheet
 * JSON is fetched and its PNG decoded as an image, so the menus never need Pixi. `null` when the sheet
 * cannot be read (the caller then draws the procedural portrait).
 */
import type { AgeId, Foil } from '@/contracts/ids';
import { portraitCanvas } from '../portraitCanvas';
import { drawPortraitPlate, foilFrame } from '../portraits';
import { imageLedger } from '../textureMemory';

interface FrameRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface SheetFrame {
  frame: FrameRect;
  rotated?: boolean;
  spriteSourceSize: FrameRect;
  sourceSize: { w: number; h: number };
  /** The feet in the frame's source space (fractions). */
  anchor?: { x: number; y: number };
}

interface SheetJson {
  frames: Record<string, SheetFrame>;
  animations: Record<string, string[]>;
  meta: {
    image: string;
    ageborn?: {
      kind?: string;
      age?: AgeId;
      pxPerLu?: number;
      flags?: { clip: string; z: 'front' | 'back' }[];
      /** Base prop loops (round 3): drawn at the step they hold under Reduce motion, where crumble 0 shows them. */
      props?: { clip: string; z: 'front' | 'back'; crumbleMin: number; holdFrame: number }[];
    };
  };
}

interface LoadedSheet {
  json: SheetJson;
  image: HTMLImageElement;
}

const sheets = new Map<string, Promise<LoadedSheet | null>>();
/** The decoded sheet images this cache holds (the memory hook, `textureMemory.ts`). */
const ledger = imageLedger('worldSheets');

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error(`world sheet image "${url}" failed`));
    im.src = url;
  });
}

/** Loads a world sheet's JSON and PNG once (a failure is retried on the next request). */
export function loadWorldSheet(url: string): Promise<LoadedSheet | null> {
  const hit = sheets.get(url);
  if (hit) return hit;
  const self: { p?: Promise<LoadedSheet | null> } = {};
  const p: Promise<LoadedSheet | null> = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const json = (await res.json()) as SheetJson;
      const image = await loadImage(new URL(json.meta.image, new URL(url, location.href)).href);
      // counted while this cache keeps it (a sheet `forgetWorldSheets` dropped mid-flight is not)
      if (sheets.get(url) === self.p) ledger.set(url, image);
      return { json, image };
    } catch {
      return null;
    }
  })();
  self.p = p;
  void p.then((s) => {
    if (!s && sheets.get(url) === p) sheets.delete(url);
  });
  sheets.set(url, p);
  return p;
}

/**
 * Lets go of the world sheets `keep` does not want (review 2, Safari memory: Customize's Bases tab left
 * every age's base and skin model sheets decoded for the session). A forgotten sheet loads again when a
 * portrait or a model asks for it; the portraits already drawn are cached as pictures by the provider.
 */
export function forgetWorldSheets(keep: (url: string) => boolean): number {
  let n = 0;
  for (const url of [...sheets.keys()]) {
    if (keep(url)) continue;
    sheets.delete(url);
    ledger.delete(url);
    n++;
  }
  return n;
}

/** The frame names a portrait draws, back to front (each followed by its `_team` twin when present). */
export function worldPortraitFrames(json: Pick<SheetJson, 'animations' | 'meta'>): string[] {
  const first = (clip: string): string | null => json.animations[clip]?.[0] ?? null;
  const out: string[] = [];
  const push = (f: string | null): void => {
    if (f) out.push(f);
  };
  if (json.meta.ageborn?.kind === 'turret' || json.animations['mount']) {
    push(first('mount'));
    push(first('idle'));
    return out;
  }
  const flags = json.meta.ageborn?.flags ?? [];
  const props = (json.meta.ageborn?.props ?? []).filter((p) => p.crumbleMin <= 0);
  const held = (p: { clip: string; holdFrame: number }): string | null => {
    const a = json.animations[p.clip];
    return a && a.length > 0 ? (a[Math.min(a.length - 1, Math.max(0, p.holdFrame))] ?? null) : null;
  };
  for (const p of props) if (p.z === 'back') push(held(p));
  for (const f of flags) if (f.z === 'back') push(first(f.clip));
  push(first('body'));
  for (const p of props) if (p.z !== 'back') push(held(p));
  for (const f of flags) if (f.z !== 'back') push(first(f.clip));
  return out;
}

const css = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** The union of a portrait's drawn frames in the sheet's shared source space (px). */
function drawnBounds(json: Pick<SheetJson, 'animations' | 'meta' | 'frames'>): { x0: number; y0: number; x1: number; y1: number } | null {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const n of worldPortraitFrames(json)) {
    const s = json.frames[n]?.spriteSourceSize;
    if (!s) continue;
    x0 = Math.min(x0, s.x);
    y0 = Math.min(y0, s.y);
    x1 = Math.max(x1, s.x + s.w);
    y1 = Math.max(y1, s.y + s.h);
  }
  return x0 < x1 && y0 < y1 ? { x0, y0, x1, y1 } : null;
}

/**
 * Where a point of a base sheet (screen lu from the feet, y up, with a radius in lu) lands in its menu picture (the
 * base portrait, plate off, standing on the square's bottom edge): centre and radius as fractions of the square's
 * side. The screens place a Legendary model's aura with it (Colossus Lighthouse's torch, `baseSkinAuraSpot`).
 */
export function basePortraitSpot(json: Pick<SheetJson, 'animations' | 'meta' | 'frames'>, lu: { x: number; y: number; r: number }): { x: number; y: number; r: number } | null {
  const b = drawnBounds(json);
  const body = json.animations['body']?.[0];
  const f = body ? json.frames[body] : undefined;
  const ppl = json.meta.ageborn?.pxPerLu;
  if (!b || !f?.anchor || !ppl) return null;
  const inner = 0.96;
  const k = Math.min(inner / (b.x1 - b.x0), inner / (b.y1 - b.y0));
  const ox = 0.5 - ((b.x0 + b.x1) / 2) * k;
  const oy = 1 - 0.02 - b.y1 * k;
  const sx = f.anchor.x * f.sourceSize.w + lu.x * ppl;
  const sy = f.anchor.y * f.sourceSize.h - lu.y * ppl;
  return { x: ox + sx * k, y: oy + sy * k, r: lu.r * ppl * k };
}

export interface WorldPortraitOptions {
  /** Absolute or base-relative URL of the sheet JSON. */
  url: string;
  /** The age plate (null: the sheet's own age, as for a base skin model's sheet). */
  age: AgeId | null;
  size: number;
  foil: Foil;
  teamColor: number;
  plate: boolean;
  /**
   * A base skin still on its tint (A18.9.4; PLAN 2c until its model ships): multiplied into the base's
   * own frames, never into the team layer, as the lane tints the body.
   */
  bodyTint?: number;
}

export async function renderWorldPortrait(o: WorldPortraitOptions): Promise<string | null> {
  if (typeof document === 'undefined') return null;
  const sheet = await loadWorldSheet(o.url);
  if (!sheet) return null;
  const age = o.age ?? sheet.json.meta.ageborn?.age ?? null;
  const names = worldPortraitFrames(sheet.json);
  const body = sheet.json.animations['body']?.[0];
  const frames = names.map((n) => ({ base: sheet.json.frames[n], team: sheet.json.frames[`${n}_team`], body: n === body })).filter((f): f is { base: SheetFrame; team: SheetFrame | undefined; body: boolean } => f.base !== undefined);
  if (frames.length === 0) return null;
  // union of the drawn frames in the shared source space
  const bounds = drawnBounds(sheet.json);
  if (!bounds) return null;
  const { x0, y0, x1, y1 } = bounds;
  const { size } = o;
  // the page's scratch canvases (`portraitCanvas.ts`): from here on it draws and encodes without awaiting
  const main = portraitCanvas('main', size);
  if (!main) return null;
  const { canvas: c, ctx } = main;
  if (o.plate) drawPortraitPlate(ctx, age, size);
  const inner = size * (o.plate ? (o.foil === 'none' ? 0.8 : 0.7) : 0.96);
  const k = Math.min(inner / (x1 - x0), inner / (y1 - y0));
  const ox = size / 2 - ((x0 + x1) / 2) * k;
  // bases stand on the bottom edge; turret cards sit a touch low on their plate
  const oy = o.plate ? size / 2 - ((y0 + y1) / 2) * k + size * 0.04 : size - size * 0.02 - y1 * k;
  const blit = (target: CanvasRenderingContext2D, f: SheetFrame): void => {
    const r = f.frame;
    const s = f.spriteSourceSize;
    if (f.rotated) {
      // rotated frames are stored 90° clockwise in the atlas
      target.save();
      target.translate(ox + s.x * k, oy + (s.y + s.h) * k);
      target.rotate(-Math.PI / 2);
      target.drawImage(sheet.image, r.x, r.y, r.h, r.w, 0, 0, s.h * k, s.w * k);
      target.restore();
      return;
    }
    target.drawImage(sheet.image, r.x, r.y, r.w, r.h, ox + s.x * k, oy + s.y * k, s.w * k, s.h * k);
  };
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const layer = portraitCanvas('team', size);
  const tint = layer?.canvas;
  const tc = layer?.ctx;
  // frame × colour (multiply), clipped back to the frame's own alpha, drawn onto the portrait
  const multiplied = (f: SheetFrame, color: number): void => {
    if (!tc || !tint) return;
    tc.globalCompositeOperation = 'source-over';
    tc.clearRect(0, 0, size, size);
    tc.imageSmoothingQuality = 'high';
    blit(tc, f);
    tc.globalCompositeOperation = 'multiply';
    tc.fillStyle = css(color);
    tc.fillRect(0, 0, size, size);
    tc.globalCompositeOperation = 'destination-in';
    blit(tc, f);
    ctx.drawImage(tint, 0, 0);
  };
  for (const f of frames) {
    // the grey team layer in the side's colour, under the base frame
    if (f.team) multiplied(f.team, o.teamColor);
    if (o.bodyTint !== undefined && f.body && tc) multiplied(f.base, o.bodyTint);
    else blit(ctx, f.base);
  }
  if (o.plate) foilFrame(ctx, o.foil, size);
  return c.toDataURL('image/png');
}
