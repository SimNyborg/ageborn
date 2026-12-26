/**
 * Level marks (P3 phase 1, design 4.5): the switch, the tier from the level trim, the loose parse of the marks bundle
 * and kit, the piece choice, the runtime's placement on the frame on screen (position, turn, foreshortening,
 * visibility), the pop, the tassel's spring, the lift of the over-head stack, and the shipped Stone files (every Stone
 * troop has its three marks, every spot has its kit piece, every frame is in range).
 */
import { Container, Rectangle, Sprite, Texture, TextureSource } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { damageSlug } from '../damage/families';
import { LevelMarksStore, choosePiece, isMarksSource, marksAgeOf, parseKit, parseMarksBundle, parseMarksUnit, type KitSheet } from '../levelMarks/store';
import { LEVEL_MARKS_LIVE, levelMarksEnabled, levelMarksOverride } from '../levelMarks/switch';
import { frameAt, markTierOf, packFrames, type MarksBundle, type MarksKit } from '../levelMarks/types';
import { MARK_FADE_MS, MARK_POP_MS, UnitLevelMarks } from '../levelMarks/unitMarks';
import { LEVY_KEYS } from '../forts';
import { AtlasAdapter } from '../adapters/atlas';
import { createArtProvider } from '../provider';
import { MANIFEST } from '../manifest';
import { MARKS_AGES } from '../levelMarks/store';
import { MARKED_AGES, nextMarkKey } from '@/ui/screens/cardDetail/levelMarks';
import { braceSquash, MARK_BRACE_MS, trimSweep, TRIM_SWEEP_MS } from '../levelMarks/unitMarks';

const source = new TextureSource({ width: 256, height: 256 });
function tex(w: number, h: number, ax = 0.5, ay = 0.5): Texture {
  return new Texture({ source, frame: new Rectangle(0, 0, w, h), defaultAnchor: { x: ax, y: ay } });
}

/** A kit sheet like the shipped one: pxPerLu 2, a token, a crest and a 3-segment tassel (native 16 lu). */
function sheet(): KitSheet {
  return {
    textures: {
      'stripes@7': tex(14, 8),
      'crescent@12': tex(24, 16, 0.5, 0.75),
      'crescent@26': tex(52, 34, 0.5, 0.75),
      'tassel@16.0': tex(4, 8, 0.5, 0),
      'tassel@16.1': tex(4, 8, 0.5, 0),
      'tassel@16.2': tex(8, 18, 0.5, 0),
    },
    data: {
      meta: {
        ageborn: {
          v: 1,
          age: 'stone',
          pxPerLu: 2,
          pieces: {
            'stripes@7': { tier: 4, piece: 'stripes', lu: 7 },
            'crescent@12': { tier: 7, piece: 'crescent', lu: 12 },
            'crescent@26': { tier: 7, piece: 'crescent', lu: 26 },
            'tassel@16.0': { tier: 10, piece: 'tassel', lu: 16, seg: 0, len: 3.4 },
            'tassel@16.1': { tier: 10, piece: 'tassel', lu: 16, seg: 1, len: 3.6 },
            'tassel@16.2': { tier: 10, piece: 'tassel', lu: 16, seg: 2, len: 9 },
            'ghost@9': { tier: 4, piece: 'ghost', lu: 9 },
          },
        },
      },
    },
  };
}

const BUNDLE = {
  v: 1,
  units: {
    bonker: {
      spots: [
        { id: 'token', tier: 4, piece: 'stripes', size: 7, layer: 'front' },
        { id: 'crest', tier: 7, piece: 'crescent', size: 15, layer: 'behind', turn: 12 },
        { id: 'motion', tier: 10, piece: 'tassel', size: 20, layer: 'front', turn: -25 },
      ],
      clips: {
        idle: {
          token: [[-2, 23, -1, 100, 100], [-2, 24, -2, 50, 35]],
          crest: [[-3, 68, -2, 100, 100], null],
          motion: [[-10, 71, -2, 100, 100], [-9, 72, -4, 100, 100]],
        },
      },
    },
    broken: { spots: [{ id: 'x', tier: 5, piece: 'stripes', size: 7 }], clips: {} },
  },
};

function kitAndBundle(): { kit: MarksKit; bundle: MarksBundle } {
  const kit = parseKit('stone', sheet());
  const bundle = parseMarksBundle(BUNDLE);
  if (!kit || !bundle) throw new Error('fixture');
  return { kit, bundle };
}

