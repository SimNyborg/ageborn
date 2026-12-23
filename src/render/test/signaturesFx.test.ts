/**
 * The signature effects (DESIGN A18.17.10, queue items 51 and 52, drop 1; `src/visuals/effects/signatureRecipes.ts`):
 * every id of PLAN section 6 is in the manifest, every variant keeps the A11 colour rule, every effect plays to its end
 * inside the A18.17.1 tell budget, Lite draws less and Reduce motion drops the trails. Visual only: nothing here reads
 * or changes sim state. (A render test may cross layers: it checks the art the render's feel rules name.)
 */
import { Container, Sprite } from 'pixi.js';
import { afterEach, describe, expect, it } from 'vitest';
import type { EffectView } from '@/contracts/art';
import { effectColorRule } from '@/visuals/checks';
import { combatFxVariants, signatureFxVariants } from '@/visuals/effects/recipes';
import {
  FORMATION_GLYPH_LAYERS,
  GLYPH_RIM_LU,
  PIP_RIM_LU,
  SIGNATURE_FX_IDS,
  SIGNATURE_ICON_PUPPETS,
  SIGNATURE_PARTS,
  SIG_FORMATION_GLYPHS,
  SIG_MATS,
  SIG_STATE_ICONS,
  SIG_WAR_CRIES,
  STATE_ICON_LAYERS,
} from '@/visuals/effects/signatureRecipes';
import { defaultFeelConfig, signatureTuning } from '@/render/feelConfig';
import { MANIFEST } from '@/visuals/manifest';
import { getPart } from '@/visuals/parts/registry';
import { createArtProvider } from '@/visuals/provider';

const art = createArtProvider({ warn: () => {}, dpr: 1 });
const open: EffectView[] = [];

function play(id: string, o: Record<string, number> = {}): EffectView {
  const e = art.createEffect(id, o);
  e.playAt({ x: 0, y: 0 }, o);
  open.push(e);
  return e;
}

afterEach(() => {
  for (const e of open.splice(0)) e.destroy();
});

/** Every visible sprite drawn under a container (the effect's own and its nested recipes'). */
function sprites(c: Container): Sprite[] {
  const out: Sprite[] = [];
  for (const ch of c.children) {
    if (ch instanceof Sprite) {
      if (ch.visible) out.push(ch);
    } else if (ch instanceof Container) out.push(...sprites(ch));
  }
  return out;
}

function runOut(e: EffectView, step = 20, max = 12_000): number {
  let t = 0;
  while (!e.done && t < max) {
    e.update(step);
    t += step;
  }
  return t;
}

describe('signature effects: manifest and colour rule (A11, A18.17.10)', () => {
  it('registers every effect id of PLAN section 6 (plus the glyph and state players)', () => {
    for (const id of SIGNATURE_FX_IDS) expect(MANIFEST[id], id).toBeDefined();
    expect(SIGNATURE_FX_IDS).toEqual(
      expect.arrayContaining([
        'fx.momentum_trail',
        'fx.charge_hit',
        'fx.cover_glance',
        'fx.cover_arc',
        'fx.hardened_clink',
        'fx.shatter',
        'fx.aim_line',
        'fx.shove_dust',
        'fx.war_cry_ring',
        'fx.raider_trail',
        'fx.plunder_coins',
        'fx.formation_band',
        'fx.shield_glance',
        'fx.tortoise_lock',
      ]),
    );
  });

  it.each(signatureFxVariants().map((r) => [r.id, r] as const))('%s keeps the colour rule', (_id, r) => {
    expect(effectColorRule(r, getPart).share).toBeLessThanOrEqual(0.1);
  });

  it.each(SIGNATURE_PARTS.map((p) => [p] as const))('part %s exists and keeps the colour rule', (p) => {
    expect(getPart(p), p).toBeDefined();
    expect(effectColorRule({ id: p, durationMs: 1, sprites: [{ sprite: p, life: 1, keys: [{ t: 0 }] }] }, getPart).share).toBeLessThanOrEqual(0.1);
  });

  it('draws every glyph and state icon as a lane part and a manifest icon part', () => {
    expect(Object.keys(FORMATION_GLYPH_LAYERS).sort()).toEqual([...SIG_FORMATION_GLYPHS].sort());
    expect(Object.keys(STATE_ICON_LAYERS).sort()).toEqual([...SIG_STATE_ICONS].sort());
    for (const g of SIG_FORMATION_GLYPHS) expect(getPart(`icon.formation.${g}`), g).toBeDefined();
    for (const id of ['icon.state.charging', 'icon.state.aiming', 'icon.raid']) expect(getPart(id), id).toBeDefined();
    for (const p of SIGNATURE_ICON_PUPPETS) expect(getPart(p.id), p.id).toBeDefined();
    // the manifest lists them (the gallery and the UI reach them by id), with the team colour on their disc
    for (const p of SIGNATURE_ICON_PUPPETS) {
      expect(MANIFEST[p.id]?.source, p.id).toBe(p.id);
      expect(MANIFEST[p.id]?.team, p.id).toEqual({ kind: 'zones', zones: ['team'] });
    }
  });
});

