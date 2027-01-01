/**
 * Signatures drop 3, M0 (DESIGN A18.17.18, B15.5; PLAN-3 6.1 item 2): the shared state slots, their hash tags and the
 * compile stubs are inert. On live, drop-1, drop-2 and fixture content every stub compiles to nothing and no slot ever
 * appears in the state (so none reaches the hash; the goldens hold the hashes byte-identical). On a fixture copy that
 * carries the drop-3 and Samurai fields, the stubs read them, the slots are set at spawn, and each slot moves the hash.
 * (Item 15's `merge15` overlay does not exist yet: its content is checked here when it lands.)
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, CompiledContent, UnitDef } from '@/contracts';
import { contentFor } from '@/content/drops';
import { devClearLane, devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { rulesFor } from '../rules';
import { arena, fixture, fixtureSig1, matchConfig, runMatch, scriptedPlayer, sideConfig, STRATEGIES } from './helpers';
import { rt, sigFixture } from './sigHelpers';
import { sig3aFixture } from './signatures3aHelpers';

const DIVE: AbilityDef = {
  kind: 'dive',
  everyMs: 6000,
  searchLu: 300,
  minTargets: 2,
  telegraphMs: 2000,
  shape: 'bomb',
  halfLu: 50,
  damage: 170,
  dmgType: 'blast',
  maxTargets: 6,
  sideLockoutMs: 2000,
  escortLu: 60,
};
const DRAW: AbilityDef = { kind: 'draw', readyMs: 6000, sheatheMs: 400, multBp: 20000, drawMs: 100, clearLu: 60 };

/** The frozen fixture with every drop-3 field and the First Cut on Stone cards (test data only). */
function drop3Fixture(o: { empSwitch?: boolean } = {}): CompiledContent {
  const empSwitch = o.empSwitch ?? true;
  return sigFixture({
    units: {
      bonker: (u: UnitDef) => ({ ...u, abilities: [...u.abilities, DRAW] }),
      pebbler: (u: UnitDef) => ({
        ...u,
        attacks: u.attacks.map((a, i) =>
          i === 0 ? { ...a, fuse: { delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true }, volley: 3, volleyStepLu: 40 } : a,
        ),
      }),
      tuskback: (u: UnitDef) => ({ ...u, abilities: [...u.abilities, { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }] }),
      spear_hunter: (u: UnitDef) => ({
        ...u,
        abilities: [
          ...u.abilities,
          { kind: 'emp', everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500, ...(empSwitch ? { hardlightOffMs: 3000 } : {}) },
          { kind: 'heal', hpPerSec: 100, radius: 160, targets: 2, pulseMs: 500, tags: ['mech'] },
          { kind: 'timeStop', everyMs: 14000, radius: 150, freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 1500, durationMs: 4000 }] },
        ],
        signature: { family: 'emp', strongKey: 'card.spear_hunter.strong', weakKey: 'card.spear_hunter.weak', counters: [], primed: true, variant: 'test' },
      }),
      mammoth_matriarch: (u: UnitDef) => ({ ...u, abilities: [...u.abilities, DIVE] }),
    },
  });
}

/** Every drop-3 compile stub is empty on this content. */
function expectStubsEmpty(c: CompiledContent, name: string): void {
  const r = rulesFor(c);
  expect(r.sig3, name).toEqual({ dive: false, hardlightOff: false, draw: false });
  for (const u of r.unitList) {
    const at = `${name} ${u.id}`;
    expect(u.dive, at).toBeNull();
    expect(u.hardlight, at).toBeNull();
    expect(u.healTags, at).toBe(0);
    expect(u.pulseStatuses, at).toEqual([]);
    expect(u.primed, at).toBe(false);
    expect(u.draw, at).toBeNull();
    for (const a of u.attacks) {
      expect(a.fuse, at).toBeNull();
      expect(a.volleyStep, at).toBe(0);
    }
  }
  for (const t of r.turretList) {
    expect(t.attack.fuse, `${name} ${t.id}`).toBeNull();
    expect(t.attack.volleyStep, `${name} ${t.id}`).toBe(0);
  }
}

const SLOTS = ['coverOffUntil', 'diveReadyTick', 'diveAt', 'draw'] as const;