function storeWith(): LevelMarksStore {
  const s = new LevelMarksStore(
    () => Promise.reject(new Error('no fetch in tests')),
    () => Promise.reject(new Error('no sheet in tests')),
    () => '/',
    () => {},
  );
  const { kit, bundle } = kitAndBundle();
  s.add('stone', bundle, kit);
  return s;
}

function rig(slug = 'bonker'): { body: Container; base: Sprite; marks: UnitLevelMarks; store: LevelMarksStore } {
  const body = new Container();
  const team = new Sprite(Texture.EMPTY);
  const base = new Sprite(Texture.EMPTY);
  const flash = new Sprite(Texture.EMPTY);
  body.addChild(team, base, flash);
  const store = storeWith();
  const marks = new UnitLevelMarks({ body, after: base, slug, age: 'stone', seed: 7, store });
  return { body, base, marks, store };
}

const layer = (body: Container, label: string): Container | undefined => body.children.find((c) => c.label === label) as Container | undefined;

describe('the switch', () => {
  it('is off in the live game (the design does not turn the marks on)', () => {
    expect(LEVEL_MARKS_LIVE).toBe(false);
    expect(levelMarksEnabled('')).toBe(false);
    expect(levelMarksEnabled('?marks=1')).toBe(false);
  });
  it('turns on with ?dev=1&marks=1 only', () => {
    expect(levelMarksOverride('?dev=1&marks=1')).toBe(true);
    expect(levelMarksOverride('?marks=1&dev=1')).toBe(true);
    expect(levelMarksOverride('?dev=1')).toBe(false);
    expect(levelMarksOverride('?dev=0&marks=1')).toBe(false);
    expect(levelMarksEnabled('?dev=1&marks=1')).toBe(true);
    expect(levelMarksEnabled('', true)).toBe(true);
  });
});

describe('tiers', () => {
  it('reads the tier from the level trim (L4 bronze, L7 silver, L10 gold)', () => {
    expect(markTierOf('none')).toBe(0);
    expect(markTierOf('bronze')).toBe(4);
    expect(markTierOf('silver')).toBe(7);
    expect(markTierOf('gold')).toBe(10);
  });
});

describe('parsing', () => {
  it('keeps good units and drops broken ones', () => {
    const b = parseMarksBundle(BUNDLE);
    expect(b && Object.keys(b.units)).toEqual(['bonker']);
    expect(b?.units['bonker']?.spots.map((s) => s.turn)).toEqual([0, 12, -25]);
    expect(parseMarksBundle({ v: 2, units: {} })).toBeNull();
    expect(parseMarksBundle(null)).toBeNull();
    expect(parseMarksUnit({ spots: [] })).toBeNull();
  });
  it('drops a frame list that does not fit', () => {
    const u = parseMarksUnit({ spots: BUNDLE.units.bonker.spots, clips: { idle: { token: [[1, 2, 3]], crest: [null, [1, 2, 3, 4, 5]] } } });
    expect(u?.clips['idle']?.['token']).toBeUndefined();
    const crest = u?.clips['idle']?.['crest'];
    expect(frameAt(crest, 0)).toBeNull();
    expect(frameAt(crest, 1)).toEqual([1, 2, 3, 4, 5]);
    // past the end: the last frame
    expect(frameAt(crest, 9)).toEqual([1, 2, 3, 4, 5]);
  });
  it('packs frames losslessly at the bundle\'s precision (0.1 lu, whole degrees and percents)', () => {
    const p = packFrames([[-12.3, 133.5, -158, 93, 80], null, [0.04, -0.06, 4, 101, 0]]);
    expect(frameAt(p, 0)).toEqual([-12.3, 133.5, -158, 93, 80]);
    expect(frameAt(p, 1)).toBeNull();
    expect(frameAt(p, 2)).toEqual([0, -0.1, 4, 101, 0]);
    expect(frameAt(undefined, 0)).toBeNull();
  });
  it('reads a kit sheet, skipping pieces without a texture', () => {
    const kit = parseKit('stone', sheet());
    expect(kit?.pxPerLu).toBe(2);
    expect(kit?.pieces.has('ghost@9')).toBe(false);
    expect(kit?.pieces.get('tassel@16.2')?.len).toBe(9);
    expect(parseKit('stone', { textures: {}, data: {} })).toBeNull();
  });
  it('tells marks sources and ages apart', () => {
    expect(isMarksSource('art/marks/stone.kit.json')).toBe(true);
    expect(isMarksSource('art/units/stone/bonker.json')).toBe(false);
    expect(marksAgeOf('art/units/stone/bonker@x.json')).toBe('stone');
    expect(marksAgeOf('unit.bonker')).toBeNull();
  });
});

