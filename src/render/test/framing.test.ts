/**
 * World framing under the HUD (docs/ui-plan.md 3.1, 4.7, 6.5 acceptance: "unit feet and HP pips never
 * sit under HUD chrome at 844 × 340"): with the HUD's insets the ground line sits at most 12 px above
 * the tray, and the tallest unit plus its pips fits under the top band and minimap.
 */
import { describe, expect, it } from 'vitest';
import { BASE_DRAG_MOST, BASE_ZOOM_SHARE, Camera } from '../camera';
import * as HUD from '@/ui/hud/frameSwitch';
import { FRAME_V2_DESKTOP_LIVE, FRAME_V2_LIVE, frameV2DesktopEnabled, frameV2Enabled } from '../frameSwitch';
import { BASE_TOP_LU, CORNER_PHONE_PX, CORNER_PX, GROUND_ABOVE_TRAY_PX, TALLEST_LU, WORLD_LEFT_LU, WORLD_RIGHT_LU, baseScaleFor, screenLayout } from '../layout';

/** The HUD's insets at the phone references: top band 44 + minimap row, the 94 px tray. */
const PHONE = { top: 70, bottom: 94 };

describe('world framing under the HUD (3.1)', () => {
  for (const [w, h] of [
    [844, 390],
    [844, 340],
    [800, 360],
    [932, 430],
  ] as const) {
    it(`keeps feet above the tray and the tallest unit under the top band at ${w} × ${h}`, () => {
      const L = screenLayout(w, h, PHONE);
      const trayTop = h - PHONE.bottom;
      expect(L.groundY).toBeLessThanOrEqual(trayTop - GROUND_ABOVE_TRAY_PX + 1e-9);
      expect(L.groundY - TALLEST_LU * L.scale).toBeGreaterThanOrEqual(PHONE.top - 1e-9);
      // Phones use the room: the ground moves down to the tray instead of floating above it.
      expect(L.groundY).toBeGreaterThanOrEqual(screenLayout(w, h).groundY);
    });
  }

  it('zooms out at 844 × 340 rather than cropping units', () => {
    expect(screenLayout(844, 340, PHONE).scale).toBeLessThan(screenLayout(844, 340).scale);
    // At 844 × 390 the band is nearly tall enough: units keep at least 95% of their size.
    expect(screenLayout(844, 390, PHONE).scale).toBeGreaterThan(screenLayout(844, 390).scale * 0.95);
  });

  it('leaves the desktop framing alone when the HUD does not cover it', () => {
    const plain = screenLayout(1280, 720);
    const framed = screenLayout(1280, 720, { top: 92, bottom: 128 });
    expect(framed.scale).toBeCloseTo(plain.scale, 6);
    expect(framed.groundY).toBeCloseTo(plain.groundY, 6);
  });

  it("reports the war bar's drawn bottom as the HUD's edge for the backdrop, and frames units by the top inset alone", () => {
    // without the HUD's measure the edge is the top bar; with insets but no bar, the top inset
    expect(screenLayout(844, 390).hudEdge).toBe(screenLayout(844, 390).topBarH);
    expect(screenLayout(844, 390, PHONE).hudEdge).toBe(PHONE.top);
    // the bar's base medallions reach below the strip: the edge follows them, the units' framing does not
    const withBar = screenLayout(844, 390, { ...PHONE, bar: PHONE.top + 6 });
    expect(withBar.hudEdge).toBe(PHONE.top + 6);
    expect(withBar.topBarH).toBe(PHONE.top);
    expect(withBar.scale).toBeCloseTo(screenLayout(844, 390, PHONE).scale, 9);
    expect(withBar.groundY).toBeCloseTo(screenLayout(844, 390, PHONE).groundY, 9);
    // a bar above the top inset never lifts the edge over it
    expect(screenLayout(844, 390, { ...PHONE, bar: 10 }).hudEdge).toBe(PHONE.top);
  });

  it('the camera takes the bar with the insets', () => {
    const cam = new Camera();
    cam.resize(844, 390);
    cam.setInsets(PHONE);
    cam.setInsets({ ...PHONE, bar: PHONE.top + 5 });
    expect(cam.layout.hudEdge).toBe(PHONE.top + 5);
  });

  it('the camera takes the insets and keeps its centre in bounds', () => {
    const cam = new Camera();
    cam.resize(844, 340);
    const before = cam.scale;
    cam.setInsets(PHONE);
    expect(cam.scale).toBeLessThan(before);
    expect(cam.worldToScreen(0, 0).y).toBeCloseTo(cam.layout.groundY, 6);
    const b = cam.bounds();
    expect(cam.centerX).toBeGreaterThanOrEqual(b.lo);
    expect(cam.centerX).toBeLessThanOrEqual(b.hi);
    // Resizing keeps the insets.
    cam.resize(844, 390);
    expect(cam.layout.groundY).toBeCloseTo(390 - PHONE.bottom - GROUND_ABOVE_TRAY_PX, 6);
  });
});

