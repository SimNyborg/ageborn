/**
 * Base skins and the base dressing (DESIGN A18.9.4; PLAN 2c): every released base skin has art (its model,
 * or its tint fallback until the model ships), the Customize preview's tint and particle layers, the model
 * thumbnail hook, and the dressing that seats the flags and decorations in their anchors (mirrored for
 * side 1), restyles the base and cleans up.
 *
 * Base skins as real models (PLAN 2c "Constraints for every model"): every model sheet keeps the standard
 * base's contract (4 crumble frames with team twins, flag loops, Treasury, the shared mounts with their
 * trackers within 0.5 lu), its footprint and height band within 5% of the standard base, the dressing
 * anchors clear, at least the standard's team-pixel share minus 3 points, unique frame names and its size
 * budget; the provider resolves each age's own skin through an evolve, loads a model lazily with the tint
 * standing in, and the collapse uses the model's own topple data. The thumbnail atlas holds every model in
 * its budget; a Legendary model stands in its aura. Owned by Track B.
 */
import { Container, Rectangle, Texture } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import type { BaseView, VisualDef } from '@/contracts/art';
import type { AgeId } from '@/contracts/ids';
import { unmergedContent } from '@/content/drops';
import { PartBaker } from '../bake';
import { baseFlagDesign, cosmeticImageUrl, cosmeticSvg, hasCosmeticArt } from '../cosmetics/art';
import { baseSkinArt, baseSkinAuraSpot, baseSkinThumbUrl, BASE_SKINS, hasBaseSkinArt, hasBaseSkinModel } from '../cosmetics/baseSkins';
import { BaseDressing, DRESSING_ANCHORS, GLINT_LOOP_MS, glintOffset } from '../cosmetics/dressing';
import { MANIFEST } from '../manifest';
import { BASE_COLLAPSE_MS, baseSheetSource, baseSkinCollapseSource, baseSkinSheetSource, WORLD_BASE_MOUNTS_LU, WORLD_BASE_SKIN_AURA, WORLD_BASE_SKIN_KITS, WORLD_BASE_SKIN_PROPS, WORLD_BASE_SKINS } from '../manifest.world';
import { createArtProvider } from '../provider';
import { AtlasBaseView } from '../adapters/world/atlasBaseView';
import { collapseProfile, collapseProfileFor } from '../adapters/world/collapse/profiles';
import { isBaseSkinSource, isWorldSource, WORLD_RETRY_MS, WorldAtlas, worldSourceAge, type WorldMeta, type WorldSheet } from '../adapters/worldAtlas';
import { basePortraitSpot, worldPortraitFrames } from '../adapters/worldPortrait';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

const FROST = BASE_SKINS.frost_cave!.tint;
const ROSE = BASE_SKINS.rose_keep!.tint;
const skins = content.cosmetics.collections.items.filter((x) => x.collection === 'baseSkin' && x.released !== false);

function fakeBase(): BaseView & { tints: (number | null)[] } {
  const tints: (number | null)[] = [];
  return {
    root: new Container(),
    tints,
    mountPoints: () => [],
    setCrumble: () => {},
    setTreasury: () => {},
    morphTo: () => {},
    lastStandGlow: () => {},
    hit: () => {},
    collapse: () => {},
    update: () => {},
    destroy: () => {},
    setSkinTint: (t: number | null) => tints.push(t),
  } as BaseView & { tints: (number | null)[]; setSkinTint: (t: number | null) => void };
}

describe('base skins', () => {
  it('draws every released base skin of the content', () => {
    for (const x of skins) expect(hasBaseSkinArt(x.id) && hasCosmeticArt('baseSkin', x.id), x.id).toBe(true);
  });

  it('reads the lane look from a baseSkin key only', () => {
    expect(baseSkinArt('baseSkin.frost_cave')).toBe(BASE_SKINS.frost_cave);
    expect(baseSkinArt('decoration.fern')).toBeNull();
    expect(baseSkinArt(null)).toBeNull();
  });

  it('has no pre-rendered thumbnail until the model atlas is in (never without a browser)', () => {
    expect(baseSkinThumbUrl('frost_cave')).toBeNull();
    expect(baseSkinThumbUrl('no_such_skin')).toBeNull();
  });

  it('the thumbnail atlas holds one 128 px cell for every model, within its 70 KB budget', () => {
    const atlas = THUMBS['/public/art/bases/skins/thumbs.json'];
    expect(atlas).toBeDefined();
    expect(atlas!.cell).toBe(128);
    expect(Object.keys(atlas!.cells).sort()).toEqual(Object.keys(WORLD_BASE_SKINS).sort());
    const bytes = webpBytes(`art/bases/skins/${atlas!.image}`);
    expect(bytes.length, 'atlas budget 70 KB').toBeLessThanOrEqual(70 * 1024);
    const size = webpSize(bytes);
    const seen = new Set<string>();
    for (const [skin, [c, r]] of Object.entries(atlas!.cells)) {
      expect(seen.has(`${c},${r}`), skin).toBe(false);
      seen.add(`${c},${r}`);
      expect((c + 1) * atlas!.cell, skin).toBeLessThanOrEqual(size.w);
      expect((r + 1) * atlas!.cell, skin).toBeLessThanOrEqual(size.h);
    }
  });
});