describe('piece choice', () => {
  it('picks the size class closest by ratio, with all its segments', () => {
    const { kit } = kitAndBundle();
    expect(choosePiece(kit, 'crescent', 15)?.parts[0]?.name).toBe('crescent@12');
    expect(choosePiece(kit, 'crescent', 20)?.parts[0]?.name).toBe('crescent@26');
    const t = choosePiece(kit, 'tassel', 20);
    expect(t?.parts.map((p) => p.name)).toEqual(['tassel@16.0', 'tassel@16.1', 'tassel@16.2']);
    expect(t?.scale).toBeCloseTo(20 / 16);
    expect(choosePiece(kit, 'nothing', 10)).toBeNull();
  });
});

describe('the runtime', () => {
  it('adds nothing to the view below L4', () => {
    const { body, marks } = rig();
    marks.setTier(0);
    marks.update(16);
    marks.layout(0.5);
    expect(body.children.length).toBe(3);
  });

  it('wears the marks of its tier and below, crest behind, token and tassel in front', () => {
    const { body, base, marks } = rig();
    marks.setTier(4);
    expect(layer(body, 'levelMarks')?.children.length).toBe(1);
    expect(layer(body, 'levelMarksBehind')).toBeUndefined();
    expect(body.getChildIndex(layer(body, 'levelMarks') as Container)).toBe(body.getChildIndex(base) + 1);
    marks.setTier(10);
    expect(layer(body, 'levelMarks')?.children.length).toBe(4);
    expect(body.getChildIndex(layer(body, 'levelMarksBehind') as Container)).toBe(0);
    expect(layer(body, 'levelMarksBehind')?.children.length).toBe(1);
    marks.setTier(4);
    expect(layer(body, 'levelMarks')?.children.length).toBe(1);
    expect(layer(body, 'levelMarksBehind')?.children.length).toBe(0);
  });

  it('places a token on its spot for the frame, foreshortened, and hides it when covered', () => {
    const { body, marks } = rig();
    marks.setTier(4);
    marks.setFrame('idle', 0);
    marks.update(0);
    marks.layout(0.5);
    const s = layer(body, 'levelMarks')?.children[0] as Sprite;
    expect(s.visible).toBe(true);
    // lu -> sheet px at 0.5 lu per px: x2, y up
    expect(s.position.x).toBeCloseTo(-4);
    expect(s.position.y).toBeCloseTo(-46);
    expect(s.rotation).toBeCloseTo((1 * Math.PI) / 180);
    // size 7 / class 7, a 2 px/lu page on a 0.5 lu/px sheet: drawn 1:1
    expect(s.scale.x).toBeCloseTo(1);
    expect(s.scale.y).toBeCloseTo(1);
    expect(s.alpha).toBeCloseTo(1);
    // frame 1: half turned away (foreshortened) and barely visible (35% -> transparent)
    marks.setFrame('idle', 1);
    marks.layout(0.5);
    expect(s.visible).toBe(false);
  });

  it('keeps a crest mostly at size when its frame turns away, and hides it on a frame without a spot', () => {
    const { body, marks } = rig();
    marks.setTier(7);
    marks.setFrame('idle', 0);
    marks.update(0);
    marks.layout(0.5);
    const c = layer(body, 'levelMarksBehind')?.children[0] as Sprite;
    expect(c.visible).toBe(true);
    expect(c.rotation).toBeCloseTo((-(-2 + 12) * Math.PI) / 180);
    expect(c.scale.x).toBeCloseTo(15 / 12);
    marks.setFrame('idle', 1);
    marks.layout(0.5);
    expect(c.visible).toBe(false);
    // an unknown clip hides the marks too (as the damage marks)
    marks.setFrame('stun', 0);
    marks.layout(0.5);
    expect(c.visible).toBe(false);
  });

  it('pops a mark that arrives by a level-up, but not one the troop was made with', () => {
    const { body, marks } = rig();
    marks.setTier(4);
    marks.setFrame('idle', 0);
    marks.update(16);
    marks.layout(0.5);
    const tok = layer(body, 'levelMarks')?.children[0] as Sprite;
    expect(tok.scale.x).toBeCloseTo(1);
    marks.setTier(7);
    marks.update(0);
    marks.layout(0.5);
    const crest = layer(body, 'levelMarksBehind')?.children[0] as Sprite;
    expect(crest.scale.x).toBeCloseTo((15 / 12) * 1.25);
    marks.update(MARK_POP_MS * 0.5);
    marks.layout(0.5);
    // the overshoot: under 1 around two thirds in
    marks.update(MARK_POP_MS * 0.2);
    marks.layout(0.5);
    expect(crest.scale.x).toBeLessThan(15 / 12);
    marks.update(MARK_POP_MS);
    marks.layout(0.5);
    expect(crest.scale.x).toBeCloseTo(15 / 12);
  });

  it('fades instead of popping with Reduce motion', () => {
    const { body, marks } = rig();
    marks.setMotion({ reduce: true, lite: false });
    marks.setTier(4);
    marks.setTier(7);
    marks.setFrame('idle', 0);
    marks.update(MARK_FADE_MS / 2);
    marks.layout(0.5);
    const crest = layer(body, 'levelMarksBehind')?.children[0] as Sprite;
    expect(crest.scale.x).toBeCloseTo(15 / 12);
    expect(crest.alpha).toBeCloseTo(0.5, 1);
  });

  it('hangs the tassel as a chain that settles after a kick', () => {
    const { body, marks } = rig();
    marks.setTier(10);
    marks.setFrame('idle', 0);
    marks.update(16);
    marks.layout(0.5);
    const segs = (layer(body, 'levelMarks')?.children ?? []).slice(1) as Sprite[];
    expect(segs.length).toBe(3);
    // each segment hangs from the end of the one above
    const [a, b] = segs as [Sprite, Sprite];
    const th = -a.rotation;
    const len = 3.4 * (20 / 16) * 2;
    expect(b.position.x - a.position.x).toBeCloseTo(Math.sin(th) * len, 3);
    expect(b.position.y - a.position.y).toBeCloseTo(Math.cos(th) * len, 3);
    marks.pop();
    let peak = 0;
    for (let i = 0; i < 30; i++) {
      marks.update(16);
      marks.layout(0.5);
      peak = Math.max(peak, Math.abs(-a.rotation * (180 / Math.PI) + 25));
    }
    expect(peak).toBeGreaterThan(2);
    for (let i = 0; i < 400; i++) marks.update(16);
    marks.layout(0.5);
    // back near its rest lean (the breeze keeps it within a couple of degrees)
    expect(Math.abs(-a.rotation * (180 / Math.PI) + 25)).toBeLessThan(4);
  });

  it('halves the sway with Reduce motion', () => {
    const swing = (reduce: boolean): number => {
      const { body, marks } = rig();
      marks.setMotion({ reduce, lite: false });
      marks.setTier(10);
      marks.setFrame('idle', 0);
      marks.update(16);
      marks.pop();
      let peak = 0;
      const a = (layer(body, 'levelMarks')?.children ?? [])[1] as Sprite;
      for (let i = 0; i < 40; i++) {
        marks.update(16);
        marks.layout(0.5);
        peak = Math.max(peak, Math.abs(-a.rotation * (180 / Math.PI) + 25));
      }
      return peak;
    };
    const full = swing(false);
    expect(swing(true)).toBeLessThan(full * 0.65);
  });

  it('reports how high its crest reaches (the over-head lift), 0 below L7', () => {
    const { marks } = rig();
    marks.setTier(4);
    expect(marks.topLu()).toBe(0);
    marks.setTier(7);
    // crest at 68 lu, its texture reaching 16 px * 0.75 / 2 px/lu = 6 lu above its anchor, at 15/12
    expect(marks.topLu()).toBeCloseTo(68 + 6 * (15 / 12));
  });

  it('picks the marks up once they arrive, and a skin wears its unit\'s', () => {
    const body = new Container();
    const base = new Sprite(Texture.EMPTY);
    body.addChild(base);
    const store = new LevelMarksStore(
      () => Promise.reject(new Error('404')),
      () => Promise.reject(new Error('404')),
      () => '/',
      () => {},
    );
    const marks = new UnitLevelMarks({ body, after: base, slug: 'bonker@ember', age: 'stone', seed: 1, store });
    marks.setTier(10);
    marks.update(16);
    expect(body.children.length).toBe(1);
    const { kit, bundle } = kitAndBundle();
    store.add('stone', bundle, kit);
    marks.update(16);
    expect(layer(body, 'levelMarks')?.children.length).toBe(4);
  });
});