describe('signature effects play inside the tell budget (A18.17.1: an event tell of at most about 400 ms)', () => {
  const ONE_SHOTS: [string, Record<string, number>, number][] = [
    ['fx.charge_hit', { dir: 1, size: 1 }, 540],
    ['fx.cover_glance', { dir: -1, mat: 1, shot: 0 }, 520],
    ['fx.cover_arc', { dir: 1, length: 60, side: 0 }, 460],
    ['fx.hardened_clink', { dir: 1, mat: 0, tier: 1 }, 460],
    ['fx.shatter', { dir: 1, mat: 2, pop: 1, size: 1 }, 800],
    ['fx.shove_dust', { dir: -1, size: 0, distance: 20 }, 640],
    ['fx.war_cry_ring', { variant: 1, radius: 200, heightLu: 64, side: 1 }, 800],
    ['fx.plunder_coins', {}, 820],
    ['fx.shield_glance', { dir: 1, shot: 0 }, 520],
    ['fx.tortoise_lock', { delayMs: 0 }, 600],
  ];

  it.each(ONE_SHOTS)('%s draws and ends', (id, o, max) => {
    const e = play(id, o);
    e.update(30);
    expect(sprites(e.root).length, id).toBeGreaterThan(0);
    expect(runOut(e)).toBeLessThanOrEqual(max);
  });

  it('the tortoise lock ripples: a delayed member slams later', () => {
    const e = play('fx.tortoise_lock', { delayMs: 120 });
    e.update(60);
    expect(sprites(e.root).length).toBe(0);
    e.update(80);
    expect(sprites(e.root).length).toBeGreaterThan(0);
    expect(runOut(e)).toBeLessThan(700);
  });

  it('plays every material, shot and war cry variant', () => {
    for (let mat = 0; mat < SIG_MATS.length; mat++) {
      for (const id of ['fx.cover_glance', 'fx.hardened_clink', 'fx.shatter']) {
        const e = play(id, { mat, shot: mat % 4, dir: mat % 2 === 0 ? 1 : -1 });
        expect(runOut(e), `${id} ${mat}`).toBeLessThan(1000);
      }
    }
    for (let variant = 0; variant < SIG_WAR_CRIES.length; variant++) expect(runOut(play('fx.war_cry_ring', { variant, radius: 180 }))).toBeLessThan(1000);
  });

  it('a trail kicks while it runs, then lets its dust settle and ends', () => {
    const e = play('fx.momentum_trail', { dir: 1, size: 1, durationMs: 300 });
    e.update(120);
    expect(sprites(e.root).length).toBeGreaterThan(2);
    expect(runOut(e)).toBeLessThan(1000);
    expect(runOut(play('fx.raider_trail', { dir: -1, durationMs: 320 }))).toBeLessThan(1000);
  });

  it('the trail\'s dust stays on the ground it was kicked from while the effect follows its unit', () => {
    const e = play('fx.momentum_trail', { dir: 1, size: 1, durationMs: 300 });
    e.update(16);
    const dust = sprites(e.root).filter((s) => s.tint === 0xe6dac2);
    expect(dust.length).toBeGreaterThan(0);
    const d = dust[0] as Sprite;
    const before = d.getGlobalPosition().x;
    // the unit runs on 40 lu: the root follows it, the dust does not
    e.root.position.x += 40;
    e.update(16);
    expect(Math.abs(d.getGlobalPosition().x - before)).toBeLessThan(6);
  });

  it('the loops (band, glyph, state pip, aim reticle) run for their duration and exit quickly with out: 1', () => {
    for (const [id, o] of [
      ['fx.formation_band', { side: 0, durationMs: 400 }],
      ['fx.formation_glyph', { side: 1, kind: 6, durationMs: 400 }],
      ['fx.state_icon', { side: 0, kind: 0, durationMs: 400 }],
      ['fx.aim_line', { side: 1, durationMs: 400 }],
    ] as const) {
      const e = play(id, o);
      e.update(100);
      expect(e.done, id).toBe(false);
      expect(sprites(e.root).length, id).toBeGreaterThan(0);
      expect(runOut(e), id).toBeLessThan(700);
    }
    for (const id of ['fx.formation_band', 'fx.formation_glyph', 'fx.state_icon', 'fx.aim_line']) expect(runOut(play(id, { out: 1, side: 0 })), id).toBeLessThanOrEqual(260);
  });
});