describe('the base skin of every age (createBase `skins`, save v14)', () => {
  it('each age resolves its own skin through an evolve; a skin without a model draws the plain base silently', () => {
    const warn = vi.fn();
    const art = createArtProvider({ warn, dpr: 1 });
    // Stone wears a cosmetic skin whose model has not loaded (its age's standard base stands in), Future the
    // troop-system Crystal Spire (its procedural puppet stands in for its model here, in the evolve too)
    const b = art.createBase({ age: 'stone', skins: { stone: 'frost_cave', future: 'crystal_spire' }, side: 0, teamPreset: 'default' });
    expect(b.root.label).toBe('base.stone');
    b.morphTo('future', 1800);
    for (let t = 0; t < 1900; t += 50) b.update(50);
    expect(b.root.label).toBe('base.future@crystal_spire');
    b.destroy();
    // `skins[age]` wins over the older single `skin`
    const c = art.createBase({ age: 'future', skin: 'crystal_spire', skins: { future: 'midnight_neon' }, side: 1, teamPreset: 'default' });
    expect(c.root.label).toBe('base.future');
    c.destroy();
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('base skin layers for the Customize preview', () => {
  it('gives a tint swatch and a particle layer for base skins only, still under Reduce motion', () => {
    const tint = cosmeticSvg('baseSkin.frost_cave', { layer: 'tint' })!;
    expect(tint).toContain(`#${FROST.toString(16).padStart(6, '0')}`);
    expect(cosmeticSvg('baseSkin.frost_cave', { layer: 'fx' })).toContain('<animate');
    expect(cosmeticSvg('baseSkin.frost_cave', { layer: 'fx', animate: false })).not.toContain('<animate');
    expect(cosmeticSvg('nationalFlag.dk', { layer: 'tint' })).toBeNull();
    expect(cosmeticImageUrl('baseSkin.frost_cave', { layer: 'tint' })).not.toBe(cosmeticImageUrl('baseSkin.frost_cave'));
  });
});

/** The dressing's motes (its root's last child). */
const motesOf = (d: BaseDressing): Container[] => [...(d.root.children[d.root.children.length - 1]?.children ?? [])] as Container[];

describe('base dressing (A18.9.4)', () => {
  const look = {
    baseFlag: 'baseFlag.mammoth',
    nationalFlag: 'nationalFlag.dk',
    baseSkins: { stone: 'baseSkin.frost_cave', medieval: 'baseSkin.rose_keep' },
    decorations: ['decoration.lion_statue', null, 'decoration.fire_bowl'],
  };

  it('attaches to the base and seats the pole and decorations in their anchors', () => {
    const base = fakeBase();
    const d = new BaseDressing({ age: 'stone', side: 0, look, team: 0x2f7df6, base });
    expect(base.root.children).toContain(d.root);
    const xs = d.root.children.map((c) => Math.round(c.position.x));
    expect(xs).toContain(DRESSING_ANCHORS.pole);
    expect(xs).toContain(DRESSING_ANCHORS.decorations[0]);
    expect(xs).toContain(DRESSING_ANCHORS.decorations[2]);
    expect(xs).not.toContain(DRESSING_ANCHORS.decorations[1]);
    // the base skin tints the body at once
    expect(base.tints).toEqual([FROST]);
  });

  it('mirrors the anchors for side 1', () => {
    const d = new BaseDressing({ age: 'stone', side: 1, look, team: 0xf28a1e });
    const xs = d.root.children.map((c) => Math.round(c.position.x));
    expect(xs).toContain(-DRESSING_ANCHORS.pole);
    expect(xs).toContain(-DRESSING_ANCHORS.decorations[0]);
  });

  it('switches the skin on an evolve half-way through the morph, and clears it for an age without one', () => {
    const base = fakeBase();
    const d = new BaseDressing({ age: 'stone', side: 0, look, team: 0x2f7df6, base });
    d.setAge('medieval', 1000);
    d.update(100);
    expect(base.tints).toEqual([FROST]);
    for (let i = 0; i < 6; i += 1) d.update(100);
    expect(base.tints).toEqual([FROST, ROSE]);
    d.setAge('gunpowder', 0);
    d.update(16);
    expect(base.tints[base.tints.length - 1]).toBeNull();
  });

  it('keeps no pole without flags, topples on collapse and survives the base destroying it first', () => {
    const base = fakeBase();
    const bare = new BaseDressing({ age: 'stone', side: 0, look: { decorations: [] }, team: 0x2f7df6, base });
    expect(bare.root.children.filter((c) => Math.round(c.position.x) === DRESSING_ANCHORS.pole)).toHaveLength(0);
    const d = new BaseDressing({ age: 'stone', side: 0, look, team: 0x2f7df6, base });
    d.hit();
    d.collapse();
    for (let i = 0; i < 12; i += 1) d.update(100);
    expect(d.root.children.every((c) => c.alpha <= 0.01 || c.children.length === 0)).toBe(true);
    base.root.destroy({ children: true });
    expect(() => d.destroy()).not.toThrow();
    expect(() => bare.destroy()).not.toThrow();
  });

  it('lowers a pole flying a national flag intact on the collapse; a base flag alone snaps over (PLAN 2d)', () => {
    const poleOf = (d: BaseDressing) => d.root.children.find((c) => Math.round(c.position.x) === DRESSING_ANCHORS.pole)!;
    const lowered = new BaseDressing({ age: 'stone', side: 0, look, team: 0x2f7df6 });
    const snapped = new BaseDressing({ age: 'stone', side: 0, look: { baseFlag: 'baseFlag.mammoth', decorations: [] }, team: 0x2f7df6 });
    const pl = poleOf(lowered);
    const ps = poleOf(snapped);
    for (const d of [lowered, snapped]) {
      d.collapse();
      for (let i = 0; i < 5; i += 1) d.update(100);
    }
    expect(Math.abs(pl.rotation)).toBeLessThan(0.3);
    expect(pl.position.y).toBeGreaterThan(10);
    expect(Math.abs(ps.rotation)).toBeGreaterThan(1.0);
    lowered.destroy();
    snapped.destroy();
  });

  it('honours Reduce motion: no particles', () => {
    const d = new BaseDressing({ age: 'stone', side: 0, look, team: 0x2f7df6 });
    d.setMotion({ reduce: true, lite: false });
    for (let i = 0; i < 5; i += 1) d.update(50);
    expect(motesOf(d)).toHaveLength(0);
    d.setMotion({ reduce: false, lite: false });
    d.update(50);
    expect(motesOf(d).length).toBeGreaterThan(0);
  });
});


// ---------------------------------------------------------------------------------------------------
// Base skins as real models (PLAN 2c)

interface SheetFrame {
  frame: { x: number; y: number; w: number; h: number };
  spriteSourceSize: { x: number; y: number; w: number; h: number };
  sourceSize: { w: number; h: number };
  anchor: { x: number; y: number };
}
interface SheetFile {
  frames: Record<string, SheetFrame>;
  animations: Record<string, string[]>;
  meta: { image: string; scale: string; ageborn: WorldMeta & { visualId: string; skin?: string; age?: AgeId } };
}

// the installed sheets, read through Vite (the source tree's tsconfig has no Node types): JSON as data,
// PNGs as base64 data URLs
// (the world HD tier's `.hd.` copies are worldHd.test.ts's)
const SHEETS = import.meta.glob<SheetFile>(['/public/art/bases/*.json', '/public/art/bases/skins/*.json', '!**/*.hd.json'], { eager: true, import: 'default' });
const PNG_DATA = import.meta.glob<string>(['/public/art/bases/*.png', '/public/art/bases/skins/*.png', '!**/*.hd.png'], { eager: true, query: '?inline', import: 'default' });
const readSheet = (source: string): SheetFile => {
  const s = SHEETS[`/public/${source}`];
  if (!s) throw new Error(`no sheet ${source}`);
  return s;
};
const pngBytes = (path: string): Uint8Array => {
  const url = PNG_DATA[`/public/${path}`];
  if (!url) throw new Error(`no picture ${path}`);
  const bin = atob(url.slice(url.indexOf(',') + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const sheetPng = (source: string, image: string): string => `${source.replace(/[^/]+$/, '')}${image}`;

const THUMBS = import.meta.glob<{ image: string; cell: number; cells: Record<string, [number, number]> }>('/public/art/bases/skins/thumbs.json', { eager: true, import: 'default' });
const WEBP_DATA = import.meta.glob<string>('/public/art/bases/skins/*.webp', { eager: true, query: '?inline', import: 'default' });
const webpBytes = (path: string): Uint8Array => {
  const url = WEBP_DATA[`/public/${path}`];
  if (!url) throw new Error(`no picture ${path}`);
  const bin = atob(url.slice(url.indexOf(',') + 1));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
/** A WebP's canvas size from its first chunk (lossy `VP8 `, lossless `VP8L` or extended `VP8X`). */
function webpSize(b: Uint8Array): { w: number; h: number } {
  const tag = String.fromCharCode(b[12]!, b[13]!, b[14]!, b[15]!);
  if (tag === 'VP8X') return { w: 1 + (b[24]! | (b[25]! << 8) | (b[26]! << 16)), h: 1 + (b[27]! | (b[28]! << 8) | (b[29]! << 16)) };
  if (tag === 'VP8L') {
    const v = b[21]! | (b[22]! << 8) | (b[23]! << 16) | (b[24]! << 24);
    return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) };
  }
  return { w: (b[26]! | (b[27]! << 8)) & 0x3fff, h: (b[28]! | (b[29]! << 8)) & 0x3fff };
}

async function inflate(data: Uint8Array): Promise<Uint8Array> {
  const body = new Response(data as BodyInit).body!.pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(body).arrayBuffer());
}

/** A small PNG decoder for the 8-bit sheets (indexed with tRNS, or RGBA): RGBA bytes. */
async function decodePng(path: string): Promise<{ w: number; h: number; px: Uint8Array }> {
  const b = pngBytes(path);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let o = 8;
  let w = 0;
  let h = 0;
  let type = 0;
  let plte: Uint8Array | null = null;
  let trns: Uint8Array | null = null;
  const idat: Uint8Array[] = [];
  while (o < b.length) {
    const len = dv.getUint32(o);
    const kind = String.fromCharCode(b[o + 4]!, b[o + 5]!, b[o + 6]!, b[o + 7]!);
    const data = b.subarray(o + 8, o + 8 + len);
    if (kind === 'IHDR') {
      w = dv.getUint32(o + 8);
      h = dv.getUint32(o + 12);
      if (data[8] !== 8 || data[12] !== 0) throw new Error(`${path}: only 8-bit, non-interlaced PNGs`);
      type = data[9]!;
    } else if (kind === 'PLTE') plte = data;
    else if (kind === 'tRNS') trns = data;
    else if (kind === 'IDAT') idat.push(data);
    o += 12 + len;
  }
  const bpp = type === 3 ? 1 : type === 6 ? 4 : type === 2 ? 3 : 0;
  if (!bpp) throw new Error(`${path}: colour type ${type}`);
  const all = new Uint8Array(idat.reduce((n, d) => n + d.length, 0));
  let at = 0;
  for (const d of idat) {
    all.set(d, at);
    at += d.length;
  }
  const raw = await inflate(all);
  const stride = w * bpp;
  const rows = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]!;
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x]!;
      const a = x >= bpp ? rows[y * stride + x - bpp]! : 0;
      const up = y > 0 ? rows[(y - 1) * stride + x]! : 0;
      const c = x >= bpp && y > 0 ? rows[(y - 1) * stride + x - bpp]! : 0;
      let p = 0;
      if (f === 1) p = a;
      else if (f === 2) p = up;
      else if (f === 3) p = (a + up) >> 1;
      else if (f === 4) {
        const q = a + up - c;
        const pa = Math.abs(q - a);
        const pb = Math.abs(q - up);
        const pc = Math.abs(q - c);
        p = pa <= pb && pa <= pc ? a : pb <= pc ? up : c;
      }
      rows[y * stride + x] = (v + p) & 255;
    }
  }
  const px = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    if (type === 3) {
      const k = rows[i]!;
      px[i * 4] = plte![k * 3]!;
      px[i * 4 + 1] = plte![k * 3 + 1]!;
      px[i * 4 + 2] = plte![k * 3 + 2]!;
      px[i * 4 + 3] = trns && k < trns.length ? trns[k]! : 255;
    } else if (type === 6) {
      px.set(rows.subarray(i * 4, i * 4 + 4), i * 4);
    } else {
      px.set(rows.subarray(i * 3, i * 3 + 3), i * 4);
      px[i * 4 + 3] = 255;
    }
  }
  return { w, h, px };
}

