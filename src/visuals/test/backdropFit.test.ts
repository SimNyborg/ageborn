/**
 * The far and mid strips fit the band under the HUD (owner item 56): a strip whose skyline would reach under the battle
 * HUD's top band shrinks toward the lane's back edge, so a landmark can stand tall on a desktop and still clear the HUD
 * on a phone, while what stands on the near bank stays where the lane meets it. Every installed scene is checked on the
 * phone sizes at the camera's whole zoom range, with the HUD insets the battle HUD measures there.
 */
import { describe, expect, it } from 'vitest';
import { BACK_PARALLAX, bandFit, HUD_CLEAR_LU, LANE_EDGE_LU, LAYER_CONTENT_LU, PARALLAX, placeLayer } from '../adapters/procedural/backdropView';
import { parseScene, SCENE_ART, sceneDir, type SceneLayer } from '../backdrops/scenes';
import { WORLD } from '../style';
import { screenLayout } from '@/render/layout';
import { CAMERA } from '@/render/camera';
import type { AgeId } from '@/contracts/ids';

const LAYERS_JSON = import.meta.glob('/public/art/backdrops/**/layers.json', { import: 'default', eager: true }) as Record<string, unknown>;

/**
 * The battle HUD's insets (CSS px: the top band with the minimap strip, the tray, and the war bar's drawn bottom with
 * its base medallions and ink rings) as the HUD measures them on phones (POLISH job 12, eded276's HUD).
 */
const PHONES = [
  { w: 844, h: 390, insets: { top: 69, bottom: 88, bar: 75 } },
  { w: 812, h: 375, insets: { top: 69, bottom: 88, bar: 75 } },
];
/** The same on a 1280 × 720 desktop. */
const DESKTOP = { top: 96, bottom: 128, bar: 102 };
/** Every screen a skyline must clear and no tagged landmark may hide on: the phones, and desktops since they show 1,200 lu (item 38). */
const SCREENS = [...PHONES, { w: 1280, h: 720, insets: DESKTOP }, { w: 1920, h: 1080, insets: DESKTOP }];
/** The least clearance (lu) REVIEW accepts between a skyline and the war bar's drawn bottom (City Skyline round 1). */
const MIN_CLEAR_LU = 8;
const ZOOMS = [CAMERA.zoomMin, 1, CAMERA.zoomMax];

/** The world heights (lu above the ground line) a camera shows above the ground and covers with the HUD's top band. */
function view(w: number, h: number, insets: { top: number; bottom: number; bar?: number } | null, zoom: number): { above: number; hud: number } {
  const L = screenLayout(w, h, insets);
  const s = L.scale * zoom;
  return { above: L.groundY / s, hud: L.hudEdge / s };
}

/** A strip's skyline after the runtime's fit (`ProceduralBackdropView.placement`): lu above the ground line. */
function fittedTop(top: number, above: number, hud: number): { top: number; k: number } {
  const at = placeLayer({ x0: -260, width: 1720 }, 0.55, 0, 900, bandFit(top, above - hud - HUD_CLEAR_LU), -LANE_EDGE_LU);
  // world y = oy + local y × scaleY (y down): the skyline's local y is -top
  return { top: -(at.oy - top * at.scaleY), k: at.scaleY };
}