describe('signature effects: the F1 round (PLAN 10.3, F1-VIEW)', () => {
  it('a Hardened clink is as big as the blunt impact it replaces, in a dull grey, and Lite keeps all of it', () => {
    const hits = combatFxVariants();
    const sigs = signatureFxVariants();
    const peak = (r: FxRecipeLike, sprite: string): number => Math.max(...(r.sprites ?? []).filter((x) => x.sprite === sprite).flatMap((x) => x.keys.map((k) => k.sx ?? 0)));
    for (const tier of [0, 1]) {
      const hit = hits.find((r) => r.id === `fx.contact_spark/blunt/${tier}`) as FxRecipeLike;
      for (const mat of ['hide', 'metal']) {
        const clink = sigs.find((r) => r.id === `fx.hardened_clink/${mat}/${tier}`) as FxRecipeLike;
        expect(peak(clink, 'fx.sig.p.clinkStar'), `${mat} ${tier}`).toBeCloseTo(peak(hit, 'fx.p.flash'), 5);
        expect(peak(clink, 'fx.p.ring'), `${mat} ${tier}`).toBeCloseTo(peak(hit, 'fx.p.ring'), 5);
        // dull grey, not the warm impact: every tinted sprite within 16 levels across its channels
        for (const x of clink.sprites ?? []) {
          if (typeof x.tint !== 'number') continue;
          const ch = [(x.tint >> 16) & 255, (x.tint >> 8) & 255, x.tint & 255];
          expect(Math.max(...ch) - Math.min(...ch), x.sprite).toBeLessThanOrEqual(16);
        }
        const lite = sigs.find((r) => r.id === `fx.hardened_clink/${mat}/${tier}/lite`) as FxRecipeLike;
        expect(lite.sprites?.map((x) => x.sprite)).toEqual(clink.sprites?.map((x) => x.sprite));
      }
    }
    // the same keys draw the same size: the clink's star is the impact star's shape (seven points, radius 10), on an ink rim
    const reach = (id: string): number => {
      const n = (getPart(id)?.layers[0]?.d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
      let r = 0;
      for (let i = 0; i + 1 < n.length; i += 2) r = Math.max(r, Math.hypot(n[i] ?? 0, n[i + 1] ?? 0));
      return r;
    };
    expect(reach('fx.sig.p.clinkStar')).toBeCloseTo(reach('fx.p.flash'), 2);
    expect(getPart('fx.sig.p.clinkStar')?.layers[0]?.zone).toBe('pitch');
  });

  it('every glyph and state pip draws its white shape on an ink rim, about 1 px at the size it is drawn (3:1 or better)', () => {
    const t = signatureTuning(defaultFeelConfig);
    const lanes: [string, number, number][] = [
      ...SIG_FORMATION_GLYPHS.map((g): [string, number, number] => [`fx.sig.p.glyph.${g}`, GLYPH_RIM_LU, t.glyphPx]),
      ...SIG_STATE_ICONS.map((x): [string, number, number] => [`fx.sig.p.state.${x}`, PIP_RIM_LU, t.iconPx]),
    ];
    for (const [id, rim, px] of lanes) {
      const layers = getPart(id)?.layers ?? [];
      const inks = layers.filter((l) => l.zone === 'pitch');
      const shapes = layers.filter((l) => l.zone !== 'pitch');
      expect(inks.length, id).toBe(shapes.length);
      expect(inks.map((l) => l.d), id).toEqual(shapes.map((l) => l.d));
      // under the shapes, wide enough to show about a pixel outside them where the glyph is drawn (17.2 lu across)
      expect(layers.indexOf(inks[inks.length - 1] as (typeof layers)[number]), id).toBeLessThan(layers.indexOf(shapes[0] as (typeof layers)[number]));
      for (const l of inks) {
        expect(l.line, id).toBe(rim);
        expect((rim / 2) * (px / 17.2), id).toBeGreaterThanOrEqual(0.99);
      }
    }
    // the white shape against its rim: far above 3:1 (the warm near-black pitch)
    const lum = (c: number): number => {
      const f = (v: number): number => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(((c >> 16) & 255) / 255) + 0.7152 * f(((c >> 8) & 255) / 255) + 0.0722 * f((c & 255) / 255);
    };
    expect((1 + 0.05) / (lum(0x3a342e) + 0.05)).toBeGreaterThan(3);
    // the formation glyphs are drawn at 20 px at least (review 9: the Shield Wall's was 17)
    expect(t.glyphPx).toBeGreaterThanOrEqual(20);
  });

  it('a spoiled swing\'s fizzle keeps its broken arc and puff in Lite; Reduce motion only fades them where they broke', () => {
    const sigs = signatureFxVariants();
    const high = sigs.find((r) => r.id === 'fx.swing_fizzle') as FxRecipeLike;
    const lite = sigs.find((r) => r.id === 'fx.swing_fizzle/lite') as FxRecipeLike;
    const reduce = sigs.find((r) => r.id === 'fx.swing_fizzle/reduce') as FxRecipeLike;
    // Lite keeps every shard and the puff (High's sprites less its sputters)
    expect(high.sprites?.slice(0, lite.sprites?.length).map((x) => x.sprite)).toEqual(lite.sprites?.map((x) => x.sprite));
    expect(lite.particles ?? []).toHaveLength(0);
    for (const x of reduce.sprites ?? []) if (x.sprite === 'fx.sig.p.arcSeg') expect(new Set(x.keys.map((k) => k.r ?? 0)).size, 'no spin').toBe(1);
    // High adds three sputters; the shards are cream on an ink rim like the glyphs (they read over the hit's flash)
    expect(high.sprites?.length).toBe((lite.sprites?.length ?? 0) + 3);
    expect(reduce.sprites?.map((x) => x.sprite)).toEqual(lite.sprites?.map((x) => x.sprite));
    expect(getPart('fx.sig.p.arcSeg')?.layers.map((l) => l.zone)).toEqual(['pitch', '#F4EFE6']);
    const e = play('fx.swing_fizzle', { dir: -1, lite: 1 });
    e.update(110);
    expect(sprites(e.root).length).toBeGreaterThanOrEqual(4);
    expect(runOut(e)).toBeLessThanOrEqual(400);
  });

  it('a stagger\'s daze is three stars over the head in High, Lite and Reduce motion, gone within about 400 ms', () => {
    const modes: Record<string, number>[] = [{}, { lite: 1 }, { reduce: 1 }];
    for (const o of modes) {
      const e = play('fx.stagger_daze', o);
      e.update(90);
      expect(sprites(e.root), JSON.stringify(o)).toHaveLength(3);
      expect(runOut(e), JSON.stringify(o)).toBeLessThanOrEqual(440);
    }
    // the stars settle above the HP bar (the anchor is 6 lu over the crown; the bar fills the 6 lu over that):
    // their lowest point clears it, in every mode
    const outer = 6.4;
    for (const r of signatureFxVariants().filter((x) => x.id.startsWith('fx.stagger_daze'))) {
      for (const sp of r.sprites ?? []) {
        const settled = sp.keys.find((k) => k.t >= 0.3 && k.t <= 0.7);
        expect((settled?.y ?? 0) + outer * (settled?.sy ?? 1), r.id).toBeLessThan(-6);
      }
    }
  });

  it('the Cover zone is a ground loop: it sweeps in, stays and fades out with out: 1, the same in Lite', () => {
    const z = play('fx.cover_zone', { side: 1 });
    z.update(400);
    expect(z.done).toBe(false);
    expect(sprites(z.root).length).toBe(3);
    const out = play('fx.cover_zone', { side: 1, out: 1 });
    expect(runOut(out)).toBeLessThanOrEqual(260);
    const lite = play('fx.cover_zone', { side: 0, lite: 1, reduce: 1 });
    lite.update(200);
    expect(sprites(lite.root).length).toBe(3);
  });
});

type FxRecipeLike = { id: string; sprites?: readonly { sprite: string; keys: readonly { sx?: number; r?: number }[]; tint?: number | 'team' }[]; particles?: readonly unknown[] };

describe('signature effects: Lite and Reduce motion (A18.17.1)', () => {
  it('the shell\'s break kicks dust in High, rings in Lite and draws nothing with Reduce motion', () => {
    const high = play('fx.tortoise_lock', { break: 1, dir: 1 });
    high.update(40);
    const lite = play('fx.tortoise_lock', { break: 1, dir: 1, lite: 1 });
    lite.update(40);
    const reduce = play('fx.tortoise_lock', { break: 1, dir: 1, reduce: 1 });
    reduce.update(40);
    expect(sprites(high.root).length).toBeGreaterThan(sprites(lite.root).length);
    expect(sprites(lite.root).length).toBeGreaterThan(0);
    expect(sprites(reduce.root)).toHaveLength(0);
    // Reduce motion's lock: the clack and the ring, no dust
    const lock = play('fx.tortoise_lock', { dir: 1, reduce: 1 });
    lock.update(40);
    const lockHigh = play('fx.tortoise_lock', { dir: 1 });
    lockHigh.update(40);
    expect(sprites(lock.root).length).toBeLessThan(sprites(lockHigh.root).length);
  });

  const count = (id: string, o: Record<string, number>, at = 30): number => {
    const e = play(id, o);
    e.update(at);
    return sprites(e.root).length;
  };

  it('Lite draws fewer pieces and keeps the tell', () => {
    for (const id of ['fx.charge_hit', 'fx.shatter', 'fx.war_cry_ring', 'fx.cover_glance']) {
      const high = count(id, { dir: 1, size: 1, mat: 2, pop: 1, variant: 2, radius: 200 });
      const lite = count(id, { dir: 1, size: 1, mat: 2, pop: 1, variant: 2, radius: 200, lite: 1 });
      expect(lite, id).toBeLessThan(high);
      expect(lite, id).toBeGreaterThan(0);
    }
  });

  it('Reduce motion drops the trails but keeps the glyphs, the icons and the one-shot tells', () => {
    expect(count('fx.momentum_trail', { dir: 1, reduce: 1, durationMs: 300 }, 100)).toBe(0);
    expect(count('fx.raider_trail', { dir: 1, reduce: 1, durationMs: 300 }, 100)).toBe(0);
    expect(count('fx.formation_glyph', { reduce: 1, kind: 0 }, 200)).toBeGreaterThan(0);
    expect(count('fx.state_icon', { reduce: 1, kind: 1 }, 200)).toBeGreaterThan(0);
    expect(count('fx.charge_hit', { reduce: 1 })).toBeGreaterThan(0);
    expect(count('fx.cover_glance', { reduce: 1 })).toBeGreaterThan(0);
  });
});