describe('the shipped Stone marks', () => {
  // read at test time (never bundled into the game)
  const files = import.meta.glob<unknown>('/public/art/marks/stone*.json', { eager: true, import: 'default' });
  const bundle = parseMarksBundle(files['/public/art/marks/stone.json']);
  const kitJson = files['/public/art/marks/stone.kit.hd.json'] as { frames: Record<string, unknown>; meta: { ageborn: { pieces: Record<string, { piece: string }> } } };
  const lowJson = files['/public/art/marks/stone.kit.json'] as { frames: Record<string, unknown> };
  // the 20 cards (summons, levies, forts and the dummy are hidden: they wear no marks)
  const stone = Object.values(content.units).filter((u) => u.age === 'stone' && !('hidden' in u && u.hidden));

  it('has a bundle and both kit pages with the same pieces', () => {
    expect(bundle).not.toBeNull();
    expect(Object.keys(lowJson.frames).sort()).toEqual(Object.keys(kitJson.frames).sort());
  });

  it('has all 20 Stone troops, each with a token, a crest and a moving piece the kit has', () => {
    expect(stone.length).toBe(20);
    const pieces = new Set(Object.values(kitJson.meta.ageborn.pieces).map((p) => p.piece));
    for (const u of stone) {
      const def = MANIFEST[`unit.${u.id}`];
      expect(def, u.id).toBeDefined();
      const slug = damageSlug(def?.source ?? '');
      const e = bundle?.units[slug];
      expect(e, slug).toBeDefined();
      const tiers = new Set(e?.spots.map((s) => s.tier));
      expect([...tiers].sort((a, b) => a - b), slug).toEqual([4, 7, 10]);
      for (const s of e?.spots ?? []) expect(pieces.has(s.piece), `${slug} ${s.piece}`).toBe(true);
      // every spot is placed in the idle, walk and attack clips
      for (const clip of ['idle', 'walk', 'attack']) for (const s of e?.spots ?? []) expect(e?.clips[clip]?.[s.id]?.n ?? 0, `${slug} ${clip} ${s.id}`).toBeGreaterThan(0);
    }
  });

  it('keeps each L7 crest at least 10 lu and each L10 piece at least 12 lu (design 4.2)', () => {
    for (const [slug, e] of Object.entries(bundle?.units ?? {})) {
      const crest = e.spots.filter((s) => s.tier === 7);
      const motion = e.spots.filter((s) => s.tier === 10);
      // every crest is one piece of at least 10 lu (review round 1: a spread crest of small caps vanished at 1x)
      expect(crest.length, slug).toBe(1);
      expect(crest[0]?.size ?? 0, slug).toBeGreaterThanOrEqual(10);
      expect(Math.max(...motion.map((s) => s.size)), slug).toBeGreaterThanOrEqual(12);
    }
  });
});