/**
 * A body frame's silhouette in base lu (x toward the lane, y up): its bounds, the team-pixel share (team
 * twin showing through the frame's holes) and the opaque height of a few columns.
 */
async function bodyStats(source: string, stage = 0): Promise<{ x0: number; x1: number; top: number; team: number; columnTop: (xLu: number) => number }> {
  const s = readSheet(source);
  const img = await decodePng(sheetPng(source, s.meta.image));
  const ppl = s.meta.ageborn.pxPerLu;
  const name = s.animations['body']![stage]!;
  const tname = s.animations['body_team']![stage]!;
  const f = s.frames[name]!;
  const tf = s.frames[tname]!;
  const W = f.sourceSize.w;
  const H = f.sourceSize.h;
  const ax = f.anchor.x * W;
  const ay = f.anchor.y * H;
  const alpha = (fr: SheetFrame, x: number, y: number): number => {
    const lx = x - fr.spriteSourceSize.x;
    const ly = y - fr.spriteSourceSize.y;
    if (lx < 0 || ly < 0 || lx >= fr.frame.w || ly >= fr.frame.h) return 0;
    return img.px[((fr.frame.y + ly) * img.w + fr.frame.x + lx) * 4 + 3]!;
  };
  let sil = 0;
  let team = 0;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  const tops = new Map<number, number>();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const a = alpha(f, x, y) > 127;
      const t = alpha(tf, x, y) > 127;
      if (!a && !t) continue;
      sil++;
      if (t && !a) team++;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x + 1);
      y0 = Math.min(y0, y);
      if (!tops.has(x)) tops.set(x, y);
    }
  }
  return {
    x0: (x0 - ax) / ppl,
    x1: (x1 - ax) / ppl,
    top: (ay - y0) / ppl,
    team: (100 * team) / Math.max(1, sil),
    // the highest opaque pixel of the columns around xLu (±3 lu), in lu above the feet; 0 when clear
    columnTop: (xLu: number) => {
      let best = 0;
      for (let x = Math.round(ax + (xLu - 3) * ppl); x <= Math.round(ax + (xLu + 3) * ppl); x++) {
        const y = tops.get(x);
        if (y !== undefined) best = Math.max(best, (ay - y) / ppl);
      }
      return best;
    },
  };
}

const MODELS = Object.entries(WORLD_BASE_SKINS) as [string, AgeId][];

