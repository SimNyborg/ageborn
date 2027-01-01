/**
 * The Mints' Blender sheets (MINT-ART, `art/blender/world/mints.py`): every Mint marked `sheet` has its sheet at both
 * densities and its card stills, with the clips the lane view plays (body per crumble stage, the five work poses, the
 * idle loop, the five heap stages, shutter, scaffold, rubble), each with its team layer and the `mint` meta; the view
 * draws the sheet once it loads (the code drawing stands in until then), picks its frames from the sim's state (the
 * wind-up, the strike, the heap, the crumble, the rubble) and the provider hands it the sheet.
 */
import { type Container, Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import type { FortPose } from '@/contracts/art';
import { WorldAtlas, type WorldSheet } from '../adapters/worldAtlas';
import { fortSheetSource, MINT_VISUALS } from '../forts';
import { BROKEN_STAGE, MINT_WINDUP_MS, MintFortView, SWAP_MS } from '../fortViews/mintFortView';
import { MANIFEST } from '../manifest';
import { createArtProvider } from '../provider';

interface MintJson {
  animations: Record<string, string[]>;
  meta: { ageborn: { kind?: string; fortKind?: string; age?: string; material?: string; heightLu: number; footLu?: number; mint?: { work: string; idle: string; coinLu?: number[] } } };
}
const SHEETS = import.meta.glob<MintJson>(['/public/art/forts/*/*.json'], { eager: true, import: 'default' });
const FILES = new Set(Object.keys(import.meta.glob('/public/art/forts/*/*.png', { query: '?url', import: 'default' })));
const CLIPS: Record<string, number> = { body: 4, work: 5, idle: 6, heap: 5, shutter: 1, scaffold: 1, rubble: 1, flag: 6 };

const pose = (o: Partial<FortPose> = {}): FortPose => ({ x: 0, y: 0, hpBp: 10000, scaffoldBp: 10000, decayBp: 0, crumbleStage: 0, silenced: false, purseLeft: 10, purseMax: 10, ...o });

describe('installed Mint sheets', () => {
  const withSheet = MINT_VISUALS.filter((m) => m.sheet);

  it('has every Mint sheet at both densities with its card stills', () => {
    for (const m of withSheet) {
      const src = `/public/${fortSheetSource(m.age, m.id)}`;
      expect(SHEETS[src], src).toBeDefined();
      expect(SHEETS[src.replace(/\.json$/, '.hd.json')], src).toBeDefined();
      for (const ext of ['.png', '.hd.png', '.portrait.png', '.portrait_team.png']) expect(FILES.has(src.replace(/\.json$/, ext)), `${src} ${ext}`).toBe(true);
    }
  });

  it('carries the clips the Mint view plays, each with its team layer, and the mint meta', () => {
    for (const m of withSheet) {
      for (const hd of [false, true]) {
        const src = `/public/${fortSheetSource(m.age, m.id)}`;
        const j = SHEETS[hd ? src.replace(/\.json$/, '.hd.json') : src];
        if (!j) continue;
        const a = j.meta.ageborn;
        expect(a.kind, m.id).toBe('fort');
        expect(a.fortKind, m.id).toBe('mint');
        expect(a.age, m.id).toBe(m.age);
        expect(['wood', 'stone', 'metal', 'energy'], m.id).toContain(a.material);
        expect(a.heightLu, m.id).toBeGreaterThanOrEqual(70);
        expect(a.heightLu, m.id).toBeLessThanOrEqual(104);
        for (const [c, n] of Object.entries(CLIPS)) {
          expect(j.animations[c]?.length, `${m.id}.${c}`).toBe(n);
          expect(j.animations[`${c}_team`]?.length, `${m.id}.${c}_team`).toBe(n);
        }
        expect(['front', 'back'], m.id).toContain(a.mint?.work);
        expect(['front', 'back'], m.id).toContain(a.mint?.idle);
        expect(a.mint?.coinLu?.length, m.id).toBe(2);
      }
    }
  });

  it('is what the manifest routes each Mint with a sheet to', () => {
    for (const m of withSheet) expect(MANIFEST[`fort.${m.id}`]?.source, m.id).toBe(fortSheetSource(m.age, m.id));
  });
});

describe('the Mint view on its sheet', () => {
  const SRC = 'art/forts/stone/gold_sluice.json';

  function sheet(): WorldSheet {
    const t = Texture.WHITE;
    const animations: Record<string, Texture[]> = {};
    for (const [c, n] of Object.entries(CLIPS)) {
      // distinct textures per frame, so the test can tell which frame shows
      animations[c] = Array.from({ length: n }, () => new Texture({ source: t.source }));
      animations[`${c}_team`] = Array.from({ length: n }, () => t);
    }
    return {
      animations,
      luPerUnit: 1,
      meta: { heightLu: 88, pxPerLu: 1.23, clips: { idle: { durationsMs: [130, 130, 130, 130, 130, 130] } }, ...({ kind: 'fort', fortKind: 'mint', footLu: 30, mint: { work: 'front', idle: 'front', coinLu: [20, 30] }, flag: { crumbleMax: 2, z: 'back' } } as object) },
    };
  }

  function view(): { v: MintFortView; s: WorldSheet; atlas: WorldAtlas } {
    const atlas = new WorldAtlas((s) => s, () => Promise.reject(new Error('no fetch in tests')));
    const s = sheet();
    atlas.register(SRC, s);
    const art = createArtProvider({ dpr: 1, worldPxPerLu: 1 });
    const def = MANIFEST['fort.gold_sluice'];
    if (!def) throw new Error('no manifest entry');
    const v = new MintFortView({ def, side: 0, age: 'stone', teamColor: 0x2f7df6, decor: art.procedural.baker, seed: 5, sheets: atlas, source: SRC });
    return { v, s, atlas };
  }

  type Inner = { sa: { body: { base: { texture: Texture } }; work: { base: { texture: Texture } }; heap: { base: { texture: Texture } }; idle: { base: { texture: Texture } }; rubble: { c: { visible: boolean } }; shutter: { c: { visible: boolean } } } | null; strikeT: number };

  it('draws the sheet and picks its frames from the state: wind-up, strike, heap, crumble, idle, close', () => {
    const { v, s } = view();
    const inner = v as unknown as Inner;
    expect(v.sheetDrawn).toBe(true);
    const fr = (c: string, i: number): Texture | undefined => s.animations[c]?.[i];
    v.setPose(pose());
    v.update(16);
    expect(inner.sa?.work.base.texture).toBe(fr('work', 0));
    expect(inner.sa?.heap.base.texture).toBe(fr('heap', 4));
    // the wind-up over the last 350 ms, the strike on the payout, then back to rest
    v.setPose(pose({ nextPayoutInMs: MINT_WINDUP_MS * 0.1 }));
    v.update(16);
    expect(inner.sa?.work.base.texture).toBe(fr('work', 3));
    v.setPose(pose({ purseLeft: 9, nextPayoutInMs: 10000 }));
    v.update(16);
    expect(inner.sa?.work.base.texture).toBe(fr('work', 4));
    for (let i = 0; i < 30; i++) v.update(16);
    expect(inner.sa?.work.base.texture).toBe(fr('work', 0));
    // the heap runs down in four stages
    v.setPose(pose({ purseLeft: 3, nextPayoutInMs: 10000 }));
    v.update(16);
    expect(inner.sa?.heap.base.texture).toBe(fr('heap', 2));
    // the idle loop runs while it stands
    const seen = new Set<Texture>();
    for (let i = 0; i < 60; i++) {
      v.update(16);
      seen.add(inner.sa?.idle.base.texture as Texture);
    }
    expect(seen.size).toBeGreaterThan(3);
    // crumble stages swap the body frame
    v.setPose(pose({ purseLeft: 3, hpBp: 3000, crumbleStage: 2 }));
    expect(inner.sa?.body.base.texture).toBe(fr('body', 2));
    // the close drops the shutter
    v.setPose(pose({ purseLeft: 0 }));
    v.play('close');
    v.update(16);
    expect(inner.sa?.shutter.c.visible).toBe(true);
    v.destroy();
  });

  it('leaves its rubble when broken', () => {
    const { v } = view();
    const inner = v as unknown as Inner;
    v.setPose(pose({ purseLeft: 6, hpBp: 900, crumbleStage: 3 }));
    v.play('die');
    for (let i = 0; i < 60; i++) v.update(16);
    expect(inner.sa?.rubble.c.visible).toBe(true);
    v.destroy();
  });

  it('closes with the sheet\'s own shutter only: the code stand-in\'s plank never shows on a sheet Mint', () => {
    const { v } = view();
    const inner = v as unknown as { shutter: Container; sa: { shutter: { c: Container } } };
    v.setPose(pose({ purseLeft: 1 }));
    v.update(16);
    v.setPose(pose({ purseLeft: 0 }));
    v.play('close');
    let sheetShutterSeen = false;
    // through the drop (380 ms) and the fade (to about 1.2 s)
    for (let t = 0; t < 1400; t += 16) {
      v.update(16);
      expect(inner.shutter.visible, `code shutter at ${t} ms`).toBe(false);
      sheetShutterSeen ||= inner.sa.shutter.c.visible;
    }
    expect(sheetShutterSeen).toBe(true);
    v.destroy();
  });

  it('still drops the code plank shutter on the stand-in', () => {
    const art = createArtProvider({ dpr: 1, worldPxPerLu: 1 });
    const def = MANIFEST['fort.gold_sluice'];
    if (!def) throw new Error('no manifest entry');
    const v = new MintFortView({ def, side: 0, age: 'stone', teamColor: 0x2f7df6, decor: art.procedural.baker, seed: 5 });
    const inner = v as unknown as { shutter: Container };
    v.setPose(pose({ purseLeft: 0 }));
    v.play('close');
    for (let i = 0; i < 30; i++) v.update(16);
    expect(inner.shutter.visible).toBe(true);
    expect(inner.shutter.scale.y).toBeGreaterThan(0.9);
    v.destroy();
  });

  it('starts on its crumbled body when the view is made mid-match at low HP', () => {
    const { v, s } = view();
    const inner = v as unknown as Inner;
    v.setPose(pose({ hpBp: 2500, crumbleStage: 3 }));
    expect(inner.sa?.body.base.texture).toBe(s.animations['body']?.[3]);
    v.update(16);
    expect(inner.sa?.body.base.texture).toBe(s.animations['body']?.[3]);
    v.destroy();
  });

  it('lowers its flag past the sheet meta crumbleMax, as every fort does, and keeps it through the fall', () => {
    const { v } = view();
    const flag = (): boolean => (v as unknown as { sa: { flag: { c: Container } | null } }).sa.flag?.c.visible ?? false;
    v.setPose(pose());
    v.update(16);
    expect(flag()).toBe(true);
    v.setPose(pose({ hpBp: 4000, crumbleStage: 2 }));
    v.update(16);
    expect(flag()).toBe(true);
    v.setPose(pose({ hpBp: 1500, crumbleStage: 3 }));
    for (let i = 0; i < 10; i++) {
      v.update(16);
      expect(flag()).toBe(false);
    }
    v.play('collapse');
    v.update(16);
    expect(flag()).toBe(true);
    v.destroy();
  });

  it('starts with its flag down when the view is made at crumble stage 3', () => {
    const { v } = view();
    v.setPose(pose({ hpBp: 1500, crumbleStage: 3 }));
    v.update(16);
    expect((v as unknown as { sa: { flag: { c: Container } | null } }).sa.flag?.c.visible).toBe(false);
    v.destroy();
  });

  it('keeps the scaffold outside the reveal mask while it builds', () => {
    const { v } = view();
    const inner = v as unknown as { sa: { scaffold: { c: Container }; art: Container } };
    v.setPose(pose({ scaffoldBp: 4000 }));
    for (let i = 0; i < 5; i++) v.update(16);
    expect(inner.sa.art.mask).toBeTruthy();
    expect(inner.sa.scaffold.c.visible).toBe(true);
    for (let c: Container | null = inner.sa.scaffold.c; c; c = c.parent) expect(c.mask, c.label).toBeFalsy();
    v.destroy();
  });

  it('stops the idle loop once broken and leans and darkens the machine and heap with the ruin', () => {
    const { v, s } = view();
    const inner = v as unknown as { sa: { work: { c: Container; base: { tint: number } }; heap: { c: Container }; idle: { base: { texture: Texture } }; body: { base: { tint: number } } } };
    v.setPose(pose({ hpBp: 3000, crumbleStage: BROKEN_STAGE }));
    const seen = new Set<Texture>();
    for (let i = 0; i < 60; i++) {
      v.update(16);
      seen.add(inner.sa.idle.base.texture);
    }
    expect([...seen]).toEqual([s.animations['idle']?.[0]]);
    expect(inner.sa.work.c.rotation).not.toBe(0);
    expect(inner.sa.heap.c.rotation).not.toBe(0);
    expect(inner.sa.work.base.tint & 0xff).toBeLessThan(inner.sa.body.base.tint & 0xff);
    v.destroy();
  });

  it('flashes every drawn layer on a hit, not only the body', () => {
    const { v } = view();
    const inner = v as unknown as { sa: { flashes: { of: { base: { texture: Texture } }; s: { visible: boolean; texture: Texture } }[] } };
    v.setPose(pose());
    v.update(16);
    v.flash(120);
    v.update(16);
    expect(inner.sa.flashes.length).toBe(4);
    for (const f of inner.sa.flashes) {
      expect(f.s.visible).toBe(true);
      expect(f.s.texture).toBe(f.of.base.texture);
    }
    v.destroy();
  });

  it('crossfades from the code stand-in when its sheet arrives late', async () => {
    const art = createArtProvider({ dpr: 1, worldPxPerLu: 1 });
    const def = MANIFEST['fort.gold_sluice'];
    if (!def) throw new Error('no manifest entry');
    let resolve: (s: WorldSheet) => void = () => undefined;
    const late = new Promise<WorldSheet>((r) => (resolve = r));
    const sheets = { get: () => undefined, ensure: () => late } as unknown as WorldAtlas;
    const v = new MintFortView({ def, side: 0, age: 'stone', teamColor: 0x2f7df6, decor: art.procedural.baker, seed: 5, sheets, source: SRC });
    v.setPose(pose());
    v.update(16);
    resolve(sheet());
    await late;
    await Promise.resolve();
    const inner = v as unknown as { sa: { art: Container } | null; building: Container };
    expect(inner.sa).not.toBeNull();
    expect(inner.sa?.art.alpha).toBe(0);
    expect(inner.building.visible).toBe(true);
    v.update(SWAP_MS / 2);
    expect(inner.sa?.art.alpha).toBeGreaterThan(0.2);
    expect(inner.building.alpha).toBeLessThan(0.8);
    v.update(SWAP_MS);
    expect(inner.sa?.art.alpha).toBe(1);
    expect(inner.building.visible).toBe(false);
    v.destroy();
  });

  it('keeps the tool at rest under Reduce motion', () => {
    const { v, s } = view();
    v.setMotion({ reduce: true, lite: false });
    v.setPose(pose({ nextPayoutInMs: 100 }));
    v.update(16);
    expect((v as unknown as Inner).sa?.work.base.texture).toBe(s.animations['work']?.[0]);
    v.destroy();
  });

  it('draws the code stand-in until its sheet arrives, and with no sheet at all', () => {
    const art = createArtProvider({ dpr: 1, worldPxPerLu: 1 });
    const def = MANIFEST['fort.gold_sluice'];
    if (!def) throw new Error('no manifest entry');
    const v = new MintFortView({ def, side: 1, age: 'stone', teamColor: 0xf28a1e, decor: art.procedural.baker, seed: 5 });
    expect(v.sheetDrawn).toBe(false);
    v.setPose(pose());
    v.update(16);
    v.destroy();
  });
});

describe('the provider hands a Mint its sheet', () => {
  it('builds every Mint with a sheet from it, and lets go of the sheet when the view goes', () => {
    const art = createArtProvider({ dpr: 1, worldPxPerLu: 1 });
    for (const m of MINT_VISUALS.filter((x) => x.sheet)) {
      const v = art.createFort({ visualId: `fort.${m.id}`, side: 0, teamPreset: 'default', kind: 'mint' }) as MintFortView;
      expect(v, m.id).toBeInstanceOf(MintFortView);
      expect((v as unknown as { o: { source?: string | null } }).o.source, m.id).toMatch(new RegExp(`art/forts/${m.age}/${m.id}(\\.hd)?\\.json$`));
      expect(v.root.label).toBe(`fort:mint:${m.age}`);
      v.destroy();
    }
  });
});