describe('the round-1 review (L4 at DPR 2, L7 at 1x)', () => {
  const files = import.meta.glob<unknown>('/public/art/marks/stone.json', { eager: true, import: 'default' });
  const bundle = parseMarksBundle(files['/public/art/marks/stone.json']);
  // the beasts, riders and Legendaries wear their token on a flank or a blanket that never turns away
  const humanoids = ['atlatl_thrower', 'beast_caller', 'bolas_thrower', 'bonker', 'boulder_hurler', 'drum_shaman', 'herbalist', 'hide_shield', 'pebbler', 'pelt_rager', 'rockfall_shaman', 'spear_hunter', 'torch_runner'];

  it('shows every humanoid token in at least 70% of its idle and walk frames', () => {
    for (const slug of humanoids) {
      const e = bundle?.units[slug];
      const token = e?.spots.find((s) => s.tier === 4);
      expect(token, slug).toBeDefined();
      let seen = 0;
      let all = 0;
      for (const clip of ['idle', 'walk']) {
        const p = e?.clips[clip]?.[token?.id ?? ''];
        for (let i = 0; i < (p?.n ?? 0); i++) {
          all++;
          if ((frameAt(p, i)?.[4] ?? 0) >= 70) seen++;
        }
      }
      expect(all, slug).toBeGreaterThan(0);
      expect(seen / all, slug).toBeGreaterThanOrEqual(0.7);
    }
  });

  it('keeps the five reworked crests large enough to read at 1x', () => {
    for (const [slug, min] of [['bonker', 15], ['drum_shaman', 15], ['hunting_wolves', 15], ['pelt_rager', 15], ['elk_chieftain', 15]] as const) {
      const crest = bundle?.units[slug]?.spots.find((s) => s.tier === 7);
      expect(crest?.piece, slug).toBe('crescent');
      expect(crest?.size ?? 0, slug).toBeGreaterThanOrEqual(min);
    }
  });

  // the share of a spot's idle and walk frames it shows in (visibility >= 70)
  const seenShare = (slug: string, tier: number): number => {
    const e = bundle?.units[slug];
    const spot = e?.spots.find((s) => s.tier === tier);
    let seen = 0;
    let all = 0;
    for (const clip of ['idle', 'walk']) {
      const p = e?.clips[clip]?.[spot?.id ?? ''];
      for (let i = 0; i < (p?.n ?? 0); i++) {
        all++;
        if ((frameAt(p, i)?.[4] ?? 0) >= 70) seen++;
      }
    }
    return all > 0 ? seen / all : 0;
  };

  it('shows the reworked crests (the Elk Chieftain\'s included, round 2) in at least 70% of idle and walk frames', () => {
    for (const slug of ['bonker', 'drum_shaman', 'hunting_wolves', 'pelt_rager', 'elk_chieftain']) {
      expect(seenShare(slug, 7), slug).toBeGreaterThanOrEqual(0.7);
    }
  });

  it('keeps the Elk Chieftain\'s crest off the antlers and the Bonker\'s tassel off the club (round 2)', () => {
    const elk = bundle?.units.elk_chieftain?.spots.find((s) => s.tier === 7);
    expect(elk?.size ?? 0).toBeGreaterThanOrEqual(20);
    // on the breast collar, below the jaw: lower than the tassel hanging from the antler palm (y is up, lu)
    const crest = frameAt(bundle?.units.elk_chieftain?.clips.idle?.crest, 0);
    const palm = frameAt(bundle?.units.elk_chieftain?.clips.idle?.motion, 0);
    expect(crest && palm && palm[1] - crest[1]).toBeGreaterThan(30);
    const tassel = bundle?.units.bonker?.spots.find((s) => s.tier === 10);
    expect(tassel?.size ?? 0).toBeGreaterThanOrEqual(24);
    expect(seenShare('bonker', 10)).toBeGreaterThanOrEqual(0.7);
  });

  it('gives no marks to a levy (it draws with its Common\'s sheet)', () => {
    expect(LEVY_KEYS.has('unit.cave_youth')).toBe(true);
    expect(LEVY_KEYS.has('unit.bonker')).toBe(false);
  });

  it('builds a levy\'s view with marks: false, so it wears none even with the marks on', () => {
    const g = globalThis as { location?: unknown };
    const saved = g.location;
    g.location = { search: '?dev=1&marks=1' };
    try {
      const def = MANIFEST['unit.bonker'];
      if (!def) throw new Error('unit.bonker');
      const art = createArtProvider({ warn: () => {} });
      const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
      const frames = (n: number): Texture[] => Array.from({ length: n }, () => new Texture());
      a.register(def.source, {
        luPerUnit: 1,
        heightLu: def.heightLu,
        animations: { idle: frames(2), walk: frames(2), attack: frames(2), hit: frames(1), die: frames(1) },
        clips: {
          idle: { durationsMs: [100, 100], loop: true },
          walk: { durationsMs: [100, 100], loop: true, naturalSpeedLuPerS: 60 },
          attack: { durationsMs: [100, 100], impactAt: 0.5 },
          hit: { durationsMs: [100] },
          die: { durationsMs: [100], hideUnitAtMs: 100 },
        },
      });
      const marksOf = (key: string): unknown =>
        (a.createUnit({ key, def, side: 0, teamPreset: 'default', seed: 3 }) as unknown as { lvl: unknown }).lvl;
      expect(marksOf('unit.bonker')).toBeInstanceOf(UnitLevelMarks);
      expect(marksOf('unit.cave_youth')).toBeNull();
    } finally {
      g.location = saved;
    }
  });
});