describe('base skin models: the standard base contract (PLAN 2c)', () => {
  it('has at least one model, each a released base skin of its own age (or Crystal Spire), lazily loaded', () => {
    expect(MODELS.length).toBeGreaterThan(0);
    for (const [skin, age] of MODELS) {
      const item = content.cosmetics.collections.items.find((x) => x.collection === 'baseSkin' && x.id === skin);
      // a cosmetic base skin of that age, or the troop-system skin of that age's base (Crystal Spire, A5.8)
      const troop = content.skins[skin];
      expect(item ? item.age : troop?.target === `base.${age}` ? age : undefined, skin).toBe(age);
      if (!item) expect(troop?.target, skin).toBe(`base.${age}`);
      expect(hasBaseSkinModel(skin) && hasBaseSkinArt(skin), skin).toBe(true);
      const src = baseSkinSheetSource(skin);
      expect(MANIFEST[`base.${age}@${skin}`]?.source, skin).toBe(src);
      // a world sheet, but never in its age's preload
      expect(isBaseSkinSource(src) && isWorldSource(src)).toBe(true);
      expect(worldSourceAge(src)).toBeNull();
    }
  });

  it.each(MODELS)('%s: crumble stages, team twins, flags, Treasury, the shared mounts and unique frame names', (skin, age) => {
    const s = readSheet(baseSkinSheetSource(skin));
    const std = readSheet(baseSheetSource(age));
    const m = s.meta.ageborn;
    expect(m.visualId).toBe(`base.${age}@${skin}`);
    expect(m.skin).toBe(skin);
    expect(m.age).toBe(age);
    expect(s.animations['body']).toHaveLength(4);
    expect(s.animations['body_team']).toHaveLength(4);
    expect(s.animations['treasury']).toHaveLength(3);
    // the same flag clips and crumble rules as the standard base
    expect((m.flags ?? []).map((f) => [f.clip, f.crumbleMax, f.z])).toEqual((std.meta.ageborn.flags ?? []).map((f) => [f.clip, f.crumbleMax, f.z]));
    for (const f of m.flags ?? []) expect(s.animations[f.clip]?.length, f.clip).toBe(4);
    expect(m.mountsLu).toEqual(WORLD_BASE_MOUNTS_LU.map(([x, y]) => [x, y]));
    // every crumble frame's mount trackers sit on the modelled platforms, within 0.5 lu
    const tracked = m.clips['body']?.anchorsLu ?? {};
    WORLD_BASE_MOUNTS_LU.forEach(([x, y], i) => {
      const t = tracked[`mount${i}`] ?? [];
      expect(t).toHaveLength(4);
      for (const [tx, ty] of t) {
        expect(Math.abs(tx - x), `mount${i} x`).toBeLessThanOrEqual(0.5);
        expect(Math.abs(ty - y), `mount${i} y`).toBeLessThanOrEqual(0.5);
      }
    });
    // frame names never collide with the age's own sheet in Pixi's texture cache
    for (const names of Object.values(s.animations)) for (const n of names) expect(n.startsWith(`${skin}_`), n).toBe(true);
    expect(pngBytes(`art/bases/skins/${s.meta.image}`).length, 'sheet budget 100 KB').toBeLessThanOrEqual(100 * 1024);
  });

  it.each(MODELS)('%s: footprint and height band within 5%% of the standard base, dressing anchors clear, team share', async (skin, age) => {
    const std = await bodyStats(baseSheetSource(age));
    const own = await bodyStats(baseSkinSheetSource(skin));
    const width = (st: { x0: number; x1: number }) => st.x1 - st.x0;
    expect(Math.abs(width(own) - width(std)) / width(std), 'width').toBeLessThanOrEqual(0.05);
    expect(Math.abs(own.top - std.top) / std.top, 'height band').toBeLessThanOrEqual(0.05);
    expect(Math.abs(own.x1 - std.x1), 'gate edge (lu)').toBeLessThanOrEqual(std.x1 * 0.05 + 2);
    // the decoration beside the gate (+20) and the flag pole (+44) stay clear of the model
    for (const x of [DRESSING_ANCHORS.decorations[2], DRESSING_ANCHORS.pole]) {
      expect(own.columnTop(x), `column at ${x} lu`).toBeLessThanOrEqual(std.columnTop(x) + 4);
    }
    // large team areas: at least the standard base's team-pixel share minus 3 points
    for (const stage of [0, 3]) {
      const mine = await bodyStats(baseSkinSheetSource(skin), stage);
      const theirs = await bodyStats(baseSheetSource(age), stage);
      expect(mine.team, `team share, crumble ${stage}`).toBeGreaterThanOrEqual(theirs.team - 3);
    }
  });
});

describe('base skin models: their own collapse kits', () => {
  it('lists a kit only for models, as the model entry\'s collapse clip, with its pieces, heaps and rag', () => {
    for (const skin of WORLD_BASE_SKIN_KITS) {
      const age = WORLD_BASE_SKINS[skin];
      expect(age, skin).toBeDefined();
      expect(MANIFEST[`base.${age}@${skin}`]?.clips['collapse'], skin).toEqual({ kind: 'atlas', ref: baseSkinCollapseSource(skin), durationMs: BASE_COLLAPSE_MS, loop: false });
      const kit = readSheet(baseSkinCollapseSource(skin));
      const m = kit.meta.ageborn as WorldMeta & { kind?: string; skin?: string };
      expect(m.kind).toBe('baseCollapseKit');
      expect(m.skin).toBe(skin);
      expect(kit.animations['piece']).toHaveLength(8);
      expect(kit.animations['heap']).toHaveLength(2);
      expect(kit.animations['rag']).toHaveLength(1);
      expect(kit.animations['rag_team']).toHaveLength(1);
      for (const names of Object.values(kit.animations)) for (const n of names) expect(n.startsWith(`${skin}_kit_`), n).toBe(true);
      expect(pngBytes(`art/bases/skins/${kit.meta.image}`).length, 'kit budget 15 KB').toBeLessThanOrEqual(15 * 1024);
    }
    // a model without its own kit falls back to its age's
    for (const [skin, age] of MODELS) if (!WORLD_BASE_SKIN_KITS.includes(skin)) expect(MANIFEST[`base.${age}@${skin}`]?.clips['collapse']?.ref).toBe(`art/bases/${age}.collapse.json`);
  });
});

// a world sheet stand-in for the view tests (frames are empty textures)
function fakeSheet(meta: Partial<WorldMeta> = {}): WorldSheet {
  const frames = (n: number): Texture[] => Array.from({ length: n }, () => Texture.EMPTY);
  return {
    animations: { body: frames(4), body_team: frames(4), treasury: frames(3), treasury_team: frames(3) },
    luPerUnit: 1,
    meta: { heightLu: 330, widthLu: 180, pxPerLu: 1, mountsLu: WORLD_BASE_MOUNTS_LU.map(([x, y]) => [x, y] as [number, number]), clips: {}, ...meta },
  };
}

const baseDef = (source: string): VisualDef => ({
  kind: 'atlas',
  source,
  anchors: { feet: { x: 0, y: 0 }, head: { x: -90, y: -330 }, muzzle: { x: 0, y: -150 }, hitCenter: { x: -72, y: -148 } },
  heightLu: 330,
  team: { kind: 'mask', maskTextures: ['_team'] },
  clips: {},
  events: { attack: { impactAt: 0.1 } },
});

