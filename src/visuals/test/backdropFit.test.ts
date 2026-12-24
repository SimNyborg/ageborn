/**
 * The far and mid strips fit the band under the HUD (owner item 56): a strip whose skyline would reach under the battle
 * HUD's top band shrinks toward the lane's back edge, so a landmark can stand tall on a desktop and still clear the HUD
 * on a phone, while what stands on the near bank stays where the lane meets it. Every installed scene is checked on the
 * phone sizes at the camera's whole zoom range, with the HUD insets the battle HUD measures there.
 */
import { describe, expect, it } from 'vitest';
import { bandFit, HUD_CLEAR_LU, LANE_EDGE_LU, LAYER_CONTENT_LU, placeLayer } from '../adapters/procedural/backdropView';
import { parseScene, SCENE_ART, sceneDir, type SceneLayer } from '../backdrops/scenes';
import { screenLayout } from '@/render/layout';
import { CAMERA } from '@/render/camera';
import type { AgeId } from '@/contracts/ids';

const LAYERS_JSON = import.meta.glob('/public/art/backdrops/**/layers.json', { import: 'default', eager: true }) as Record<string, unknown>;

/** The battle HUD's insets (CSS px: the top band with the minimap strip, the tray) as the HUD measures them on phones. */
const PHONES = [
  { w: 844, h: 390, insets: { top: 69, bottom: 88 } },
  { w: 812, h: 375, insets: { top: 69, bottom: 88 } },
];
const ZOOMS = [CAMERA.zoomMin, 1, CAMERA.zoomMax];

/** The world heights (lu above the ground line) a camera shows above the ground and covers with the HUD's top band. */
function view(w: number, h: number, insets: { top: number; bottom: number } | null, zoom: number): { above: number; hud: number } {
  const L = screenLayout(w, h, insets);
  const s = L.scale * zoom;
  return { above: L.groundY / s, hud: L.topBarH / s };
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

  it("no scene's skyline crosses the HUD band on a phone, at any zoom", () => {
    const bad: string[] = [];
    for (const [age, scenes] of Object.entries(SCENE_ART)) {
      for (const [scene, format] of Object.entries(scenes ?? {})) {
        if (format !== 2) continue;
        const data = parseScene(LAYERS_JSON[`/public/${sceneDir(age as AgeId, scene)}layers.json`], age as AgeId, scene);
        for (const l of ['far', 'mid'] as SceneLayer[]) {
          if (!data?.layers[l]) continue;
          const top = data.layers[l]?.top ?? LAYER_CONTENT_LU[l];
          for (const p of PHONES) {
            for (const z of ZOOMS) {
              const v = view(p.w, p.h, p.insets, z);
              const f = fittedTop(top, v.above, v.hud);
              if (f.top > v.above - v.hud + 0.01) bad.push(`${age}.${scene} ${l} at ${p.w}x${p.h} zoom ${z}: skyline ${f.top.toFixed(1)} lu > HUD edge ${(v.above - v.hud).toFixed(1)} (k ${f.k.toFixed(2)})`);
            }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('keeps a desktop at full size wherever the skyline clears its HUD band', () => {
    const v = view(1280, 720, null, 1);
    expect(fittedTop(250, v.above, v.hud).k).toBe(1);
    expect(fittedTop(330, v.above, v.hud).k).toBe(1);
  });
});