describe('the level-up moment (design 4.4)', () => {
  it('braces (squash) before the pop, then releases into a small stretch and settles', () => {
    expect(braceSquash(0)).toBe(0);
    expect(braceSquash(MARK_BRACE_MS / 2)).toBeGreaterThan(0.03);
    expect(braceSquash(MARK_BRACE_MS - 1)).toBeCloseTo(0.07, 2);
    expect(Math.min(...[60, 90, 120, 150].map((t) => braceSquash(MARK_BRACE_MS + t)))).toBeLessThan(0);
    expect(braceSquash(MARK_BRACE_MS + 180)).toBeCloseTo(0, 6);
  });
  it('sweeps the trim in from nothing with an overshoot', () => {
    expect(trimSweep(0)).toBe(0);
    expect(Math.max(...Array.from({ length: 30 }, (_, i) => trimSweep((i / 30) * TRIM_SWEEP_MS)))).toBeGreaterThan(1.05);
    expect(trimSweep(TRIM_SWEEP_MS)).toBe(1);
  });
  it('holds an armed mark hidden through the brace, then pops it with its bits', () => {
    const body = new Container();
    const base = new Sprite(Texture.EMPTY);
    body.addChild(base);
    const hits: (number | null)[] = [];
    const store = storeWith();
    const marks = new UnitLevelMarks({ body, after: base, slug: 'bonker', age: 'stone', seed: 3, store, onArrive: (_x, _y, b) => hits.push(b) });
    marks.setTier(4);
    marks.setFrame('idle', 0);
    marks.update(16);
    marks.arm(MARK_BRACE_MS);
    marks.setTier(7);
    marks.update(16);
    marks.layout(0.5);
    const crest = layer(body, 'levelMarksBehind')?.children[0] as Sprite;
    expect(crest.visible).toBe(false);
    expect(hits).toEqual([]);
    // (a step is capped at 100 ms)
    marks.update(MARK_BRACE_MS / 2);
    marks.update(MARK_BRACE_MS / 2);
    marks.layout(0.5);
    expect(crest.visible).toBe(true);
    expect(crest.scale.x).toBeGreaterThan(15 / 12);
    // the fixture kit has no `bits` colour: the view sheds its default
    expect(hits).toEqual([null]);
  });
});