/** A short scripted war; every tick no unit carries a drop-3 slot and no side a dive lockout. Returns the bad slot, or ''. */
function playWithoutSlots(c: CompiledContent): { bad: string; ticks: number; spawned: number } {
  const cfg = matchConfig({ seed: 7, format: 'short', content: c, sides: [sideConfig(c), sideConfig(c, { label: 'AI Test', isBot: true })] });
  let bad = '';
  const seen = new Set<number>();
  const r = runMatch(cfg, [scriptedPlayer(c, 0, 7, STRATEGIES.balanced!), scriptedPlayer(c, 1, 8, STRATEGIES.rush!)], {
    maxTicks: 4000,
    onTick: (sim) => {
      const s = simCtx(sim).s;
      for (const side of s.sides) if (bad === '' && side.diveLockTick !== undefined) bad = 'diveLockTick';
      for (const u of s.units) {
        seen.add(u.id);
        for (const k of SLOTS) if (bad === '' && u[k] !== undefined) bad = `${u.card}#${u.id} ${k}`;
      }
    },
  });
  return { bad, ticks: r.ticks, spawned: seen.size };
}

describe('drop 3 M0: inert on every content without the fields', () => {
  const contents: [string, () => CompiledContent][] = [
    ['live', () => contentFor({ signatures: 0 })],
    ['drop 1', () => contentFor({ signatures: 1 })],
    ['drop 2', () => contentFor({ signatures: 2 })],
    ['fixture', () => fixture],
    ['fixture signatures-1', () => fixtureSig1],
  ];

  it('compiles every stub to nothing', () => {
    for (const [name, c] of contents) expectStubsEmpty(c(), name);
  });

  for (const [name, c] of contents.slice(0, 3)) {
    it(`never puts a drop-3 slot into the state of a ${name} war`, () => {
      const r = playWithoutSlots(c());
      expect(r.bad).toBe('');
      expect(r.ticks).toBeGreaterThan(1000);
      expect(r.spawned).toBeGreaterThan(10);
    });
  }
});

