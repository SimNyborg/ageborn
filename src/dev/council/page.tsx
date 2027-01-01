/**
 * Council marks contact sheet (queue item 12, addendum A.6; P3 final looks): every troop of an age at Council ranks
 * 0-3, both teams, in the chosen team preset; every turret of the age at each path rank (bands, plate pips and both
 * rank III parts in the age's look); and the age's base with no wall pick, Thick Walls and Keep Walls, with ranked
 * turrets on its mounts. Drawn by the real provider at a game density, so the marks are judged at game scale next to
 * their neighbours.
 *
 *   ?dev=1#council/age=stone&zoom=0.915&t=400                 (an 844 x 390 phone at 1x: 0.915 CSS px per lu)
 *   ?dev=1#council/preset=blueYellow&trim=gold                (a colour-vision preset; with the L10 level trim)
 *   ?dev=1#council/zoom=3                                      (a close look)
 *   ?dev=1#council/age=modern&stamp=1                          (replays every rank-up; `reduce=1` with Reduce motion)
 *   ?dev=1#council/only=bonker&turrets=rock_tosser&nobase      (fewer rows)
 *   ?dev=1#council/sheet=bases&crumble                          (all eight bases with both courses, healthy and damaged)
 *   ?dev=1#council/sheet=turrets                                (the first turret of every age at each path rank)
 *
 * `trim` draws everyone with a level trim (none, bronze, silver, gold) so the pips can be seen beside it; `t` freezes
 * the scene that many ms in (screenshots). Dev only (exempt from the i18n rule).
 */
import { Application, Container, Graphics, Text } from 'pixi.js';
import { useEffect, useRef } from 'preact/hooks';
import type { UnitPose } from '@/contracts/art';
import type { AgeId, Side, TeamPreset } from '@/contracts/ids';
import { puppetBounds } from '@/visuals/draw';
import { getPart } from '@/visuals/parts/registry';
import { MANIFEST } from '@/visuals/manifest';
import { createArtProvider } from '@/visuals/provider';
import { CouncilMarks, loadCouncilMarks } from '@/visuals/councilMarks';
import { AGES } from '@/visuals/ages';
import { UnitCell } from '../gallery/cells';
import { readParams } from '../gallery/state';
import { gridVisuals } from '../gallery/units';

export const title = 'Council marks contact sheet';

const LABEL = { fontFamily: 'monospace', fontSize: 10, fill: 0x2a2530 };

/**
 * `sheet=bases`: the eight bases, healthy and at crumble stage 2, each with both wall courses (review r1 finding 2:
 * never over the door). `sheet=turrets`: the first turret of each age at 0, I, II, III Heavy Shot and III Tar Shot.
 */
function overview(
  kind: 'bases' | 'turrets',
  world: Container,
  art: ReturnType<typeof createArtProvider>,
  preset: TeamPreset,
  zoom: number,
  marks: CouncilMarks[],
  crumbleToo: boolean | 'only',
): number {
  const label = (s: string, x: number, y: number): void => {
    const t = new Text({ text: s, style: LABEL });
    t.position.set(x, y);
    t.scale.set(1 / zoom);
    world.addChild(t);
  };
  let y = 16;
  if (kind === 'bases') {
    const stages: (0 | 2)[] = crumbleToo === 'only' ? [2] : crumbleToo ? [0, 2] : [0];
    for (const stage of stages) {
      let x = 12;
      let rowH = 0;
      for (const age of AGES) {
        const base = art.createBase({ age, side: 0, teamPreset: preset });
        const b = base.root.getLocalBounds();
        rowH = Math.max(rowH, b.maxY - b.minY + 40);
        base.root.position.set(x - b.minX, y + 20 - b.minY);
        // the gate (the root's origin) as a tick under the ground line, to judge the runs against
        world.addChild(new Graphics().rect(x - b.minX - 0.5, y + 20 - b.minY + 2, 1, 8).fill(0xc02060));
        if (stage) base.setCrumble(stage);
        world.addChild(base.root);
        const m = new CouncilMarks('base', 0, preset, age);
        m.set({ ranks: 2 });
        base.root.addChild(m.root);
        marks.push(m);
        label(`${age}${stage ? ' · damaged' : ''}`, x, y);
        x += b.maxX - b.minX + 60;
      }
      y += rowH;
    }
    return y;
  }
  const states: [number, number, string][] = [
    [0, -1, '0'],
    [1, -1, 'I'],
    [2, -1, 'II'],
    [3, 0, 'III heavy'],
    [3, 1, 'III tar'],
  ];
  for (const age of AGES) {
    const key = gridVisuals({ kind: 'turret', age, skins: false, only: null })[0]?.key;
    if (!key) continue;
    label(age, 12, y);
    let x = 100;
    for (const [r, br, l] of states) {
      const v = art.createTurret({ visualId: key, side: 0, teamPreset: preset });
      v.root.position.set(x, y + 110);
      world.addChild(v.root);
      const m = new CouncilMarks('turret', 0, preset, age);
      m.set({ ranks: r, branch: br });
      v.root.addChild(m.root);
      marks.push(m);
      label(l, x - 30, y + 122);
      x += 130;
    }
    y += 140;
  }
  return y;
}

