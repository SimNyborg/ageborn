/**
 * The Mint's art (queue item 42; dev page only, `?dev=1#mint`): every age's Mint for both teams in its states
 * (scaffold, full purse, paying on a 2.4 s loop, half, last coin, hit, crumbling, the fall, the close) and its card
 * portrait. The battle itself plays it at `?dev=1&mint=1` (the Mint content, `src/app/mintSwitch.ts`). Dev pages
 * are exempt from the i18n rule.
 */
import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { useEffect, useState } from 'preact/hooks';
import type { FortPose, FortView } from '@/contracts/art';
import type { Side } from '@/contracts/ids';
import { MINT_VISUALS } from '@/visuals/forts';
import { PixiStage, type Scene, type StageContext } from '../gallery/stage';

export const title = 'The Mint (queue item 42)';

const STATES = ['scaffold', 'full', 'paying', 'half', 'last', 'hit', 'crumble', 'collapse', 'close'] as const;
type State = (typeof STATES)[number];
const COL = 128;
const ROW = 150;
const LOOP = 2400;

interface Cell {
  view: FortView;
  make: () => FortView;
  state: State;
  t: number;
  x: number;
  y: number;
  left: number;
}

function pose(c: Cell): FortPose {
  const p: FortPose = { x: c.x, y: c.y, hpBp: 10000, scaffoldBp: 10000, decayBp: 0, crumbleStage: 0, silenced: false, purseLeft: c.left, purseMax: 10 };
  const loop = c.t % LOOP;
  if (c.state === 'scaffold') {
    p.scaffoldBp = Math.min(9999, Math.floor(((c.t % 5000) / 5000) * 10000));
    p.hpBp = 5000;
  }
  if (c.state === 'paying') p.nextPayoutInMs = LOOP - loop;
  if (c.state === 'crumble' || c.state === 'collapse') {
    p.hpBp = 2000;
    p.crumbleStage = 2;
  }
  return p;
}

function label(text: string, x: number, y: number, size = 11, color = 0x2a2219): Text {
  const t = new Text({ text, style: { fontFamily: 'system-ui, sans-serif', fontSize: size, fill: color } });
  t.anchor.set(0.5, 0);
  t.position.set(x, y);
  return t;
}

function build(ctx: StageContext, sides: Side[], zoom: number): Scene {
  const { root, art } = ctx;
  const world = new Container();
  world.scale.set(zoom);
  root.addChild(world);
  const ground = new Graphics();
  world.addChild(ground);
  const layer = new Container();
  world.addChild(layer);
  const cells: Cell[] = [];
  const portraits: Sprite[] = [];
  let y = 10;
  for (const m of MINT_VISUALS) {
    for (const side of sides) {
      y += ROW;
      ground.rect(0, y, COL * (STATES.length + 1.6), 30).fill(0x7c7058);
      ground.rect(0, y, COL * (STATES.length + 1.6), 3).fill(0x938668);
      world.addChild(label(`${m.id} (${m.age}) ${side === 0 ? 'you' : 'foe'}`, 90, y - 128, 12, 0x3a2a10));
      STATES.forEach((s, i) => {
        const x = 64 + i * COL;
        const make = (): FortView => {
          const v = art.createFort({ visualId: `fort.${m.id}`, side, teamPreset: 'default', kind: 'mint' });
          layer.addChild(v.root);
          return v;
        };
        const left = s === 'half' ? 5 : s === 'last' ? 1 : s === 'paying' ? 10 : 8;
        cells.push({ view: make(), make, state: s, t: 0, x, y, left });
        world.addChild(label(s, x, y + 8));
      });
      // the card portrait beside the row
      const px = 64 + STATES.length * COL;
      const rowY = y;
      void art.portrait({ card: m.id, size: 192, side }).then(async (url) => {
        if (!url) return;
        const img = new Image();
        img.src = url;
        await img.decode();
        const sp = new Sprite(Texture.from(img));
        sp.anchor.set(0.5, 1);
        sp.position.set(px, rowY + 2);
        sp.width = 92;
        sp.height = 92;
        world.addChild(sp);
        portraits.push(sp);
      });
    }
  }
  return {
    update(dt: number): void {
      for (const c of cells) {
        c.t += dt;
        const loop = c.t % LOOP;
        const wrapped = loop < (c.t - dt) % LOOP;
        if (c.state === 'paying' && wrapped) c.left = c.left <= 1 ? 10 : c.left - 1;
        if (c.state === 'hit' && wrapped) c.view.play('hit');
        if ((c.state === 'collapse' || c.state === 'close') && c.t % 3200 < (c.t - dt) % 3200) {
          c.view.destroy();
          c.view = c.make();
          if (c.state === 'close') c.left = 1;
        }
        c.view.setPose(pose(c));
        const a = c.t % 3200;
        if (c.state === 'collapse' && a >= 700 && a - dt < 700) c.view.play('collapse');
        if (c.state === 'close' && a >= 700 && a - dt < 700) {
          c.left = 0;
          c.view.setPose(pose(c));
          c.view.play('close');
        }
        c.view.update(dt);
      }
    },
    destroy(): void {
      for (const c of cells) c.view.destroy();
      world.destroy({ children: true });
    },
  };
}

export default function MintPage() {
  const q = new URLSearchParams(decodeURIComponent(window.location.hash).split('/')[1] ?? '');
  const [sides, setSides] = useState<Side[]>(q.get('sides') === '0' ? [0] : q.get('sides') === '1' ? [1] : [0, 1]);
  const [zoom, setZoom] = useState(Number(q.get('zoom') ?? '1') || 1);
  useEffect(() => {
    document.title = title;
  }, []);
  const rows = MINT_VISUALS.length * sides.length;
  return (
    <div style={{ background: '#cdbf9f', minHeight: '100%', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ padding: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <b>The Mint</b>
        <button onClick={() => setSides([0, 1])}>both</button>
        <button onClick={() => setSides([0])}>you</button>
        <button onClick={() => setSides([1])}>foe</button>
        <button onClick={() => setZoom(zoom >= 2 ? 1 : zoom + 0.5)}>zoom {zoom}</button>
        <span>Battle with it: ?dev=1&amp;mint=1</span>
      </div>
      <PixiStage
        testId="mint-stage"
        height={Math.ceil((rows * ROW + 60) * zoom)}
        preset="default"
        tier={null}
        quality="high"
        freezeAtMs={null}
        background={0xbcd0dc}
        deps={[sides.join(','), zoom]}
        build={(ctx) => build(ctx, sides, zoom)}
      />
    </div>
  );
}