describe('drop 3 M0: the stubs read the fields, the slots are set at spawn and hashed', () => {
  const c = drop3Fixture();
  const r = rulesFor(c);

  it('compiles each field into runtime units', () => {
    expect(r.sig3).toEqual({ dive: true, hardlightOff: true, draw: true });
    const fuse = r.units.pebbler!.attacks[0]!;
    expect(fuse.fuse).toEqual({ delayTicks: 40, nowBp: 3000, blastBp: 7000, radius: 40000, needsPlanter: true });
    expect(fuse.volleyStep).toBe(40000);
    expect(r.units.mammoth_matriarch!.dive).toMatchObject({ every: 120, search: 300000, minTargets: 2, telegraph: 40, shape: 'bomb', half: 50000, damage: 170, lockout: 40, escort: 60000 });
    expect(r.units.tuskback!.hardlight).toEqual({ cover: true, offTicks: 0 });
    const sh = r.units.spear_hunter!;
    expect(sh.hardlight).toEqual({ cover: false, offTicks: 60 });
    expect(sh.healTags).toBe(8); // TAG.mech
    expect(sh.pulseStatuses).toEqual([{ kind: 'mark', magnitudeBp: 1500, ticks: 80, amount: 0, frozen: false }]);
    expect(sh.primed).toBe(true);
    expect(r.units.bonker!.draw).toEqual({ readyTicks: 120, sheatheTicks: 8, multBp: 20000, drawTicks: 2, clear: 60000 });
  });

  it('sets each slot at spawn on its troops only, and the side lockout', () => {
    const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
    stepN(sim, 3);
    const ctx = simCtx(sim);
    expect(ctx.s.sides.map((s) => s.diveLockTick)).toEqual([0, 0]);
    const ids = Object.fromEntries(['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'mammoth_matriarch'].map((card) => [card, devSpawn(sim, 0, card).id]));
    const u = (card: string) => rt(sim, ids[card]!);
    expect(u('tuskback').coverOffUntil).toBe(0);
    expect(u('mammoth_matriarch').diveReadyTick).toBe(3);
    expect(u('mammoth_matriarch').diveAt).toBeUndefined();
    expect(u('bonker').draw).toEqual({ phase: 'ready', tick: 3 });
    for (const card of ['pebbler', 'spear_hunter']) for (const k of SLOTS) expect(u(card)[k], `${card} ${k}`).toBeUndefined();
    expect(u('bonker').coverOffUntil).toBeUndefined();
    expect(u('tuskback').draw).toBeUndefined();
  });

  it('moves the hash when any slot changes', () => {
    const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
    const ctx = simCtx(sim);
    const tusk = rt(sim, devSpawn(sim, 0, 'tuskback').id);
    const diver = rt(sim, devSpawn(sim, 1, 'mammoth_matriarch').id);
    const samurai = rt(sim, devSpawn(sim, 0, 'bonker').id);
    const hashes = new Set<number>([hashState(ctx.s)]);
    const change = (f: () => void): void => {
      f();
      const h = hashState(ctx.s);
      expect(hashes.has(h)).toBe(false);
      hashes.add(h);
    };
    change(() => (tusk.coverOffUntil = 60));
    change(() => (diver.diveReadyTick = 120));
    change(() => (diver.diveAt = { x: 900000, tick: 40 }));
    change(() => (diver.diveAt = { x: 900000, tick: 41 }));
    change(() => (samurai.draw = { phase: 'spent', tick: 5 }));
    change(() => (ctx.s.sides[1].diveLockTick = 40));
  });

  it('gives hardlight troops no switch slot when no EMP switches hardlight off', () => {
    const c2 = drop3Fixture({ empSwitch: false });
    expect(rulesFor(c2).sig3.hardlightOff).toBe(false);
    const sim = arena({ content: c2, sides: [sideConfig(c2), sideConfig(c2, { isBot: true })] });
    expect(rt(sim, devSpawn(sim, 0, 'tuskback').id).coverOffUntil).toBeUndefined();
  });

  it('runs a whole war on the fields with the slots of unbuilt kinds inert', () => {
    const r = runMatch(
      matchConfig({ seed: 3, format: 'short', content: c, sides: [sideConfig(c), sideConfig(c, { label: 'AI Test', isBot: true })] }),
      [scriptedPlayer(c, 0, 3, STRATEGIES.balanced!), scriptedPlayer(c, 1, 4, STRATEGIES.rush!)],
      { maxTicks: 3000 },
    );
    expect(r.ticks).toBeGreaterThan(1000);
    // Nothing changes a slot before its kind is built. The dive is live since SIM-A3's K3a (its own tests cover
    // `diveAt` and `diveLockTick`), and the First Cut since SIM-C3 (`signatures3c.draw.test.ts`), so only the hardlight
    // slot is checked here; SIM-B3 drops it in the commit that builds the rule (the lead's ruling, PLAN-3 section 14).
    for (const u of simCtx(r.sim).s.units) {
      if (u.coverOffUntil !== undefined) expect(u.coverOffUntil).toBe(0);
    }
  });
});

describe('devClearLane (dev and preview pages) with drop 3 pending impacts', () => {
  it('drops a pending Fuse charge with the lane, so nothing lands on a cleared lane, and hashes like a fresh list', () => {
    const c3 = sig3aFixture();
    const sim = arena({ content: c3, sides: [sideConfig(c3, { plan: { warPath: 9 } }), sideConfig(c3, { isBot: true, plan: { warPath: 9 } })] });
    devSpawn(sim, 0, 'sticky_bomber', { p: 980 });
    devSpawn(sim, 1, 'tankette', { p: 1000 });
    const ctx = simCtx(sim);
    for (let i = 0; i < 200 && (ctx.s.delayed?.length ?? 0) === 0; i += 1) stepN(sim, 1);
    expect(ctx.s.delayed?.length ?? 0).toBeGreaterThan(0);
    devClearLane(sim);
    expect(ctx.s.delayed).toEqual([]);
    expect(ctx.s.units).toEqual([]);
    // an empty list hashes like an absent one
    const cleared = hashState(ctx.s);
    delete ctx.s.delayed;
    expect(hashState(ctx.s)).toBe(cleared);
    ctx.s.delayed = [];
    // the charge's blast tick passes with no fuse event and no hit
    const ev = stepN(sim, 80);
    expect(ev.filter((e) => e.e === 'fuse' || e.e === 'hit')).toEqual([]);
  });
});
