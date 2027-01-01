/**
 * The measured held screen of a hardlight Cover card (`hardlightScreens.ts`, REVIEW-D3V 4) against the card's sheets:
 * every frame the switched-off troop can show is in the table, the atlas view's drawn extent of each (at both densities)
 * picks a frame with that face and no other face comes near it, the polygons lie on the frame within the dead glass's
 * caps, and the sheets carry no muzzle of their own (so the overlay can read the body's place from `aimNow` less the
 * manifest's muzzle).
 */
import { describe, expect, it } from 'vitest';
import { GLASS_MAX_PARTS, GLASS_MAX_POINTS } from '@/visuals/effects/signatureRecipes';
import { HARDLIGHT_SCREEN_FRAMES, type ScreenFrame } from '../hardlightScreens';
import { SCREEN_MATCH_LU, screenFrameOf } from '../signatureFeel';

const SHEETS = import.meta.glob<string>('/public/art/units/future/barrier_trooper{,.x,.sig3.x}{,.hd}.json', { query: '?raw', import: 'default', eager: true });
const CARD = 'barrier_trooper';
/**
 * The clips a switched-off Barrier Trooper can show: it stands, walks, stands in its guard loop in melee contact (`ready`,
 * the atlas view's `READY_CLIP` in place of the idle), swings, flinches (and loops its flinch stunned), locks.
 */
const CLIPS = ['idle', 'walk', 'ready', 'attack', 'attack_b', 'attack_c', 'hit', 'shield_lock'];

interface SheetJson {
  frames: Record<string, { spriteSourceSize: { x: number; y: number; w: number; h: number }; sourceSize: { w: number; h: number }; anchor: { x: number; y: number } }>;
  animations: Record<string, string[]>;
  meta: { ageborn: { pxPerLu: number; clips?: Record<string, { muzzle?: unknown; aimDeg?: unknown; release?: unknown; anchorsLu?: Record<string, unknown> }> } };
}

function sheets(hd: boolean): SheetJson[] {
  return ['', '.x', '.sig3.x'].map((s) => {
    const raw = SHEETS[`/public/art/units/future/${CARD}${s}${hd ? '.hd' : ''}.json`];
    if (!raw) throw new Error(`missing sheet ${CARD}${s}${hd ? '.hd' : ''}`);
    return JSON.parse(raw) as SheetJson;
  });
}

/** Every frame name the clips play, in order, once, with the sheet that holds it. */
function clipFrames(list: SheetJson[]): { name: string; sheet: SheetJson }[] {
  const out: { name: string; sheet: SheetJson }[] = [];
  for (const clip of CLIPS) {
    for (const sh of list) {
      for (const name of sh.animations[clip] ?? []) {
        if (out.some((o) => o.name === name)) continue;
        const holder = list.find((l) => l.frames[name]);
        if (!holder) throw new Error(`frame ${name} is in no sheet`);
        out.push({ name, sheet: holder });
      }
    }
  }
  return out;
}

/** The atlas view's `extentLu()` for a frame: its trim from its anchor, in lu. */
function extentOf(sh: SheetJson, name: string): { front: number; back: number; top: number } {
  const f = sh.frames[name];
  if (!f) throw new Error(name);
  const k = 1 / sh.meta.ageborn.pxPerLu;
  const ax = f.anchor.x * f.sourceSize.w;
  const ay = f.anchor.y * f.sourceSize.h;
  const s = f.spriteSourceSize;
  return { front: (s.x + s.w - ax) * k, back: (ax - s.x) * k, top: (ay - s.y) * k };
}

const table = HARDLIGHT_SCREEN_FRAMES[CARD] as readonly ScreenFrame[];
const named = (name: string): ScreenFrame | undefined => table.find((f) => `${CARD}_${f.f}` === name);
const rectGap = (a: ScreenFrame, b: ScreenFrame): number => Math.max(...[0, 1, 2, 3].map((i) => Math.abs((a.r[i] ?? 0) - (b.r[i] ?? 0))));

