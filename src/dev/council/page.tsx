/**
 * Council marks contact sheet (queue item 12 prototype, addendum A.6): every troop of an age at Council ranks 0-3,
 * both teams, in the chosen team preset, and a turret at each path rank (with both rank III parts), drawn by the real
 * provider at a game density so the marks can be judged at game scale next to their neighbours.
 *
 *   ?dev=1#council/age=stone&zoom=0.915&t=400                 (an 844 x 390 phone at 1x: 0.915 CSS px per lu)
 *   ?dev=1#council/preset=blueYellow&trim=gold                (a colour-vision preset; with the L10 level trim)
 *   ?dev=1#council/zoom=3                                      (a close look)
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
import { CouncilMarks } from '@/visuals/councilMarks';
import { UnitCell } from '../gallery/cells';
import { readParams } from '../gallery/state';
import { gridVisuals } from '../gallery/units';

export const title = 'Council marks contact sheet';

const LABEL = { fontFamily: 'monospace', fontSize: 10, fill: 0x2a2530 };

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
      await art.preload([age]);
      await Promise.race([art.atlas.unitSheetsReady([age]).catch(() => undefined), new Promise<void>((r) => setTimeout(r, 10_000))]);
      // P3's level marks load as a bundle of their own (`levelMarksReady` on the provider once P3 lands): wait for it,
      // so a frozen sheet (`t=`) shows P3's marks beside the Council pips (phase 3 review N1).
      const p3Marks = (art as { levelMarksReady?: (a: AgeId) => Promise<void> | null }).levelMarksReady?.(age) ?? null;
      if (p3Marks) await Promise.race([p3Marks.catch(() => undefined), new Promise<void>((r) => setTimeout(r, 10_000))]);
      if (disposed) return;
      const world = new Container();
      world.scale.set(zoom);
      app.stage.addChild(world);
      const pad = 12;
      let y = pad + 14;
      const sides: Side[] = [0, 1];
      const text = (s: string, x: number, ty: number, bold = false): void => {
        const t = new Text({ text: s, style: { ...LABEL, ...(bold ? { fontWeight: 'bold' as const } : {}) } });
        t.position.set(x, ty);
        t.scale.set(1 / zoom);
        world.addChild(t);
      };
      text(`${age} · zoom ${zoom} px/lu · ${preset} · trim ${trim} · Council ranks 0-3 (PLACEHOLDER proto-item12)`, pad, 4);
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
      // turrets: rank 0-3 with each rank III part, both teams
      const turretKey = Object.keys(MANIFEST).find((k) => k.startsWith('turret.') && !k.includes('@') && k.includes(age === 'stone' ? 'rock' : ''));
      if (turretKey) {
        text(`${turretKey.replace(/^turret\./, '')} · path ranks`, pad, y, true);
        y += 16 / zoom + 40;
        let x = pad + 40;
        const states: { r: number; b: number; label: string }[] = [
          { r: 0, b: -1, label: '0' },
          { r: 1, b: -1, label: 'I' },
          { r: 2, b: -1, label: 'II' },
          { r: 3, b: 0, label: 'III heavy' },
          { r: 3, b: 1, label: 'III tar' },
        ];
        for (const side of sides) {
          for (const s of states) {
            const v = art.createTurret({ visualId: turretKey, side, teamPreset: preset });
            v.root.position.set(x, y);
            if (side === 1) v.root.scale.x = -Math.abs(v.root.scale.x || 1);
            world.addChild(v.root);
            const m = new CouncilMarks('turret', side, preset);
            m.set({ ranks: s.r, branch: s.b });
            v.root.addChild(m.root);
            marks.push(m);
            text(s.label, x - 14, y + 18);
            x += 74;
          }
          x += 30;
        }
        y += 40;
      }
      app.renderer.resize(app.screen.width, Math.ceil((y + pad) * zoom));
      if (freeze !== null) {
        const step = 1000 / 60;
        for (const c of cells) c.update(0);
        for (const m of marks) m.update(0);
        for (let t = 0; t < freeze; t += step) for (const c of cells) c.update(Math.min(step, freeze - t));
        app.ticker.stop();
        app.render();
      } else {
        app.ticker.add((tk) => {
          for (const c of cells) c.update(Math.min(100, tk.deltaMS));
          for (const m of marks) m.update(Math.min(100, tk.deltaMS));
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
