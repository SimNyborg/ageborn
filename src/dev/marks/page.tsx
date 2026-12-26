/**
 * Level marks contact sheet (P3 phase 1, design 4.9 "a contact sheet per age"): every troop of an age at L1, L4, L7 and
 * L10, on both sides in the chosen team preset, drawn by the real atlas views at a game density, so the marks can be
 * judged at game scale next to their neighbours. Needs the marks switched on for the page:
 *
 *   ?dev=1&marks=1#marks/age=stone&zoom=0.915&t=400     (an 844 x 390 phone at 1x: 0.915 CSS px per lu)
 *   ?dev=1&marks=1#marks/zoom=0.915&clip=walk&skins=1   (walking; the skins under their units)
 *   ?dev=1&marks=1#marks/zoom=4&levels=4               (a close look at one tier)
 *
 * `zoom` is the drawn density in CSS px per lu (the provider picks the HD or 1x sheets and kit page for it, as the game
 * does for its lane); `t` freezes the scene that many ms in (screenshots); `hp` draws everyone at that HP (bp: the
 * damage marks over the level marks); `only` filters by slug. Dev only (exempt from the i18n rule).
 */
import { Application, Container, Graphics, Text } from 'pixi.js';
import { useEffect, useRef } from 'preact/hooks';
import type { UnitPose } from '@/contracts/art';
import type { AgeId, Side, TeamPreset } from '@/contracts/ids';
import { puppetBounds } from '@/visuals/draw';
import { getPart } from '@/visuals/parts/registry';
import { wantsHdSheets } from '@/visuals/adapters/atlas';
import { damageBundles } from '@/visuals/damage/bundle';
import { levelMarks } from '@/visuals/levelMarks/store';
import { levelMarksEnabled } from '@/visuals/levelMarks/switch';
import { MANIFEST } from '@/visuals/manifest';
import { createArtProvider } from '@/visuals/provider';
import { UnitCell } from '../gallery/cells';
import { readParams } from '../gallery/state';
import { gridVisuals } from '../gallery/units';

export const title = 'Level marks contact sheet';

const LEVELS: readonly { label: string; trim: UnitPose['levelTrim'] }[] = [
  { label: 'L1', trim: 'none' },
  { label: 'L4', trim: 'bronze' },
  { label: 'L7', trim: 'silver' },
  { label: 'L10', trim: 'gold' },
];

const LABEL = { fontFamily: 'monospace', fontSize: 10, fill: 0x2a2530 };