describe('the Before paying line (design 4.4)', () => {
  it('covers the same ages as the kits', () => {
    expect([...MARKED_AGES].sort()).toEqual([...MARKS_AGES].sort());
  });
  it('names the L4 and L10 marks of a marked troop, only while the marks show', () => {
    expect(nextMarkKey({ kind: 'unit', age: 'stone', level: 3, on: true })).toEqual({ key: 'marks.stone.lv4', level: 4 });
    expect(nextMarkKey({ kind: 'unit', age: 'stone', level: 9, on: true })).toEqual({ key: 'marks.stone.lv10', level: 10 });
    expect(nextMarkKey({ kind: 'unit', age: 'stone', level: 6, on: true })).toBeNull();
    expect(nextMarkKey({ kind: 'unit', age: 'bronze', level: 3, on: true })).toEqual({ key: 'marks.bronze.lv4', level: 4 });
    // the last age has its kit too
    expect(nextMarkKey({ kind: 'unit', age: 'cosmic', level: 3, on: true })).toEqual({ key: 'marks.cosmic.lv4', level: 4 });
    expect(nextMarkKey({ kind: 'turret', age: 'stone', level: 3, on: true })).toBeNull();
    expect(nextMarkKey({ kind: 'unit', age: 'stone', level: 3, on: false })).toBeNull();
    expect(nextMarkKey({ kind: 'unit', age: 'stone', level: 3 })).toBeNull();
  });
  it('reads the bits colour from the kit', () => {
    const sh = sheet();
    (sh.data.meta?.ageborn as { pieces: Record<string, Record<string, unknown>> }).pieces['crescent@12']!['bits'] = '#EFE4C6';
    expect(parseKit('stone', sh)?.pieces.get('crescent@12')?.bits).toBe(0xefe4c6);
  });
});