describe('the new framing (item 38)', () => {
  const DESKTOP = { top: 96, bottom: 128 };

  it('is live on phones and on desktops; the dev page picks either; the HUD copy of the switches agrees', () => {
    expect([FRAME_V2_LIVE, FRAME_V2_DESKTOP_LIVE]).toEqual([true, true]);
    expect([HUD.FRAME_V2_LIVE, HUD.FRAME_V2_DESKTOP_LIVE]).toEqual([FRAME_V2_LIVE, FRAME_V2_DESKTOP_LIVE]);
    for (const [q, pick] of [['', null], ['?dev=1', null], ['?frame=2', null], ['?frame=1', null], ['?dev=1&frame=3', null], ['?dev=1&frame=1', false], ['?dev=1&frame=2', true], ['?dev=1&game=1&frame=2&quick=short', true]] as const)
      for (const live of [false, true]) {
        expect(frameV2Enabled(q, live), q).toBe(pick ?? live);
        expect(frameV2DesktopEnabled(q, live), q).toBe(pick ?? live);
        expect(HUD.frameV2Enabled(q, live), q).toBe(frameV2Enabled(q, live));
        expect(HUD.frameV2DesktopEnabled(q, live), q).toBe(frameV2DesktopEnabled(q, live));
      }
  });

  it('as released, every screen has the new framing, and a desktop shows 1,200 lu', () => {
    for (const [w, h] of [[1280, 720], [1280, 600], [1440, 900], [1920, 1080]] as const) {
      expect(screenLayout(w, h, DESKTOP), `${w} x ${h}`).toEqual(screenLayout(w, h, DESKTOP, true, true));
    }
    for (const [w, h, i] of [[568, 320, PHONE], [844, 390, PHONE], [800, 600, DESKTOP]] as const) {
      expect(screenLayout(w, h, i), `${w} x ${h}`).toEqual(screenLayout(w, h, i, true, false));
    }
  });

  it('off, the layout and the camera have one scale everywhere', () => {
    for (const [w, h, i] of [[844, 390, PHONE], [1280, 720, DESKTOP], [800, 600, null]] as const) {
      const L = screenLayout(w, h, i, false, false);
      expect(L.baseScale).toBe(L.scale);
    }
    const cam = new Camera(undefined, false, false);
    cam.resize(844, 390);
    cam.setInsets(PHONE);
    cam.setHome(0);
    const home = cam.scale;
    cam.scrubTo(1000);
    expect(cam.scale).toBe(home);
  });

  for (const [w, h, i] of [
    [844, 390, PHONE],
    [844, 340, PHONE],
    [750, 340, PHONE],
    [667, 375, PHONE],
    [932, 430, PHONE],
    [800, 600, DESKTOP],
    [1280, 600, DESKTOP],
    [1280, 720, DESKTOP],
    [1920, 1080, DESKTOP],
  ] as const) {
    it(`shows a base's top under the corner panels at ${w} x ${h}, and units keep their size mid-lane`, () => {
      const L = screenLayout(w, h, i, true, true);
      const corner = h < 500 ? CORNER_PHONE_PX : CORNER_PX;
      expect(L.groundY - BASE_TOP_LU * L.baseScale).toBeGreaterThanOrEqual(corner - 1e-9);
      expect(L.groundY - TALLEST_LU * L.scale).toBeGreaterThanOrEqual(i.top - 1e-9);
      // the ease never costs more than about a fifth of the size
      expect(L.baseScale / L.scale).toBeGreaterThan(0.79);
      if (w < 1280) expect(L.scale).toBeCloseTo(screenLayout(w, h, i, false).scale, 9);
    });
  }

  it('draws a desktop 17% larger', () => {
    expect(screenLayout(1280, 720, DESKTOP, true, true).scale / screenLayout(1280, 720, DESKTOP, false, false).scale).toBeCloseTo(1400 / 1200, 6);
  });

  // Every base and base skin measured in the real art (push 6), above the ground line, flags aside: at most 369 lu
  // (Industrial, Clocktower Works); with its flag the tallest is 394.
  const TALLEST_BODY_LU = 369;
  const DESKTOPS = [[1280, 720], [1366, 768], [1440, 900], [1920, 1080]] as const;
  for (const [w, h] of DESKTOPS) {
    it(`a desktop of ${w} x ${h} shows every base whole at rest and through an evolve's push-in, on both sides`, () => {
      for (const side of [0, 1] as const) {
        const cam = new Camera(1.25, true, true);
        cam.resize(w, h);
        cam.setInsets(DESKTOP);
        cam.setHome(side);
        const L = cam.layout;
        expect(L.scale).toBeCloseTo(w / 1200, 9);
        const top = (lu: number): number => cam.worldToScreen(0, -lu).y;
        const rest = cam.transform();
        expect(top(TALLEST_BODY_LU)).toBeGreaterThanOrEqual(CORNER_PX);
        const flagAtRest = Math.min(CORNER_PX, top(394));
        const x = side === 0 ? -70 : 2070;
        expect(cam.frameMoment(x, { x, y: -120, zoom: 1.3, inMs: 450, holdMs: 1800, outMs: 800 })).toBe(true);
        let last = cam.transform();
        let closest = 0;
        for (let t = 0; t < 4000; t += 1000 / 60) {
          cam.update(1000 / 60);
          // (a moment that is over follows the fight; here the view stays home, so only the push moves it)
          const now = cam.transform();
          expect(top(TALLEST_BODY_LU), `${t.toFixed(0)} ms`).toBeGreaterThanOrEqual(CORNER_PX - 1e-6);
          expect(top(394), `flag at ${t.toFixed(0)} ms`).toBeGreaterThanOrEqual(flagAtRest - 394 * (now.scale - rest.scale));
          expect(now.y).toBeLessThanOrEqual(L.trayY - GROUND_ABOVE_TRAY_PX + 1e-6);
          expect(Math.abs(now.y - last.y), `ground step at ${t.toFixed(0)} ms`).toBeLessThan(0.012 * h);
          expect(Math.abs(now.scale / last.scale - 1)).toBeLessThan(0.02);
          closest = Math.max(closest, now.scale / rest.scale);
          last = now;
        }
        expect(closest).toBeCloseTo(1.3, 6);
        expect(last.y).toBeCloseTo(rest.y, 6);
      }
    });
  }

  const PHONES: [number, number][] = [[568, 320], [667, 375], [750, 340], [844, 340], [844, 390], [932, 430]];
  const framed = (w: number, h: number, left: number | null, right: number | null, zoom = 1): Camera => {
    const cam = new Camera(1.25, true, true);
    cam.resize(w, h);
    cam.setInsets(h < 500 ? PHONE : DESKTOP);
    cam.setZoom(zoom);
    cam.setBaseTops(left, right);
    cam.setHome(0);
    return cam;
  };
  const scaleAt = (cam: Camera, x: number): number => {
    cam.scrubTo(x);
    return cam.scale;
  };

  it("a base taller than 335 lu eases the view out by its own height, on its own side; lower ones keep today's zoom", () => {
    for (const [w, h] of [...PHONES, [800, 600] as [number, number]]) {
      const at = `${w} x ${h}`;
      const corner = h < 500 ? CORNER_PHONE_PX : CORNER_PX;
      const plain = framed(w, h, null, null);
      const low = framed(w, h, 331, 288);
      const tall = framed(w, h, 369, 316);
      const L = plain.layout;
      const { lo, hi } = plain.bounds();
      for (let x = lo; x <= hi; x += 7) expect(scaleAt(low, x), at).toBe(scaleAt(plain, x));
      // over the tall base its top clears the panel, for 9.3% at most; over the other one and mid-lane nothing moves
      const own = scaleAt(tall, -500);
      expect(L.groundY - 369 * own, at).toBeGreaterThanOrEqual(corner - 1e-6);
      expect(own / scaleAt(plain, -500), at).toBeGreaterThan(0.907);
      expect(tall.viewRange().left).toBeCloseTo(WORLD_LEFT_LU, 6);
      // (on a phone as low as 844 x 340 the longer way of the ease ends just past the middle)
      for (let x = 1000; x <= hi; x += 7) expect(scaleAt(tall, x) / scaleAt(plain, x), `${at}, x ${x}`).toBeGreaterThan(h === 340 ? 0.985 : 1 - 1e-9);
      // the mirror of it
      const right = framed(w, h, 316, 369);
      for (let x = lo; x <= hi; x += 7) expect(scaleAt(right, x), at).toBeCloseTo(scaleAt(tall, 2000 - x), 9);
    }
  });

  it('a drag over the ease moves the view at most about 4 times as fast as the finger, and never backwards', () => {
    // the lowest phones in Safari with its bar too, the room a home bar takes (21 px), and low windows on a computer
    const low: [number, number][] = [...PHONES, [667, 331], [740, 330], [812, 325], [1280, 550], [1280, 600], [1366, 600], [1366, 650], [1920, 550], [2560, 700]];
    for (const [w, h] of low)
      for (const bottom of h < 500 ? [94, 115] : [DESKTOP.bottom])
        for (const zoom of [0.8, 0.9, 1, 1.25])
          for (const [left, right] of [[335, 335], [369, 369], [354, 288], [420, 420]] as const) {
            const cam = framed(w, h, left, right, zoom);
            cam.setInsets({ top: h < 500 ? PHONE.top : DESKTOP.top, bottom });
            const { lo, hi } = cam.bounds();
            const at = `${w} x ${h}, bottom ${bottom}, zoom ${zoom}, bases ${left} and ${right}`;
            let fastest = 0;
            for (let x = Math.ceil(lo); x < hi; x += 4) {
              const a = scaleAt(cam, x);
              const b = scaleAt(cam, x + 1);
              for (const px of [-(w / 2 - 10), w / 2 - 10]) {
                const gain = 1 + px / b - px / a; // how far the grabbed spot would run for 1 lu of view
                expect(gain, `${at}, x ${x}`).toBeGreaterThan(0);
                fastest = Math.max(fastest, 1 / gain);
              }
            }
            expect(fastest, at).toBeLessThan(BASE_DRAG_MOST * 1.02);
            // each end shows the world's end, at that base's own scale
            cam.scrubTo(-500);
            expect(cam.viewRange().left, at).toBeCloseTo(WORLD_LEFT_LU, 6);
            cam.scrubTo(2500);
            expect(cam.viewRange().right, at).toBeCloseTo(WORLD_RIGHT_LU, 6);
          }
  });

  it('a slow release over the ease lets the view coast on, never throws it', () => {
    // the speed of the release goes through the same factor as the drag (R12 camera skeptic: 403 lu from 150 px/s)
    for (const [w, h] of [[844, 340], [844, 390], [568, 320]] as const)
      for (const from of [0.7, 0.85, 0.97]) {
        const cam = framed(w, h, 369, 369);
        cam.setInsets({ top: 70, bottom: 115 });
        cam.scrubTo(-500);
        cam.dragStart(w * from);
        let most = 0;
        for (let i = 0; i < 12; i++) cam.dragBy(-w * 0.02);
        const x = cam.centerX;
        cam.dragEnd(-150);
        for (let t = 0; t < 1500; t += 1000 / 60) {
          cam.update(1000 / 60);
          most = Math.max(most, Math.abs(cam.centerX - x));
        }
        expect(most, `${w} x ${h} from ${from}`).toBeLessThan(260);
      }
  });

  it("zoomed out by the player, a base's top still clears the panel, and the view answers a pinch over it all the way", () => {
    for (const [w, h] of PHONES)
      for (const top of [335, 369]) {
        let last = Infinity;
        for (let z = 1; z > 0.799; z -= 0.02) {
          const cam = framed(w, h, top, top, z);
          const own = scaleAt(cam, -500);
          const at = `${w} x ${h}, ${top} lu, zoom ${z.toFixed(2)}`;
          expect(cam.layout.groundY - top * own, at).toBeGreaterThanOrEqual(CORNER_PHONE_PX - 1e-6);
          expect(own, at).toBeLessThan(last * 0.995);
          last = own;
        }
        const L = framed(w, h, top, top).layout;
        expect(last, `${w} x ${h}`).toBeCloseTo(Math.min(L.scale * 0.8, baseScaleFor(L, top) * (1 - BASE_ZOOM_SHARE * 0.2)), 6);
      }
  });

  it("wide, low windows never show past the lane's end, also with a tall base at the far one (R12's last review)", () => {
    for (const [w, h] of [[1920, 550], [2560, 700], [3440, 900], [3840, 970], [3840, 1000], [5120, 1280], [5120, 1300]] as const)
      for (let zoom = 0.8; zoom <= 1.25; zoom += 0.03)
        for (const [left, right] of [[288, 364], [364, 288], [369, 369], [331, 343]] as const) {
          const cam = framed(w, h, left, right, zoom);
          const at = `${w} x ${h}, zoom ${zoom.toFixed(2)}, bases ${left} and ${right}`;
          if (w / cam.layout.scale / zoom >= WORLD_RIGHT_LU - WORLD_LEFT_LU) continue; // the whole lane fits
          cam.scrubTo(-5000);
          expect(cam.viewRange().left, at).toBeGreaterThanOrEqual(WORLD_LEFT_LU - 0.5);
          cam.scrubTo(5000);
          expect(cam.viewRange().right, at).toBeLessThanOrEqual(WORLD_RIGHT_LU + 0.5);
        }
  });

  it('a base that grows while a finger rests on the lane keeps the grabbed spot under it, and the next move does not jump', () => {
    for (const [w, h] of PHONES)
      for (const px of [w * 0.1, w * 0.5, w * 0.9]) {
        const cam = framed(w, h, 288, 288);
        cam.scrubTo(cam.bounds().lo + 150);
        const spot = cam.screenToWorld(px, 200).x;
        cam.dragStart(px);
        cam.setBaseTops(369, 288);
        for (let t = 0; t < 900; t += 1000 / 60) {
          cam.update(1000 / 60);
          if (cam.centerX === cam.clampX(cam.centerX)) expect(Math.abs(cam.worldToScreen(spot, 0).x - px), `${w} x ${h}, finger ${px}`).toBeLessThan(0.1);
        }
        const before = cam.scale;
        cam.dragBy(-2);
        expect(Math.abs(cam.scale / before - 1), `${w} x ${h}, finger ${px}`).toBeLessThan(0.02);
      }
  });

  it('a base that changes height (an evolve) moves the view softly and stays at its end; Reduce motion cuts once', () => {
    for (const [w, h] of PHONES) {
      const cam = framed(w, h, 288, 288);
      const before = cam.scale;
      cam.setBaseTops(369, 288);
      let last = before;
      for (let t = 0; t < 1000; t += 1000 / 60) {
        cam.update(1000 / 60);
        expect(Math.abs(cam.scale / last - 1), `${w} x ${h}`).toBeLessThan(0.006);
        expect(cam.viewRange().left).toBeCloseTo(WORLD_LEFT_LU, 6);
        last = cam.scale;
      }
      expect(cam.scale).toBeLessThan(before * 0.96);
      cam.setBaseTops(288, 288);
      for (let t = 0; t < 1000; t += 50) cam.update(50);
      expect(cam.scale).toBeCloseTo(before, 9);
      cam.reduceMotion = true;
      cam.setBaseTops(369, 288);
      const cut = cam.scale;
      cam.update(1000 / 60);
      expect(cam.scale).toBeCloseTo(cut, 9);
      expect(cut).toBeLessThan(before * 0.96);
    }
  });

  it('with the new framing off a tall base changes nothing', () => {
    const cam = new Camera(1.25, false, false);
    cam.resize(844, 390);
    cam.setBaseTops(369, 369);
    cam.setHome(0);
    expect(cam.scale).toBe(cam.layout.scale);
  });

  it("the old desktop view and phones keep their own push-in, with the ground never below its line", () => {
    for (const [w, h, i, d2] of [[1280, 720, DESKTOP, false], [844, 390, PHONE, true]] as const) {
      const cam = new Camera(1.25, true, d2);
      cam.resize(w, h);
      cam.setInsets(i);
      cam.setHome(0);
      cam.frameMoment(-70, { x: -70, y: -120, zoom: 1.3, inMs: 450, holdMs: 1800, outMs: 800 });
      for (let t = 0; t < 3200; t += 50) {
        cam.update(50);
        expect(cam.transform().y).toBeLessThanOrEqual(cam.layout.groundY + 1e-6);
      }
    }
  });

  it('the camera eases between the two scales along the lane and never shows past the ends', () => {
    for (const zoom of [0.8, 1, 1.25]) {
      const cam = new Camera(1.25, true);
      cam.resize(844, 390);
      cam.setInsets(PHONE);
      cam.setZoom(zoom);
      cam.setHome(0);
      const L = cam.layout;
      expect(L.baseScale).toBeLessThan(L.scale);
      expect(cam.scale).toBeCloseTo(zoom < 1 ? Math.min(L.scale * zoom, L.baseScale * (1 - BASE_ZOOM_SHARE * (1 - zoom))) : L.baseScale * zoom, 9);
      expect(cam.viewRange().left).toBeCloseTo(WORLD_LEFT_LU, 6);
      const { lo, hi } = cam.bounds();
      let last = cam.scale;
      let left = cam.viewRange().left;
      for (let x = lo; x <= hi; x += 1) {
        cam.scrubTo(x);
        const r = cam.viewRange();
        expect(r.left).toBeGreaterThanOrEqual(WORLD_LEFT_LU - 1e-6);
        expect(r.right).toBeLessThanOrEqual(WORLD_RIGHT_LU + 1e-6);
        // the view always moves with the pan, and the scale never jumps
        expect(r.left).toBeGreaterThanOrEqual(left - 1e-9);
        expect(Math.abs(cam.scale - last)).toBeLessThan(0.002);
        last = cam.scale;
        left = r.left;
      }
      cam.scrubTo(hi);
      expect(cam.viewRange().right).toBeCloseTo(WORLD_RIGHT_LU, 6);
      cam.scrubTo((lo + hi) / 2);
      if (zoom >= 1) expect(cam.scale).toBeCloseTo(L.scale * zoom, 9);
      const p = cam.worldToScreen(900, -50);
      const back = cam.screenToWorld(p.x, p.y);
      expect(back.x).toBeCloseTo(900, 6);
    }
  });

  it('a fast drag back and forth over the ease ends where the finger does, whatever steps the events came in', () => {
    const at = (steps: number[]): { x: number; scales: number[] } => {
      const cam = new Camera(1, true);
      cam.resize(844, 390);
      cam.setInsets(PHONE);
      cam.scrubTo(-180);
      const scales: number[] = [];
      cam.dragStart();
      for (const dx of steps) {
        cam.dragBy(dx);
        scales.push(cam.scale);
      }
      return { x: cam.centerX, scales };
    };
    const split = (px: number, n: number): number[] => Array.from({ length: n }, () => px / n);
    const home = at([0]).x;
    const out = at(split(-400, 40));
    // one way: a pointer that reports 3 times and one that reports 200 times agree
    expect(Math.abs(at(split(-400, 3)).x - out.x)).toBeLessThan(0.5);
    expect(Math.abs(at(split(-400, 200)).x - out.x)).toBeLessThan(0.5);
    // five fast swings between the base and the lane: no drift
    const swing = [...split(-400, 5), ...split(400, 7)];
    expect(Math.abs(at([...swing, ...swing, ...swing, ...swing, ...swing]).x - home)).toBeLessThan(0.5);
    // one way the scale only grows, in small steps: no wobble
    for (let i = 1; i < out.scales.length; i++) {
      expect(out.scales[i]!).toBeGreaterThanOrEqual(out.scales[i - 1]!);
      expect(out.scales[i]! - out.scales[i - 1]!).toBeLessThan(0.012);
    }
  });

  it('a drag holds the grabbed spot under the finger through the zoom, and lets go without a jump', () => {
    for (const [w, h] of [[844, 390], [667, 375], [844, 340], [568, 320]] as const) {
      // from the base out with the finger going left, from the far right of the screen to the far left; and back at the foe's end
      for (const [from, x0, dir] of [[w - 20, -180, -1], [w * 0.6, -180, -1], [20, 2180, 1], [w * 0.4, 2180, 1]] as const) {
        const cam = new Camera(1, true);
        cam.resize(w, h);
        cam.setInsets(PHONE);
        cam.scrubTo(x0);
        const spot = cam.screenToWorld(from, 200).x;
        cam.dragStart(from);
        let px: number = from;
        let last = cam.centerX;
        for (let i = 0; i < 90 && px > 5 && px < w - 5; i++) {
          cam.dragBy(dir * 7);
          px += dir * 7;
          // the far end of the lane: the rubber band takes over, as it always has
          if (cam.centerX !== cam.clampX(cam.centerX)) break;
          expect(Math.abs(cam.worldToScreen(spot, 0).x - px)).toBeLessThan(0.1);
          // the view follows one way, never more than 2.5 times the finger's own speed
          const step = (cam.centerX - last) * -dir;
          expect(step).toBeGreaterThan(0);
          expect(step * cam.scale).toBeLessThan(7 * 2.5);
          last = cam.centerX;
        }
        if (cam.centerX !== cam.clampX(cam.centerX)) continue;
        cam.dragEnd(0);
        cam.update(16);
        expect(cam.centerX).toBeCloseTo(last, 6);
      }
    }
  });

  it('under Reduce motion a jump changes the scale once, in either direction', () => {
    for (const [w, h] of [[568, 320], [844, 390]] as const)
      for (const [a, b] of [[-180, 1000], [1000, -180], [1000, 2180]] as const) {
        const cam = new Camera(1, true);
        cam.reduceMotion = true;
        cam.resize(w, h);
        cam.setInsets(PHONE);
        cam.scrubTo(a);
        const scales = [cam.scale];
        cam.jumpTo(b);
        for (let t = 0; t < 400; t += 1000 / 60) {
          scales.push(cam.scale);
          cam.update(1000 / 60);
        }
        scales.push(cam.scale);
        expect(new Set(scales.map((x) => x.toFixed(9))).size, `${w}x${h} ${a} to ${b}`).toBe(2);
      }
  });

  it('the follow camera zooms under 4% a frame out of a base and back, and still arrives', () => {
    for (const [w, h] of [[568, 320], [667, 375], [844, 390]] as const)
      for (const reduceMotion of [false, true])
        for (const ms of [1000 / 60, 50]) {
          const cam = new Camera(1, true);
          cam.reduceMotion = reduceMotion;
          cam.resize(w, h);
          cam.setInsets(PHONE);
          cam.setHome(0);
          for (const to of [1000, -180]) {
            cam.follow(to);
            let last = cam.scale;
            for (let t = 0; t < 5000; t += ms) {
              cam.update(ms);
              expect(Math.max(cam.scale / last, last / cam.scale), `${w}x${h}`).toBeLessThan(1.04);
              last = cam.scale;
            }
            expect(cam.centerX, `${w}x${h} to ${to}`).toBeCloseTo(cam.clampX(to), 0);
          }
        }
  });

  it('a jump out of a base spreads its zoom over the jump, never in its first frames (review round 3, finding 1)', () => {
    for (const [w, h] of [[568, 320], [667, 375], [844, 390]] as const) {
      const cam = new Camera(1, true);
      cam.resize(w, h);
      cam.setInsets(PHONE);
      cam.scrubTo(-180);
      cam.jumpTo(1000);
      let worst = 0;
      let last = cam.scale;
      for (let t = 0; t < 600; t += 1000 / 60) {
        cam.update(1000 / 60);
        worst = Math.max(worst, cam.scale / last - 1);
        last = cam.scale;
      }
      expect(worst, `${w}x${h}`).toBeGreaterThan(0);
      expect(worst, `${w}x${h}`).toBeLessThan(0.06);
    }
  });

  it('a tap lands on what is drawn at every point of the ease', () => {
    const cam = new Camera(1, true);
    cam.resize(844, 390);
    cam.setInsets(PHONE);
    for (let x = -180; x <= 2180; x += 20) {
      cam.scrubTo(x);
      const s = cam.worldToScreen(90, 120);
      const w = cam.screenToWorld(s.x, s.y);
      expect(w.x).toBeCloseTo(90, 6);
      expect(w.y).toBeCloseTo(120, 6);
    }
  });

  it('follows a front out of the base and settles', () => {
    const cam = new Camera(1.25, true);
    cam.resize(844, 390);
    cam.setInsets(PHONE);
    cam.setHome(0);
    cam.follow(1000);
    for (let t = 0; t < 4000; t += 16) cam.update(16);
    expect(cam.centerX).toBeCloseTo(1000, 0);
    expect(cam.scale).toBeCloseTo(cam.layout.scale, 9);
  });
});