export default function MarksSheet() {
  const host = useRef<HTMLDivElement>(null);
  const p = readParams();
  const age = (p.get('age') ?? 'stone') as AgeId;
  const zoom = Number(p.get('zoom') ?? '0.915') || 0.915;
  const clip = p.get('clip') ?? 'idle';
  const freeze = p.has('t') ? Number(p.get('t')) : null;
  const preset = (p.get('preset') ?? 'default') as TeamPreset;
  const skins = p.get('skins') === '1';
  const only = p.get('only');
  const hp = p.has('hp') ? Number(p.get('hp')) : null;
  const bg = Number.parseInt(p.get('bg') ?? 'b9c4a4', 16);
  // `labels=0`: no level labels on the plates (one-level pages that a script diffs pixel for pixel)
  const labels = p.get('labels') !== '0';
  // `levels=4,10`: only those columns (a close look at one tier)
  const levels = p.has('levels') ? LEVELS.filter((l) => (p.get('levels') ?? '').split(',').includes(l.label.slice(1))) : LEVELS;
  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    let disposed = false;
    const cells: UnitCell[] = [];
    const app = new Application();
    void (async () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      await app.init({ width: el.clientWidth || 1200, height: 400, background: bg, antialias: true, preference: 'webgl', resolution: dpr, autoDensity: true });
      if (disposed) return void app.destroy(true, { children: true });
      el.appendChild(app.canvas);
      app.canvas.setAttribute('data-testid', 'marks-canvas');
      // the provider decides the sheets' and the kit's density from the drawn one, as the game does for its lane
      const art = createArtProvider({ manifest: MANIFEST, quality: 'high', teamPreset: preset, dpr, worldPxPerLu: zoom });
      levelMarks.hd = wantsHdSheets(zoom, dpr);
      await art.preload([age]);
      await Promise.race([
        Promise.all([art.atlas.unitSheetsReady([age]), damageBundles.request(age), levelMarks.request(age)]).catch(() => undefined),
        new Promise<void>((r) => setTimeout(r, 10_000)),
      ]);
      if (disposed) return;
      const world = new Container();
      world.scale.set(zoom);
      app.stage.addChild(world);
      const pad = 12;
      let y = pad + 14;
      const sides: Side[] = [0, 1];
      const rows: { key: string; y0: number; y1: number }[] = [];
      const head = new Text({ text: `${age} · zoom ${zoom} px/lu · ${clip}${levelMarksEnabled() ? '' : ' · MARKS OFF (add &marks=1)'}`, style: { ...LABEL, fontSize: 12 } });
      head.position.set(pad, 4);
      head.scale.set(1 / zoom);
      world.addChild(head);
      for (const { key, puppet } of gridVisuals({ kind: 'unit', age, skins, only })) {
        const def = MANIFEST[key];
        if (!def) continue;
        const b = puppetBounds(puppet, getPart);
        // room for the crest above the head and the tassel beside it
        const bw = Math.max(70, b.maxX - b.minX + 34);
        const top = b.minY - 26;
        const rowH = b.maxY - top + 16;
        let x = pad;
        const title = new Text({ text: key.replace(/^unit\./, ''), style: { ...LABEL, fontWeight: 'bold' } });
        title.position.set(x, y);
        title.scale.set(1 / zoom);
        world.addChild(title);
        x += 96 / zoom;
        for (const lv of levels) {
          const plate = new Graphics().roundRect(x, y, bw * 2 + 6, rowH, 5).fill({ color: 0xffffff, alpha: 0.22 });
          world.addChild(plate);
          if (labels) {
            const t = new Text({ text: lv.label, style: LABEL });
            t.position.set(x + 3, y + 2);
            t.scale.set(1 / zoom);
            world.addChild(t);
          }
          sides.forEach((side, i) => {
            const [visualId, skin] = key.split('@') as [string, string | undefined];
            // side 1 is mirrored: its left edge is at cx - maxX
            const cx = x + 3 + bw * i + 17 + (side === 0 ? -b.minX : b.maxX);
            const cy = y - top;
            cells.push(
              new UnitCell({
                make: () => art.createUnit({ visualId, skin, side, teamPreset: preset }),
                def,
                parent: world,
                x: cx,
                y: cy,
                side,
                group: puppet.group ?? 'infantry',
                trim: lv.trim,
                mode: clip,
                ...(hp !== null ? { hpBp: hp } : {}),
              }),
            );
          });
          x += bw * 2 + 12;
        }
        rows.push({ key: key.replace(/^unit\./, ''), y0: Math.round(y * zoom), y1: Math.round((y + rowH) * zoom) });
        y += rowH + 6;
      }
      // the rows' screen spans (css px), for scripts that measure one troop's marks on a shot of the whole sheet
      el.setAttribute('data-rows', JSON.stringify(rows));
      const need = Math.ceil((y + pad) * zoom);
      app.renderer.resize(app.screen.width, need);
      if (freeze !== null) {
        const step = 1000 / 60;
        for (const c of cells) c.update(0);
        for (let t = 0; t < freeze; t += step) for (const c of cells) c.update(Math.min(step, freeze - t));
        app.ticker.stop();
        app.render();
      } else {
        app.ticker.add((tk) => {
          for (const c of cells) c.update(Math.min(100, tk.deltaMS));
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
  return <div ref={host} data-testid="marks-host" style={{ width: '100%', minHeight: '400px', background: '#1b1a2e' }} />;
}