describe('the world atlas tries a failed sheet again (a dropped fetch on mobile data)', () => {
  it('holds a failure for WORLD_RETRY_MS without fetching, then fetches again; a new match forgets it at once', async () => {
    let now = 1000;
    let fail = true;
    const loads: string[] = [];
    const sheet = fakeSheet({ skin: 'rose_keep' });
    const w = new WorldAtlas(
      (s) => `/x/${s}`,
      async (url) => {
        loads.push(url);
        if (fail) throw new Error('dropped');
        return sheet;
      },
      null,
      () => now,
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const src = 'art/bases/skins/rose_keep.json';
    expect(await w.ensure(src)).toBeNull();
    expect(loads).toHaveLength(1);
    expect(w.isFailed(src)).toBe(true);
    now += WORLD_RETRY_MS - 1;
    expect(await w.ensure(src)).toBeNull();
    expect(loads).toHaveLength(1);
    now += 1;
    fail = false;
    expect(w.isFailed(src)).toBe(false);
    expect(await w.ensure(src)).toBe(sheet);
    expect(loads).toHaveLength(2);
    // a decoration's prop: a new match (forgetFailures) tries it again at once
    const prop = 'art/cosmetics/decorations/fern.json';
    fail = true;
    expect(await w.ensure(prop)).toBeNull();
    fail = false;
    w.forgetFailures();
    expect(w.isFailed(prop)).toBe(false);
    expect(await w.ensure(prop)).toBe(sheet);
    expect(loads).toHaveLength(4);
    warn.mockRestore();
  });

  it('the provider forgets the failures when a match begins (the battle and the VS warm-up)', () => {
    const art = createArtProvider({ warn: () => {} });
    const forget = vi.spyOn(art.atlas.world, 'forgetFailures');
    art.beginMatch({ arena: null, sides: [{ age: 'stone', scene: null, skin: null }, { age: 'stone', scene: null, skin: null }] });
    expect(forget).toHaveBeenCalledTimes(1);
  });
});

describe('base skin models in the lane (lazy, per age, tint stand-in)', () => {
  // a manifest with one test model per age the evolve passes through
  const skinSrc = (id: string): string => `art/bases/skins/${id}.json`;
  const manifest: Record<string, VisualDef> = {
    ...MANIFEST,
    'base.stone': baseDef('art/bases/stone.json'),
    'base.bronze': baseDef('art/bases/bronze.json'),
    'base.medieval': baseDef('art/bases/medieval.json'),
    'base.bronze@test_gold': baseDef(skinSrc('test_gold')),
    'base.medieval@rose_keep': baseDef(skinSrc('rose_keep')),
  };
  const make = (o: { loaded: string[]; skins: Partial<Record<AgeId, string>>; age?: AgeId }) => {
    const art = createArtProvider({ manifest, dpr: 1, warn: () => {} });
    for (const src of ['art/bases/stone.json', 'art/bases/bronze.json', 'art/bases/medieval.json', ...o.loaded]) {
      const skin = /skins\/([a-z_]+)\.json/.exec(src)?.[1];
      art.atlas.world.register(src, fakeSheet(skin ? { skin, rubbleColors: ['#C8A098'], collapseMaterial: 'iron' } : {}));
    }
    const view = art.createBase({ age: o.age ?? 'stone', skins: o.skins, side: 0, teamPreset: 'default' });
    return { art, view: view as AtlasBaseView };
  };
  const evolve = (v: BaseView, age: AgeId): void => {
    v.morphTo(age, 1800);
    for (let t = 0; t < 3200; t += 50) v.update(50);
  };

  it('a Stone base with a Bronze skin shows it after the evolve, and the next age shows its own', () => {
    const { view } = make({ loaded: [skinSrc('test_gold'), skinSrc('rose_keep')], skins: { bronze: 'test_gold', medieval: 'rose_keep' } });
    expect(view).toBeInstanceOf(AtlasBaseView);
    expect(view.sheetSource).toBe('art/bases/stone.json');
    evolve(view, 'bronze');
    expect(view.sheetSource).toBe(skinSrc('test_gold'));
    expect(view.skinModel()).toBe('test_gold');
    evolve(view, 'medieval');
    expect(view.sheetSource).toBe(skinSrc('rose_keep'));
    view.destroy();
  });

  it('loads a model lazily: the tinted standard base stands in, then the model swaps in untinted', () => {
    const { art, view } = make({ loaded: [], skins: { medieval: 'rose_keep' }, age: 'medieval' });
    expect(view.sheetSource).toBe('art/bases/medieval.json');
    view.setSkinTint(BASE_SKINS.rose_keep!.tint);
    expect(view.skinModel()).toBeNull();
    view.update(16);
    expect(view.sheetSource).toBe('art/bases/medieval.json');
    // the sheet arrives
    art.atlas.world.register(skinSrc('rose_keep'), fakeSheet({ skin: 'rose_keep', ambientLu: [{ kind: 'petals', x: -150, y: 200, r: 12, rate: 1 }] }));
    view.update(16);
    expect(view.sheetSource).toBe(skinSrc('rose_keep'));
    expect(view.skinModel()).toBe('rose_keep');
    expect(view.ambientSpots()).toHaveLength(1);
    // the model blooms in over the old body and settles
    for (let t = 0; t < 600; t += 16) view.update(16);
    expect(view.debug.fx).toBeGreaterThanOrEqual(0);
    view.destroy();
  });

  it('an evolve into a skinned age never waits for its model: the standard base assembles, the model follows', () => {
    const { art, view } = make({ loaded: [], skins: { bronze: 'test_gold' } });
    evolve(view, 'bronze');
    expect(view.sheetSource).toBe('art/bases/bronze.json');
    art.atlas.world.register(skinSrc('test_gold'), fakeSheet({ skin: 'test_gold' }));
    view.update(16);
    expect(view.sheetSource).toBe(skinSrc('test_gold'));
    view.destroy();
  });

  it('asks again for a model whose sheet failed (a dropped fetch) once the retry window is over, then swaps it in', async () => {
    const { art, view } = make({ loaded: [], skins: { medieval: 'rose_keep' }, age: 'medieval' });
    const src = skinSrc('rose_keep');
    let fail = true;
    const asks = vi.spyOn(art.atlas.world, 'ensure').mockImplementation((s) => {
      if (s !== src || fail) return Promise.resolve(null);
      const sheet = fakeSheet({ skin: 'rose_keep' });
      art.atlas.world.register(s, sheet);
      return Promise.resolve(sheet);
    });
    const skinAsks = (): number => asks.mock.calls.filter(([s]) => s === src).length;
    view.update(16);
    await new Promise((r) => setTimeout(r, 0));
    expect(skinAsks()).toBe(1);
    // the stand-in stays while the atlas holds the failure: no new ask every frame
    for (let t = 0; t < WORLD_RETRY_MS - 100; t += 50) view.update(50);
    expect(skinAsks()).toBe(1);
    expect(view.sheetSource).toBe('art/bases/medieval.json');
    // the network is back: the next ask after the window loads it and the model blooms in
    fail = false;
    for (let t = 0; t < 200; t += 50) view.update(50);
    expect(skinAsks()).toBe(2);
    await new Promise((r) => setTimeout(r, 0));
    view.update(16);
    expect(view.sheetSource).toBe(src);
    view.destroy();
  });

  it('stops asking after three failed retries (a sheet that is really missing) until the next match', async () => {
    const { art, view } = make({ loaded: [], skins: { medieval: 'rose_keep' }, age: 'medieval' });
    const src = skinSrc('rose_keep');
    const asks = vi.spyOn(art.atlas.world, 'ensure').mockImplementation(() => Promise.resolve(null));
    for (let i = 0; i < 6; i += 1) {
      view.update(16);
      await new Promise((r) => setTimeout(r, 0));
      for (let t = 0; t < WORLD_RETRY_MS + 100; t += 100) view.update(100);
    }
    // the first ask and three retries, 5 s apart; the stand-in stays
    expect(asks.mock.calls.filter(([s]) => s === src)).toHaveLength(4);
    expect(view.sheetSource).toBe('art/bases/medieval.json');
    view.destroy();
  });

  it('collapses a model with its own topple joints, material and rubble colours', () => {
    const topple = [{ x0: -170, x1: -80, y0: 140, dir: 1 as const, delayMs: 0, push: 1, sinkLu: 30 }];
    const p = collapseProfileFor('medieval', { topple, collapseMaterial: 'energy', rubbleColors: ['#C8A098', 'bad'], dustColor: '#C9B2AA' });
    expect(p.topple).toEqual(topple);
    expect(p.material).toBe('energy');
    expect(p.colors.rubble).toEqual([0xc8a098]);
    expect(p.colors.dust).toBe(0xc9b2aa);
    expect(collapseProfileFor('medieval', {})).toBe(collapseProfile('medieval'));
    const { view } = make({ loaded: [skinSrc('rose_keep')], skins: { medieval: 'rose_keep' }, age: 'medieval' });
    view.setCrumble(3);
    view.update(16);
    expect(view.collapseWith({ seed: 7 }).material).toBe('iron');
    view.destroy();
  });

  it('the view ignores the old tint on a model', () => {
    const world = new WorldAtlas(() => '', async () => fakeSheet());
    world.register(skinSrc('rose_keep'), fakeSheet({ skin: 'rose_keep' }));
    const v = new AtlasBaseView({ age: 'medieval', side: 0, teamColor: 0x2f7df6, decor: new PartBaker({ pxPerLu: 1, canvasFactory: () => null }), seed: 1, world, sourceFor: () => skinSrc('rose_keep'), def: baseDef(skinSrc('rose_keep')) });
    v.setSkinTint(0xffb4c6);
    const tinted: number[] = [];
    v.root.children.forEach(function walk(c) {
      if ('tint' in c && typeof (c as { tint: unknown }).tint === 'number' && (c as { tint: number }).tint === 0xffb4c6) tinted.push(1);
      c.children?.forEach(walk);
    });
    expect(tinted).toHaveLength(0);
    v.destroy();
  });
});

describe('a Legendary model stands in its aura (PLAN 2c: Crystal Spire, Nebula Ark, Colossus Lighthouse)', () => {
  const src = 'art/bases/skins/test_legend.json';
  const viewOf = (meta: Partial<WorldMeta>, side: 0 | 1 = 0): AtlasBaseView => {
    const world = new WorldAtlas(() => '', async () => fakeSheet());
    world.register(src, fakeSheet(meta));
    return new AtlasBaseView({ age: 'future', side, teamColor: 0x2f7df6, decor: new PartBaker({ pxPerLu: 1, canvasFactory: () => null }), seed: 1, world, sourceFor: () => src, def: baseDef(src) });
  };
  const auraOf = (v: AtlasBaseView): Container => (v as unknown as { aura: Container }).aura;

  it('shows only for a Legendary model: behind the body, still under Reduce motion, dimmer as it crumbles, breathing otherwise', () => {
    const plain = viewOf({ skin: 'test_plain' });
    plain.update(16);
    expect(auraOf(plain).visible).toBe(false);
    plain.destroy();
    const v = viewOf({ skin: 'test_legend', aura: 'legendary' });
    v.setMotion({ reduce: true, lite: false });
    v.update(16);
    const a = auraOf(v);
    expect(a.visible).toBe(true);
    // behind the body: the root's second child, after the contact shadow
    expect(v.root.getChildIndex(a)).toBe(1);
    const whole = a.alpha;
    expect(whole).toBeGreaterThan(0);
    v.update(700);
    expect(a.alpha).toBeCloseTo(whole, 6);
    v.setCrumble(3);
    v.update(16);
    expect(a.alpha).toBeLessThan(whole);
    v.setMotion({ reduce: false, lite: false });
    const seen = new Set<number>();
    for (let i = 0; i < 12; i++) {
      v.update(200);
      seen.add(Math.round(a.alpha * 1000));
    }
    expect(seen.size).toBeGreaterThan(1);
    v.destroy();
  });

  it("wears a placed aura round its spot (`auraLu`: Colossus Lighthouse's torch): round, mirrored for side 1, flickering", () => {
    for (const side of [0, 1] as const) {
      const v = viewOf({ skin: 'test_torch', aura: 'legendary', auraLu: { x: -110, y: 320, r: 46 } }, side);
      v.setMotion({ reduce: true, lite: false });
      v.update(16);
      const a = auraOf(v);
      expect(a.visible).toBe(true);
      expect(a.position.x).toBeCloseTo(side === 0 ? -110 : 110, 6);
      expect(a.position.y).toBeCloseTo(-320, 6);
      // a round halo (the body aura is an upright ellipse)
      expect(a.scale.x).toBeCloseTo(a.scale.y, 6);
      const still = a.alpha;
      v.update(500);
      expect(a.alpha).toBeCloseTo(still, 6);
      v.setMotion({ reduce: false, lite: false });
      const seen = new Set<number>();
      for (let i = 0; i < 10; i++) {
        v.update(60);
        seen.add(Math.round(a.alpha * 1000));
      }
      expect(seen.size).toBeGreaterThan(3);
      v.destroy();
    }
    // the sheets: a placed aura sits on a Legendary aura's model, over the base; the screens' spot in the base
    // picture (baseSkinAuraSpot) is measured from it and the portrait's framing; no spot for the others
    for (const [skin] of MODELS) {
      const sheet = readSheet(baseSkinSheetSource(skin));
      const m = sheet.meta.ageborn;
      if (!m.auraLu) {
        expect(baseSkinAuraSpot(skin), skin).toBeNull();
        continue;
      }
      const want = basePortraitSpot(sheet, m.auraLu)!;
      const spot = baseSkinAuraSpot(skin)!;
      expect(spot, skin).not.toBeNull();
      for (const k of ['x', 'y', 'r'] as const) expect(Math.abs(spot[k] - want[k]), `${skin} ${k} (${want[k].toFixed(3)})`).toBeLessThanOrEqual(0.005);
      expect(m.aura, skin).toBe('legendary');
      expect(m.auraLu.x).toBeGreaterThan(-200);
      expect(m.auraLu.x).toBeLessThan(20);
      expect(m.auraLu.y).toBeGreaterThan(0);
      expect(m.auraLu.y).toBeLessThan(360);
      expect(m.auraLu.r).toBeGreaterThan(10);
    }
  });

  it('lists exactly the models whose sheets wear the aura, for the screens (WORLD_BASE_SKIN_AURA)', () => {
    const worn = MODELS.filter(([skin]) => readSheet(baseSkinSheetSource(skin)).meta.ageborn.aura === 'legendary').map(([skin]) => skin);
    expect([...WORLD_BASE_SKIN_AURA].sort()).toEqual(worn.sort());
    // Legendary skins only
    for (const skin of WORLD_BASE_SKIN_AURA) {
      const item = content.cosmetics.collections.items.find((x) => x.collection === 'baseSkin' && x.id === skin);
      const troop = (content.skins as Readonly<Record<string, { rarity: string } | undefined>>)[skin];
      expect(item?.rarity ?? troop?.rarity, skin).toBe('legendary');
    }
  });
});

describe('prop loops: the base contract\'s generic `prop` clip (round 3)', () => {
  it('lists each model\'s loops in the manifest as clips, equal to its sheet\'s props, within the contract', () => {
    const withProps = MODELS.filter(([skin]) => (readSheet(baseSkinSheetSource(skin)).meta.ageborn.props ?? []).length > 0).map(([skin]) => skin);
    expect(withProps.sort()).toEqual(Object.keys(WORLD_BASE_SKIN_PROPS).sort());
    // the round-2 leftovers: Crystal Spire's shards orbit, Nebula Ark's nebula swirls
    expect(WORLD_BASE_SKIN_PROPS['crystal_spire']?.length).toBeGreaterThan(0);
    expect(WORLD_BASE_SKIN_PROPS['nebula_ark']?.length).toBeGreaterThan(0);
    for (const [skin, loops] of Object.entries(WORLD_BASE_SKIN_PROPS)) {
      const age = WORLD_BASE_SKINS[skin]!;
      const s = readSheet(baseSkinSheetSource(skin));
      const props = s.meta.ageborn.props ?? [];
      expect(props.map((q) => q.clip), skin).toEqual(loops.map((l) => l.clip));
      props.forEach((q, i) => {
        const frames = s.animations[q.clip] ?? [];
        expect(frames.length, q.clip).toBeGreaterThanOrEqual(4);
        // a team twin for every step (an empty 1 x 1 frame where the loop has no team parts)
        expect(s.animations[`${q.clip}_team`]?.length, q.clip).toBe(frames.length);
        const clip = s.meta.ageborn.clips[q.clip]!;
        expect(clip.loop, q.clip).toBe(true);
        expect((clip.durationsMs ?? []).reduce((a, b) => a + b, 0), q.clip).toBe(loops[i]!.loopMs);
        expect(0 <= q.crumbleMin && q.crumbleMin <= q.crumbleMax && q.crumbleMax <= 3, q.clip).toBe(true);
        expect(q.holdFrame >= 0 && q.holdFrame < frames.length, q.clip).toBe(true);
        expect(['front', 'back']).toContain(q.z);
        // its anchor stands over the base (within the footprint, below the top band)
        expect(q.anchorLu[0], q.clip).toBeGreaterThan(-200);
        expect(q.anchorLu[0], q.clip).toBeLessThan(20);
        expect(q.anchorLu[1], q.clip).toBeGreaterThan(0);
        expect(q.anchorLu[1], q.clip).toBeLessThan(360);
        expect(MANIFEST[`base.${age}@${skin}`]?.clips[`prop.${q.clip}`], q.clip).toEqual({ kind: 'atlas', ref: q.clip, durationMs: loops[i]!.loopMs, loop: true });
      });
    }
  });

  const loopTex = (): Texture => new Texture({ orig: new Rectangle(0, 0, 30, 30), defaultAnchor: { x: 0.5, y: 0.9 } });
  const src = 'art/bases/skins/test_props.json';
  const propSheet = (): WorldSheet => {
    const s = fakeSheet({
      skin: 'test_props',
      props: [
        { clip: 'spin', crumbleMin: 0, crumbleMax: 2, z: 'front', holdFrame: 2, anchorLu: [-90, 300] },
        { clip: 'sway', crumbleMin: 1, crumbleMax: 3, z: 'back', holdFrame: 0, anchorLu: [-120, 100], alpha: 0.9 },
      ],
      clips: { spin: { durationsMs: [100, 100, 100, 100], loop: true }, sway: { durationsMs: [150, 150, 150, 150], loop: true } },
    });
    const four = (): Texture[] => [loopTex(), loopTex(), loopTex(), loopTex()];
    return { ...s, animations: { ...s.animations, spin: four(), spin_team: four(), sway: four(), sway_team: four() } };
  };
  interface PropPair {
    c: Container;
    base: { texture: Texture };
  }
  const viewOf = (sheet: WorldSheet, seed = 3): AtlasBaseView => {
    const world = new WorldAtlas(() => '', async () => fakeSheet());
    world.register(src, sheet);
    return new AtlasBaseView({ age: 'future', side: 0, teamColor: 0x2f7df6, decor: new PartBaker({ pxPerLu: 1, canvasFactory: () => null }), seed, world, sourceFor: () => src, def: baseDef(src) });
  };
  const pairsOf = (v: AtlasBaseView) => v as unknown as { backProps: PropPair[]; frontProps: PropPair[]; bodyPair: PropPair };

  it('plays each loop by the view\'s clock from a seeded phase, in its crumble range, held under Reduce motion', () => {
    const sheet = propSheet();
    const v = viewOf(sheet);
    v.update(16);
    const { backProps, frontProps, bodyPair } = pairsOf(v);
    expect(backProps).toHaveLength(1);
    expect(frontProps).toHaveLength(1);
    // back loops behind the body, front loops over it; a loop's opacity from its meta
    const art = bodyPair.c.parent!;
    expect(art.getChildIndex(backProps[0]!.c)).toBeLessThan(art.getChildIndex(bodyPair.c));
    expect(art.getChildIndex(frontProps[0]!.c)).toBeGreaterThan(art.getChildIndex(bodyPair.c));
    expect(backProps[0]!.c.alpha).toBeCloseTo(0.9, 6);
    // crumble 0: the spin shows, the sway (stages 1-3) does not
    expect(frontProps[0]!.c.visible).toBe(true);
    expect(backProps[0]!.c.visible).toBe(false);
    const seen = new Set<Texture>();
    for (let i = 0; i < 8; i++) {
      v.update(100);
      seen.add(frontProps[0]!.base.texture);
    }
    expect(seen.size).toBe(4);
    // Reduce motion holds the rest step
    v.setMotion({ reduce: true, lite: false });
    v.update(100);
    expect(frontProps[0]!.base.texture).toBe(sheet.animations['spin']![2]);
    v.update(250);
    expect(frontProps[0]!.base.texture).toBe(sheet.animations['spin']![2]);
    // stage 3: the spin is gone, the sway shows
    v.setCrumble(3);
    v.update(16);
    expect(frontProps[0]!.c.visible).toBe(false);
    expect(backProps[0]!.c.visible).toBe(true);
    v.destroy();
    // the phase comes from the view's seed: bases with other seeds turn out of step
    const steps = new Set<Texture>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const w = viewOf(sheet, seed);
      w.update(16);
      steps.add(pairsOf(w).frontProps[0]!.base.texture);
      w.destroy();
    }
    expect(steps.size).toBeGreaterThan(1);
  });

  it('carries the loops showing into the collapse: they ride their pieces down and fade', () => {
    const v = viewOf(propSheet());
    v.setCrumble(1);
    v.update(16);
    v.collapseWith({ seed: 5 });
    const cv = v.collapseView!;
    const pieces = (cv as unknown as { propPieces: { c: Container }[] }).propPieces;
    let t = 0;
    while (!cv.broken && t < 4000) {
      v.update(16);
      t += 16;
    }
    expect(cv.broken).toBe(true);
    v.update(16);
    // both loops (crumble 1 shows the spin and the sway) are drawn by the collapse now
    expect(pieces).toHaveLength(2);
    expect(pieces.every((q) => q.c.visible && q.c.alpha > 0)).toBe(true);
    for (let i = 0; i < 90; i++) v.update(16);
    expect(pieces.every((q) => !q.c.visible || q.c.alpha === 0)).toBe(true);
    v.destroy();
  });

  it('draws the loops at their rest step in the menu portraits, back ones behind the back flag', () => {
    const json = {
      animations: { body: ['b_00'], flagA: ['fa_00'], flagB: ['fb_00'], spin: ['s_00', 's_01', 's_02'], back: ['k_00', 'k_01'], late: ['l_00'] },
      meta: {
        image: 'x.png',
        ageborn: {
          kind: 'base' as const,
          flags: [{ clip: 'flagA', z: 'front' as const }, { clip: 'flagB', z: 'back' as const }],
          props: [
            { clip: 'spin', z: 'front' as const, crumbleMin: 0, holdFrame: 1 },
            { clip: 'back', z: 'back' as const, crumbleMin: 0, holdFrame: 0 },
            { clip: 'late', z: 'front' as const, crumbleMin: 2, holdFrame: 0 },
          ],
        },
      },
    };
    expect(worldPortraitFrames(json)).toEqual(['k_00', 'fb_00', 'b_00', 's_01', 'fa_00']);
  });

  it('gives Crystal Spire\'s and Nebula Ark\'s menu pictures their own life (glints, sparks, wisps), still under Reduce motion', () => {
    for (const id of ['crystal_spire', 'nebula_ark']) {
      const live = cosmeticSvg(`baseSkin.${id}`, { layer: 'fx' })!;
      expect(live, id).toMatch(/^<svg/);
      expect(live, id).toContain('<animateMotion');
      const still = cosmeticSvg(`baseSkin.${id}`, { layer: 'fx', animate: false })!;
      expect(still, id).not.toContain('<animate');
      expect(still.length, id).toBeGreaterThan(100);
    }
    // the tint swatch stays the stand-in's own
    expect(cosmeticSvg('baseSkin.crystal_spire', { layer: 'tint' })).toBeNull();
  });
});