describe('the hardlight Cover held screen (REVIEW-D3V 4)', () => {
  it('has every frame of the clips a switched-off troop shows, matched by its drawn extent at both densities', () => {
    for (const hd of [true, false]) {
      const list = sheets(hd);
      const frames = clipFrames(list);
      expect(frames.length).toBeGreaterThan(40);
      for (const { name, sheet } of frames) {
        const ext = extentOf(sheet, name);
        const got = screenFrameOf(CARD, ext);
        expect(got, `${name} (${hd ? 'hd' : '1x'})`).toBeDefined();
        // its own row, or (a drawing the table keeps once: a walk's two contacts, the lock's two holds) one with its face
        const own = named(name) ?? (screenFrameOf(CARD, extentOf(sheets(true).find((l) => l.frames[name]) as SheetJson, name)) as ScreenFrame);
        expect(rectGap(got as ScreenFrame, own), `${name} (${hd ? 'hd' : '1x'}) picks ${got?.f}`).toBeLessThanOrEqual(1);
        if (hd && named(name)) {
          for (const i of [0, 1, 2] as const) expect(Math.abs((own.e[i] ?? 0) - [ext.front, ext.back, ext.top][i]!), name).toBeLessThan(0.06);
        }
      }
    }
  });

  it('keeps every frame nearer to its own face than to any other drawing, by a clear margin, at both densities', () => {
    // the view's trims at 1x round to 0.41 lu, so two drawings may lie closer than that in extent (main's idle_v3 put
    // idle_05 0.5 lu from hit_03); what the match needs is that the extent each sheet really reports lands within
    // `SCREEN_MATCH_LU` of a row with its face and well clear of every row with another face
    for (const hd of [true, false]) {
      for (const { name, sheet } of clipFrames(sheets(hd))) {
        const ext = extentOf(sheet, name);
        const own = named(name) ?? (screenFrameOf(CARD, extentOf(sheets(true).find((l) => l.frames[name]) as SheetJson, name)) as ScreenFrame);
        let near = Infinity;
        let other = Infinity;
        for (const f of table) {
          const d = Math.max(Math.abs(f.e[0] - ext.front), Math.abs(f.e[1] - ext.back), Math.abs(f.e[2] - ext.top));
          if (rectGap(f, own) <= 1) near = Math.min(near, d);
          else other = Math.min(other, d);
        }
        expect(near, `${name} (${hd ? 'hd' : '1x'})`).toBeLessThanOrEqual(SCREEN_MATCH_LU);
        expect(other - near, `${name} (${hd ? 'hd' : '1x'})`).toBeGreaterThanOrEqual(0.3);
      }
    }
  });

  it('draws each face as polygons on its frame, with a rect around them', () => {
    for (const f of table) {
      expect(f.p.length, f.f).toBeGreaterThanOrEqual(1);
      // the dead glass draws every part (`HardlightGlassFx` reads at most these)
      expect(f.p.length, f.f).toBeLessThanOrEqual(GLASS_MAX_PARTS);
      for (const p of f.p) {
        expect(p.length % 2, f.f).toBe(0);
        expect(p.length, f.f).toBeGreaterThanOrEqual(6);
        expect(p.length / 2, f.f).toBeLessThanOrEqual(GLASS_MAX_POINTS);
        let area = 0;
        for (let i = 0; i < p.length; i += 2) {
          const x = p[i] as number;
          const y = p[i + 1] as number;
          expect(x, f.f).toBeGreaterThanOrEqual(-f.e[1] - 1.5);
          expect(x, f.f).toBeLessThanOrEqual(f.e[0] + 1.5);
          expect(y, f.f).toBeGreaterThanOrEqual(-1.5);
          expect(y, f.f).toBeLessThanOrEqual(f.e[2] + 1.5);
          const nx = p[(i + 2) % p.length] as number;
          const ny = p[(i + 3) % p.length] as number;
          area += x * ny - nx * y;
        }
        expect(Math.abs(area) / 2, f.f).toBeGreaterThan(4);
      }
      // the rect is the glass's: it holds every corner of the face's own parts (the first, and any part of the face)
      const [cx, cy, w, h, lean] = f.r;
      const t = (lean * Math.PI) / 180;
      for (let i = 0; i < (f.p[0]?.length ?? 0); i += 2) {
        const dx = (f.p[0]?.[i] ?? 0) - cx;
        const dy = -((f.p[0]?.[i + 1] ?? 0) - cy);
        const u = dx * Math.cos(t) + dy * Math.sin(t);
        const v = -dx * Math.sin(t) + dy * Math.cos(t);
        expect(Math.abs(u), f.f).toBeLessThanOrEqual(w / 2 + 0.15);
        expect(Math.abs(v), f.f).toBeLessThanOrEqual(h / 2 + 0.15);
      }
    }
  });

  it('carries no muzzle of its own in any sheet (the body offset reads the manifest muzzle back out of aimNow)', () => {
    for (const hd of [true, false]) {
      for (const sh of sheets(hd)) {
        for (const [clip, meta] of Object.entries(sh.meta.ageborn.clips ?? {})) {
          expect(meta.muzzle, clip).toBeUndefined();
          expect(meta.aimDeg, clip).toBeUndefined();
          expect(meta.release, clip).toBeUndefined();
          expect(meta.anchorsLu?.['muzzle'], clip).toBeUndefined();
          expect(meta.anchorsLu?.['beam'], clip).toBeUndefined();
        }
      }
    }
  });
});