describe('the far and mid strips fit under the HUD (backdropView bandFit)', () => {
  it('scales a tall strip toward the lane edge so its skyline lands on the band, and leaves one that fits alone', () => {
    expect(bandFit(180, 230)).toBeGreaterThanOrEqual(1);
    expect(bandFit(LANE_EDGE_LU, 100)).toBe(1);
    const k = bandFit(300, 200);
    expect(LANE_EDGE_LU + (300 - LANE_EDGE_LU) * k).toBeCloseTo(200, 6);
    const at = placeLayer({ x0: -260, width: 1720 }, 0.55, 0, 900, k, -LANE_EDGE_LU);
    // a point on the lane's back edge stays there; the skyline comes down to the band
    expect(at.oy + -LANE_EDGE_LU * at.scaleY).toBeCloseTo(-LANE_EDGE_LU, 6);
    expect(at.oy + -300 * at.scaleY).toBeCloseTo(-200, 6);
    // the old placement (no anchor) is unchanged: identity at fit 1
    const id = placeLayer({ x0: -260, width: 1720 }, 0.55, 0, 900, 1);
    expect(id.oy).toBe(0);
    expect(id.scaleY).toBe(1);
  });

  it('every installed scene states the skyline of its far and mid strips', () => {
    for (const [age, scenes] of Object.entries(SCENE_ART)) {
      for (const [scene, format] of Object.entries(scenes ?? {})) {
        if (format !== 2) continue;
        const json = LAYERS_JSON[`/public/${sceneDir(age as AgeId, scene)}layers.json`];
        const data = parseScene(json, age as AgeId, scene);
        for (const l of ['far', 'mid'] as SceneLayer[]) {
          if (!data?.layers[l]) continue;
          expect(data.layers[l]?.top, `${age}.${scene} ${l} top`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("no scene's skyline comes within 8 lu of the war bar, at any zoom (REVIEW, item 56)", () => {
    const bad: string[] = [];
    for (const [age, scenes] of Object.entries(SCENE_ART)) {
      for (const [scene, format] of Object.entries(scenes ?? {})) {
        if (format !== 2) continue;
        const data = parseScene(LAYERS_JSON[`/public/${sceneDir(age as AgeId, scene)}layers.json`], age as AgeId, scene);
        for (const l of ['far', 'mid'] as SceneLayer[]) {
          if (!data?.layers[l]) continue;
          const top = data.layers[l]?.top ?? LAYER_CONTENT_LU[l];
          for (const p of SCREENS) {
            for (const z of ZOOMS) {
              const v = view(p.w, p.h, p.insets, z);
              const f = fittedTop(top, v.above, v.hud);
              if (f.top > v.above - v.hud - MIN_CLEAR_LU + 0.01) bad.push(`${age}.${scene} ${l} at ${p.w}x${p.h} zoom ${z}: skyline ${f.top.toFixed(1)} lu, war bar ${(v.above - v.hud).toFixed(1)} (k ${f.k.toFixed(2)})`);
            }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('keeps a desktop at full size wherever the skyline clears its HUD band, and a default far strip within 4% of it', () => {
    const v = view(1280, 720, DESKTOP, 1);
    expect(fittedTop(250, v.above, v.hud).k).toBe(1);
    expect(fittedTop(320, v.above, v.hud).k).toBe(1);
    expect(fittedTop(330, v.above, v.hud).k).toBeGreaterThan(0.96);
  });
});

/**
 * The fit's guard (REVIEW, owner item 56): the fit scales and pans the far strip against the mid strip, so a piece
 * composed beside a landmark of a farther strip can end up in front of it on a phone (the Siege's wooden horse slid
 * behind the ram's shed). A scene's builder tags its landmarks and the nearer pieces composed beside them
 * (`Stage.mark`: layers.json `marks`, screen boxes in strip lu); no tagged landmark may lose more than a small share of
 * its visible box behind a nearer strip's tagged piece, at either phone size, at the left base, mid lane and right base, at
 * the camera's default zoom (zoomed out the fit eases toward 1; a nearer piece may then cover part of a far one, as a
 * nearer thing does).
 */
type Box = [number, number, number, number];
interface Mark {
  id: string;
  role: string;
  box: Box;
}
type Strip = 'back' | 'far' | 'mid';
const FRAME = { x0: -260, width: 1720 };
const NEARER: [Strip, Strip][] = [['back', 'far'], ['back', 'mid'], ['far', 'mid']];
/** The share of a landmark's visible box a nearer piece may cover. */
const COVER_LIMIT = 0.12;
/**
 * Covers looked at and accepted (push 5 of BATTLE-FRAME, at 1440 x 900): on a desktop, scrolled all the way to the right
 * base, the far bridge's one visible pylon (9 lu wide) passes behind the water tower; the deck still shows on both sides.
 */
const ACCEPTED = /^modern\.classic: bridge \(far\) behind tank tower \(mid\) at 1920x1080 zoom 1 left 980:/;

function marksOf(json: unknown, l: Strip): Mark[] {
  const m = (json as Record<string, { marks?: unknown } | undefined> | undefined)?.[l]?.marks;
  return Array.isArray(m) ? (m as Mark[]) : [];
}

type Placed = ReturnType<typeof placeLayer>;

/** The strips' placements for one camera, as `ProceduralBackdropView.placement` makes them (both halves one scene). */
function placements(tops: Record<'far' | 'mid', number>, left: number, width: number, above: number, hud: number): Record<Strip, Placed> {
  const band = above - hud - HUD_CLEAR_LU;
  const fFar = bandFit(tops.far, band);
  const fitBack = (above * 0.92) / LAYER_CONTENT_LU.back;
  const kFar = Math.min(1, fFar);
  return {
    back: kFar < Math.min(1, fitBack) ? placeLayer(FRAME, BACK_PARALLAX, left, width, kFar, -LANE_EDGE_LU) : placeLayer(FRAME, BACK_PARALLAX, left, width, fitBack),
    far: placeLayer(FRAME, PARALLAX.far, left, width, fFar, -LANE_EDGE_LU),
    mid: placeLayer(FRAME, PARALLAX.mid, left, width, bandFit(tops.mid, band), -LANE_EDGE_LU),
  };
}

function placed(b: Box, p: Placed): Box {
  return [p.offset + b[0] * p.stretch, p.oy + b[1] * p.scaleY, p.offset + b[2] * p.stretch, p.oy + b[3] * p.scaleY];
}

/** The share of `a`'s part inside the view [left, left + width] that `b` covers (0 when `a` is out of view). */
function coverShare(a: Box, b: Box, left: number, width: number): number {
  const ax0 = Math.max(a[0], left);
  const ax1 = Math.min(a[2], left + width);
  if (ax1 <= ax0) return 0;
  const area = (ax1 - ax0) * (a[3] - a[1]);
  const ix = Math.min(ax1, b[2]) - Math.max(ax0, b[0]);
  const iy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  return ix > 0 && iy > 0 ? (ix * iy) / area : 0;
}

/** The camera's left edge at the left base, the mid lane and the right base (between them the strips cross by parallax,
 * as a nearer thing passes a farther one; the guard keeps the three views a player spends a battle in). */
function pans(width: number): number[] {
  return [WORLD.worldLeftLu, (WORLD.worldLeftLu + WORLD.worldRightLu - width) / 2, WORLD.worldRightLu - width];
}

/** Every tagged landmark's worst cover by a nearer strip's tagged piece at every screen's pans (zoom 1 unless given). */
function guard(json: unknown, tops: Record<'far' | 'mid', number>, zooms: readonly number[] = [1]): { worst: number; bad: string[]; checked: number } {
  const bad: string[] = [];
  let worst = 0;
  let checked = 0;
  for (const p of SCREENS) {
    for (const z of zooms) {
      const L = screenLayout(p.w, p.h, p.insets);
      const s = L.scale * z;
      const width = L.viewLu / z;
      for (const left of pans(width)) {
        const at = placements(tops, left, width, L.groundY / s, L.hudEdge / s);
        for (const [fa, ne] of NEARER) {
          for (const a of marksOf(json, fa).filter((m) => m.role === 'landmark')) {
            for (const b of marksOf(json, ne).filter((m) => m.role === 'near')) {
              const c = coverShare(placed(a.box, at[fa]), placed(b.box, at[ne]), left, width);
              checked++;
              worst = Math.max(worst, c);
              if (c > COVER_LIMIT) bad.push(`${a.id} (${fa}) behind ${b.id} (${ne}) at ${p.w}x${p.h} zoom ${z} left ${left.toFixed(0)}: ${(c * 100).toFixed(0)}%`);
            }
          }
        }
      }
    }
  }
  return { worst, bad, checked };
}

describe("the fit's guard: a landmark never slides behind a nearer strip's piece", () => {
  it("catches the Siege's old composition: the horse on the far strip, the ram's shed on the mid", () => {
    // (the horse's and the shed's screen boxes as the Siege had them before job 6 moved the horse into the camp)
    const old = { far: { marks: [{ id: 'wooden horse', role: 'landmark', box: [134, -254, 266, -100] }] }, mid: { marks: [{ id: 'ram shed', role: 'near', box: [296, -124, 416, -49] }] } };
    const fitted = guard(old, { far: 365, mid: 189 }, [1]);
    expect(fitted.worst).toBeGreaterThan(COVER_LIMIT);
    // unfitted (a strip that fits the band as it is), the two stand side by side
    expect(guard(old, { far: 200, mid: 189 }, [1]).worst).toBeLessThan(COVER_LIMIT);
  });

  it('no installed scene hides a tagged landmark behind a nearer tagged piece, at any size or pan', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const [age, scenes] of Object.entries(SCENE_ART)) {
      for (const [scene, format] of Object.entries(scenes ?? {})) {
        if (format !== 2) continue;
        const json = LAYERS_JSON[`/public/${sceneDir(age as AgeId, scene)}layers.json`];
        const data = parseScene(json, age as AgeId, scene);
        const tops = { far: data?.layers.far?.top ?? LAYER_CONTENT_LU.far, mid: data?.layers.mid?.top ?? LAYER_CONTENT_LU.mid };
        const g = guard(json, tops);
        checked += g.checked;
        bad.push(...g.bad.map((b) => `${age}.${scene}: ${b}`));
      }
    }
    expect(bad.filter((b) => !ACCEPTED.test(b))).toEqual([]);
    expect(bad.some((b) => ACCEPTED.test(b)), 'the accepted cover still shows (else drop its entry)').toBe(true);
    expect(checked).toBeGreaterThan(0);
  });
});