describe('the dressing with a skin model', () => {
  const look = { baseSkins: { medieval: 'baseSkin.rose_keep' }, decorations: [] };
  const modelBase = (model: string | null, spots: { kind: string; x: number; y: number; r: number; rate: number }[]) => {
    const b = fakeBase() as BaseView & { tints: (number | null)[]; skinModel: () => string | null; ambientSpots: () => typeof spots };
    b.skinModel = () => model;
    b.ambientSpots = () => spots;
    return b;
  };

  it('turns the field of motes off and starts the model\'s own ambient from its spots', () => {
    const base = modelBase('rose_keep', [{ kind: 'petals', x: -150, y: 200, r: 10, rate: 1 }]);
    const d = new BaseDressing({ age: 'medieval', side: 0, look, team: 0x2f7df6, base });
    for (let i = 0; i < 4; i += 1) d.update(50);
    const motes = motesOf(d);
    expect(motes.length).toBeGreaterThan(0);
    expect(motes.length).toBeLessThanOrEqual(10);
    // every mote starts around the spot (it falls from there)
    for (const m of motes) {
      expect(m.position.x).toBeGreaterThan(-175);
      expect(m.position.x).toBeLessThan(-125);
      expect(-m.position.y).toBeLessThan(215);
    }
    d.destroy();
  });

  it('a troop-system model (Crystal Spire: no cosmetic key) starts its own ambient too, in its own colour', () => {
    const base = modelBase('crystal_spire', [{ kind: 'glints', x: -90, y: 260, r: 10, rate: 1, color: '#F4EEFF' } as never]);
    const d = new BaseDressing({ age: 'future', side: 0, look: { baseSkins: {}, decorations: [] }, team: 0x2f7df6, base });
    for (let i = 0; i < 4; i += 1) d.update(50);
    const motes = motesOf(d);
    expect(motes.length).toBeGreaterThan(0);
    for (const m of motes) expect(m.position.x).toBeLessThan(-75);
    d.destroy();
  });

  it('mist, smoke, steam and smoke rings drift as soft puffs that swell as they rise', () => {
    for (const kind of ['mist', 'smoke', 'steam', 'rings']) {
      const base = modelBase('snowy_keep', [{ kind, x: -70, y: 290, r: 4, rate: 1 }]);
      const d = new BaseDressing({ age: 'medieval', side: 0, look, team: 0x2f7df6, base });
      d.update(16);
      const m = motesOf(d)[0]!;
      const s0 = m.scale.x;
      const y0 = -m.position.y;
      for (let i = 0; i < 20; i += 1) d.update(50);
      expect(m.destroyed || m.scale.x > s0, kind).toBe(true);
      // smoke rings (the Wyrm-Coil Keep's dragon) rise from the nostrils
      if (kind === 'rings' && !m.destroyed) expect(-m.position.y, kind).toBeGreaterThan(y0);
      d.destroy();
    }
  });

  it('draws every ambient mote with normal blending (no batch breaks between them), embers and glints too', () => {
    // Colossus Lighthouse's ambient: gulls, torch smoke, embers and sea glints
    const base = modelBase('colossus_lighthouse', [
      { kind: 'birds', x: -100, y: 300, r: 70, rate: 0.7, color: '#F4F4F0' } as never,
      { kind: 'smoke', x: -115, y: 330, r: 4, rate: 0.6 },
      { kind: 'embers', x: -115, y: 325, r: 5, rate: 0.7 },
      { kind: 'glints', x: -170, y: 3, r: 26, rate: 0.6 },
    ]);
    const d = new BaseDressing({ age: 'bronze', side: 0, look, team: 0x2f7df6, base });
    for (let i = 0; i < 6; i += 1) d.update(50);
    const motes = motesOf(d);
    expect(motes.length).toBeGreaterThan(0);
    for (const m of motes) expect(m.blendMode).not.toBe('add');
    d.destroy();
  });

  it('keeps the old tint and field of motes while the model is still loading', () => {
    const base = modelBase(null, []);
    const d = new BaseDressing({ age: 'medieval', side: 0, look, team: 0x2f7df6, base });
    d.update(50);
    expect(base.tints).toEqual([ROSE]);
    expect(motesOf(d)).toHaveLength(14);
    d.destroy();
  });
});

describe('the Legendary base flag glints in the lane too (custom-c-lane-flag-glint)', () => {
  it('sweeps from x -8 to 86 over the first 30% of a 5 s loop, then rests, as in Customize', () => {
    expect(GLINT_LOOP_MS).toBe(5000);
    expect(glintOffset(0)).toBe(-8);
    expect(glintOffset(750)).toBeCloseTo(39, 6);
    expect(glintOffset(1499)).toBeCloseTo(86, 0);
    expect(glintOffset(1500)).toBeNull();
    expect(glintOffset(4999)).toBeNull();
    expect(glintOffset(5000)).toBe(-8);
    // side 1 runs half a loop later, so two Legendary flags never flash together
    expect(glintOffset(0 + GLINT_LOOP_MS / 2)).toBeNull();
  });

  it('glints the Legendary flags only: Wyvern, Phoenix and the World Compass', () => {
    const legendary = [...content.cosmetics.collections.items.filter((x) => x.collection === 'baseFlag').map((x) => x.id)].filter((id) => baseFlagDesign(id)?.tier === 'legendary').sort();
    expect(legendary).toEqual(['phoenix', 'world_compass', 'wyvern']);
  });
});