export default function CouncilSheet() {
  const host = useRef<HTMLDivElement>(null);
  const p = readParams();
  const age = (p.get('age') ?? 'stone') as AgeId;
  const zoom = Number(p.get('zoom') ?? '0.915') || 0.915;
  const freeze = p.has('t') ? Number(p.get('t')) : null;
  const preset = (p.get('preset') ?? 'default') as TeamPreset;
  const trim = (p.get('trim') ?? 'none') as UnitPose['levelTrim'];
  const bg = Number.parseInt(p.get('bg') ?? 'b9c4a4', 16);
  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    let disposed = false;
    const cells: UnitCell[] = [];
    const marks: CouncilMarks[] = [];
    const app = new Application();
    void (async () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      await app.init({
        width: el.clientWidth || 1200,
        height: 400,
        background: bg,
        antialias: true,
        preference: 'webgl',
        resolution: dpr,
        autoDensity: true,
      });
      if (disposed) return void app.destroy(true, { children: true });
      el.appendChild(app.canvas);
      app.canvas.setAttribute('data-testid', 'council-canvas');
      const art = createArtProvider({ manifest: MANIFEST, quality: 'high', teamPreset: preset, dpr, worldPxPerLu: zoom });
      const sheet = p.get('sheet');
      await loadCouncilMarks();
      await art.preload(sheet ? [...AGES] : [age]);
      await Promise.race([art.atlas.unitSheetsReady([age]).catch(() => undefined), new Promise<void>((r) => setTimeout(r, 10_000))]);
      // P3's level marks load as a bundle of their own (`levelMarksReady` on the provider once P3 lands): wait for it,
      // so a frozen sheet (`t=`) shows P3's marks beside the Council pips (phase 3 review N1).
      const p3Marks = (art as { levelMarksReady?: (a: AgeId) => Promise<void> | null }).levelMarksReady?.(age) ?? null;
      if (p3Marks) await Promise.race([p3Marks.catch(() => undefined), new Promise<void>((r) => setTimeout(r, 10_000))]);
      if (disposed) return;
      const world = new Container();
      world.scale.set(zoom);
      app.stage.addChild(world);
      if (sheet === 'bases' || sheet === 'turrets') {
        const h = overview(sheet, world, art, preset, zoom, marks, p.get('crumble') === 'only' ? 'only' : p.has('crumble'));
        app.renderer.resize(app.screen.width, Math.ceil(h * zoom));
        for (const m of marks) m.update(0);
        app.render();
        el.setAttribute('data-ready', '1');
        return;
      }
      const pad = 12;
      let y = pad + 14;
      const sides: Side[] = [0, 1];
      const text = (s: string, x: number, ty: number, bold = false): void => {
        const t = new Text({ text: s, style: { ...LABEL, ...(bold ? { fontWeight: 'bold' as const } : {}) } });
        t.position.set(x, ty);
        t.scale.set(1 / zoom);
        world.addChild(t);
      };
      text(`${age} · zoom ${zoom} px/lu · ${preset} · trim ${trim} · Council ranks 0-3, turret paths, wall courses`, pad, 4);
      for (const { key, puppet } of gridVisuals({ kind: 'unit', age, skins: false, only: p.get('only') })) {
        const def = MANIFEST[key];
        if (!def) continue;
        const b = puppetBounds(puppet, getPart);
        const bw = Math.max(70, b.maxX - b.minX + 34);
        const top = b.minY - 26;
        // room under the feet for the ring, the glyph and the pips
        const rowH = b.maxY - top + 34;
        let x = pad;
        text(key.replace(/^unit\./, ''), x, y, true);
        x += 96 / zoom;
        for (let rank = 0; rank <= 3; rank++) {
          world.addChild(new Graphics().roundRect(x, y, bw * 2 + 6, rowH, 5).fill({ color: 0xffffff, alpha: 0.22 }));
          text(rank === 0 ? 'none' : 'I II III'.split(' ')[rank - 1]!, x + 3, y + 2);
          sides.forEach((side, i) => {
            const cx = x + 3 + bw * i + 17 + (side === 0 ? -b.minX : b.maxX);
            const cy = y - top;
            const cell = new UnitCell({
              make: () => {
                const v = art.createUnit({ visualId: key, side, teamPreset: preset });
                if (rank > 0) {
                  const m = new CouncilMarks('unit', side, preset);
                  m.set({ ranks: rank });
                  v.root.addChild(m.root);
                  marks.push(m);
                }
                return v;
              },
              def,
              parent: world,
              x: cx,
              y: cy,
              side,
              group: puppet.group ?? 'infantry',
              trim,
              mode: 'idle',
            });
            cells.push(cell);
          });
          x += bw * 2 + 12;
        }
        y += rowH + 6;
      }
      // turrets: every turret of the age at path ranks 0, I, II, III Heavy Shot and III Tar Shot, each team on its row
      const states: { r: number; b: number; label: string }[] = [
        { r: 0, b: -1, label: '0' },
        { r: 1, b: -1, label: 'I' },
        { r: 2, b: -1, label: 'II' },
        { r: 3, b: 0, label: 'III heavy' },
        { r: 3, b: 1, label: 'III tar' },
      ];
      const stamped: { m: CouncilMarks; r: number; b: number }[] = [];
      for (const { key, puppet } of gridVisuals({ kind: 'turret', age, skins: false, only: p.get('turrets') })) {
        const b = puppetBounds(puppet, getPart);
        const cellW = Math.max(84, b.maxX - b.minX + 44);
        const rowH = Math.max(0, b.maxY) - b.minY + 64;
        text(key.replace(/^turret\./, ''), pad, y, true);
        for (const side of sides) {
          let x = pad + 96 / zoom;
          for (const s of states) {
            world.addChild(new Graphics().roundRect(x, y, cellW - 6, rowH, 5).fill({ color: 0xffffff, alpha: 0.22 }));
            text(s.label, x + 3, y + 2);
            const v = art.createTurret({ visualId: key, side, teamPreset: preset });
            const fx = side === 0 ? -b.minX : b.maxX;
            v.root.position.set(x + 6 + fx, y + rowH - 18);
            if (side === 1) v.root.scale.x = -1;
            world.addChild(v.root);
            const m = new CouncilMarks('turret', side, preset, age);
            m.set({ ranks: s.r, branch: s.b });
            v.root.addChild(m.root);
            marks.push(m);
            if (s.r > 0) stamped.push({ m, r: s.r, b: s.b });
            x += cellW;
          }
          y += rowH + 6;
        }
      }
      // the base: no wall pick, Thick Walls, Thick and Keep Walls (side 0), and side 1 with both and ranked turrets
      const baseRow = (side: Side, courses: number, x: number, by: number, ranked: boolean): void => {
        const base = art.createBase({ age, side, teamPreset: preset });
        base.root.position.set(x, by);
        world.addChild(base.root);
        const m = new CouncilMarks('base', side, preset, age);
        m.set({ ranks: courses });
        base.root.addChild(m.root);
        marks.push(m);
        if (courses > 0) stamped.push({ m, r: courses, b: -1 });
        const tk = gridVisuals({ kind: 'turret', age, skins: false, only: null })[0]?.key;
        if (!ranked || !tk) return;
        base.mountPoints().forEach((pt, i) => {
          if (i > 2) return;
          const tv = art.createTurret({ visualId: tk, side, teamPreset: preset });
          // mount points are in the base root's parent space already
          tv.root.position.set(pt.x, pt.y);
          if (side === 1) tv.root.scale.x = -1;
          world.addChild(tv.root);
          const tm = new CouncilMarks('turret', side, preset, age);
          tm.set({ ranks: 3 - i, branch: i === 0 ? 1 : -1 });
          tv.root.addChild(tm.root);
          marks.push(tm);
        });
      };
      if (!p.has('nobase')) {
        text('base · wall courses 0, I (Thick Walls), II (Keep Walls), and side 1 with both · ranked turrets', pad, y, true);
        // lay the bases out by their real size: side 0 extends behind its gate (negative x), side 1 mirrored
        const probe = art.createBase({ age, side: 0, teamPreset: preset });
        const pb = probe.root.getLocalBounds();
        probe.destroy();
        const bw = Math.max(120, pb.maxX - pb.minX) + 24;
        const bh = Math.max(120, -pb.minY) + 20;
        const perRow = Math.max(1, Math.floor((app.screen.width / zoom - pad * 2) / bw));
        const plan: [Side, number, boolean][] = [
          [0, 0, false],
          [0, 1, false],
          [0, 2, true],
          [1, 2, true],
        ];
        plan.forEach(([side, courses, ranked], i) => {
          const col = i % perRow;
          const row = Math.floor(i / perRow);
          const left = pad + col * bw;
          const by = y + 16 + row * (bh + 16) + bh;
          baseRow(side, courses, side === 0 ? left - pb.minX : left + pb.maxX, by, ranked);
        });
        y += 16 + Math.ceil(plan.length / perRow) * (bh + 16);
      }
      // `stamp=1`: replay each mark's rank-up every 2.4 s (a live look at the final stamp, Reduce motion with `reduce=1`)
      if (p.has('stamp') || p.has('reduce')) {
        for (const s of stamped) s.m.setMotion({ reduce: p.has('reduce'), lite: p.has('lite') });
      }
      let replay = 0;
      const restamp = (dt: number): void => {
        if (!p.has('stamp')) return;
        replay += dt;
        if (replay < 2400) return;
        replay = 0;
        for (const s of stamped) {
          s.m.set({ ranks: s.r - 1, branch: -1 });
          s.m.set({ ranks: s.r, branch: s.b, animate: true });
        }
      };
      app.renderer.resize(app.screen.width, Math.ceil((y + pad) * zoom));
      if (freeze !== null) {
        const step = 1000 / 60;
        for (const c of cells) c.update(0);
        for (const m of marks) m.update(0);
        for (let t = 0; t < freeze; t += step) {
          for (const c of cells) c.update(Math.min(step, freeze - t));
          for (const m of marks) m.update(Math.min(step, freeze - t));
        }
        app.ticker.stop();
        app.render();
      } else {
        app.ticker.add((tk) => {
          for (const c of cells) c.update(Math.min(100, tk.deltaMS));
          for (const m of marks) m.update(Math.min(100, tk.deltaMS));
          restamp(tk.deltaMS);
        });
      }
      el.setAttribute('data-ready', '1');
    })();
    return () => {
      disposed = true;
      for (const c of cells) c.destroy();
      if (app.renderer) app.destroy(true, { children: true });
    };
  }, []);
  return <div ref={host} data-testid="council-host" style={{ width: '100%', minHeight: '400px', background: '#1b1a2e' }} />;
}
