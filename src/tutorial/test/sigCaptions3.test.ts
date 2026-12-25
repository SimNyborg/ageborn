/**
 * Drop 3's first-seen captions (DESIGN A18.17.18 "Teaching", PLAN-3 6.8), on scripted streams until K3a, K3b and C3a
 * land: Fuse, Dive and the Sunder pulse go through the Sapper's urgent path (shown at once, waiting no longer than the
 * blast, the landing or the mark); the hardlight wall and the primed glint wait for the calm gate, and the glint shows
 * only on an enemy cycle spent on a bait. Live, drop-1 and drop-2 content carry none of the fields that fire them.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { contentFor, SIGNATURE_DROP_IDS } from '@/content/drops';
import type { AbilityDef, CompiledContent, UnitDef } from '@/contracts';
import { i18n } from '@/i18n';
import { drop3UiContent } from '@/ui/components/test/drop3Fixture';
import { PRIMED_BAIT_GOLD, SIG_CAPTION, SIG_DIVE_STRAFE_KEY, SignatureCaptions, sigCaptionKey, type CaptionGate } from '../hints';
import { Harness, config } from './helpers';

const FREE: CaptionGate = { otherOnScreen: false, calm: true };
const OTHER: CaptionGate = { otherOnScreen: true, calm: false };
const UNCALM: CaptionGate = { otherOnScreen: false, calm: false };

/** The drop-3 fixture with the ability fields the captions read (A18.17.18's starting values). */
function d3(): CompiledContent {
  const c = drop3UiContent();
  const units = { ...c.units };
  const withAbility = (id: string, f: (a: AbilityDef[]) => AbilityDef[]): void => {
    const u = units[id] as UnitDef;
    units[id] = { ...u, abilities: f(u.abilities) };
  };
  withAbility('barrier_trooper', (a) => [...a.filter((x) => x.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }]);
  withAbility('sandbag_carrier', (a) => [...a.filter((x) => x.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] }]);
  withAbility('gravity_sage', (a) =>
    a.map((x) => (x.kind === 'timeStop' ? { ...x, everyMs: 14000, radius: 120, freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] } : x)),
  );
  withAbility('emp_saboteur', (a) => a.map((x) => (x.kind === 'emp' ? { ...x, radius: 120, hardlightOffMs: 3000 } : x)));
  return { ...c, units };
}

const D3 = d3();
const harness = (): Harness => new Harness(config({ content: D3 }));

describe('drop-3 captions: the strings', () => {
  it('lead with the chip word in the template, and the glint says what to do', () => {
    const lead: Record<string, string> = { fuse: 'Fuse', dive: 'Dive', diveStrafe: 'Dive', coverHardlight: 'Cover', sunderPulse: 'Sunder' };
    for (const [k, word] of Object.entries(lead)) {
      const text = i18n.t(`hint.sig.${k}`);
      expect(text, k).toMatch(new RegExp(`^${word}: [a-z].*\\. [A-Z][^.]*\\.$`));
      // the copy guide: no em dash, no "lu", no exclamation, fits the bubble in two lines at 844 x 390
      expect(text, k).not.toMatch(/—|\blu\b|!/);
      expect(text.length, k).toBeLessThanOrEqual(125);
    }
    expect(i18n.t('hint.sig.primed')).toBe('A glint means its ability is ready. Spend it on a cheap troop, then send your wave.');
    expect(SIG_DIVE_STRAFE_KEY).toBe('hint.sig.diveStrafe');
    // the strafe line never promises that walking clears it (A18.17.18: a strafe cannot be walked off)
    expect(i18n.t(SIG_DIVE_STRAFE_KEY)).not.toMatch(/moving|bomb|shadow/);
    expect(i18n.t('hint.sig.dive')).toMatch(/shadow/);
  });

  // Every number in a drop-3 string is read from the data (PLAN-3 2.9): checked on CONTENT-3's overlay once it exists.
  const sig3 = SIGNATURE_DROP_IDS.includes(3) ? contentFor({ signatures: 3 }) : null;
  it.skipIf(sig3 === null)('quote the numbers the drop-3 data holds', () => {
    const c = sig3!;
    const secs = (key: string): number[] => [...i18n.t(key).matchAll(/(\d+) s\b/g)].map((m) => Number(m[1]));
    for (const u of Object.values(c.units)) {
      for (const a of u.attacks) if (a.fuse) expect(secs('hint.sig.fuse'), u.id).toEqual([a.fuse.delayMs / 1000]);
      for (const ab of u.abilities) {
        if (ab.kind === 'dive') expect(secs(ab.shape === 'strafe' ? SIG_DIVE_STRAFE_KEY : 'hint.sig.dive'), u.id).toEqual([ab.telegraphMs / 1000]);
        if (ab.kind === 'timeStop' && ab.statuses?.length) {
          const mark = ab.statuses.find((s) => s.kind === 'mark')!;
          expect(secs('hint.sig.sunderPulse'), u.id).toEqual([mark.durationMs / 1000]);
          expect(i18n.t('hint.sig.sunderPulse'), u.id).toContain(`${mark.magnitudeBp / 100}%`);
        }
      }
    }
  });
});

describe('drop-3 captions: Fuse, Dive and the pulse warn at once', () => {
  it("warn of an enemy charge on the player's troop past the calm, replacing a calmer caption, never of the player's own", () => {
    const h = harness();
    const mine = h.addUnit(0, 'tankette', 2000);
    const theirs = h.addUnit(1, 'tankette', 9000);
    const bomberA = h.addUnit(1, 'sticky_bomber', 1900);
    const bomberB = h.addUnit(0, 'sticky_bomber', 9100);
    const c = new SignatureCaptions();
    expect(c.update(h.input([{ e: 'charged', id: mine.id, on: true }]), FREE).show?.family).toBe('momentum');
    h.advance(10);
    // the player's own bomber on an enemy hull, and the other phases, warn of nothing
    expect(c.update(h.input([{ e: 'fuse', id: theirs.id, by: bomberB.id, phase: 'stuck', x: 9000, blastTick: h.state.tick + 40 }]), UNCALM).show).toBeNull();
    for (const phase of ['blast', 'dud'] as const) expect(c.update(h.input([{ e: 'fuse', id: mine.id, by: bomberA.id, phase, x: 2000, blastTick: h.state.tick }]), UNCALM).show).toBeNull();
    const r = c.update(h.input([{ e: 'fuse', id: mine.id, by: bomberA.id, phase: 'stuck', x: 2000, blastTick: h.state.tick + 40 }]), UNCALM);
    expect(r.ended).toBe('sig.momentum');
    expect(r.show?.textKey).toBe('hint.sig.fuse');
    expect(c.waiting()).toEqual([{ family: 'momentum', textKey: 'hint.sig.momentum' }]);
  });

  it('let a Fuse warning wait only until its blast, and never carry it', () => {
    const h = harness();
    const mine = h.addUnit(0, 'tankette', 2000);
    const bomber = h.addUnit(1, 'sticky_bomber', 1900);
    const c = new SignatureCaptions();
    const blastTick = h.state.tick + 40;
    expect(c.update(h.input([{ e: 'fuse', id: mine.id, by: bomber.id, phase: 'stuck', x: 2000, blastTick }]), OTHER).show).toBeNull();
    expect(c.waiting()).toEqual([]);
    h.advance(39);
    expect(c.update(h.input(), OTHER).show).toBeNull();
    // the screen frees on the blast tick: too late, the charge has blown
    h.advance(1);
    expect(c.update(h.input(), FREE).show).toBeNull();
    expect(c.active).toBe(false);
    // the next charge still warns
    expect(c.update(h.input([{ e: 'fuse', id: mine.id, by: bomber.id, phase: 'stuck', x: 2000, blastTick: h.state.tick + 40 }]), FREE).show?.family).toBe('fuse');
  });

  it("warn of an enemy dive on its shadow or strip, in the shape's own words, until it lands; never of the player's own", () => {
    const h = harness();
    const enemyBomber = h.addUnit(1, 'dive_bomber', 4000);
    const enemyStrafer = h.addUnit(1, 'star_fighter', 4000);
    const ownBomber = h.addUnit(0, 'dive_bomber', 3000);
    const dive = (id: number, shape: 'bomb' | 'strafe', phase: 'telegraph' | 'strike' | 'spoiled' = 'telegraph') =>
      ({ e: 'dive' as const, id, phase, shape, x: 3500_000, halfLu: 50, impactTick: h.state.tick + 40 });
    const own = new SignatureCaptions();
    expect(own.update(h.input([dive(ownBomber.id, 'bomb')]), UNCALM).show).toBeNull();
    expect(own.update(h.input([dive(enemyBomber.id, 'bomb', 'strike'), dive(enemyBomber.id, 'bomb', 'spoiled')]), UNCALM).show).toBeNull();
    const bomb = new SignatureCaptions();
    expect(bomb.update(h.input([dive(enemyBomber.id, 'bomb')]), UNCALM).show?.textKey).toBe('hint.sig.dive');
    const strafe = new SignatureCaptions();
    expect(strafe.update(h.input([dive(enemyStrafer.id, 'strafe')]), UNCALM).show?.textKey).toBe(SIG_DIVE_STRAFE_KEY);
    // one Dive caption per profile, whichever shape came first
    expect(strafe.shown()).toEqual({ 'sig.dive': 1 });
    // a dive met while another text shows waits only until it lands
    const late = new SignatureCaptions();
    late.update(h.input([dive(enemyBomber.id, 'bomb')]), OTHER);
    h.advance(40);
    expect(late.update(h.input(), FREE).show).toBeNull();
  });

  it("warn of a Sunder pulse on either side, for as long as its mark lasts; a Clock Titan's stun is no pulse", () => {
    const h = harness();
    const enemyHermit = h.addUnit(1, 'gravity_sage', 5000);
    const ownHermit = h.addUnit(0, 'gravity_sage', 3000);
    const titan = h.addUnit(1, 'chrono_titan', 5000);
    const pulse = (id: number) => ({ e: 'abilityUsed' as const, id, ability: 'timeStop' as const, x: 5000_000 });
    expect(new SignatureCaptions().update(h.input([pulse(titan.id)]), UNCALM).show).toBeNull();
    expect(new SignatureCaptions().update(h.input([pulse(ownHermit.id)]), UNCALM).show?.textKey).toBe('hint.sig.sunderPulse');
    const c = new SignatureCaptions();
    c.update(h.input([pulse(enemyHermit.id)]), OTHER);
    // the mark lasts 4 s (80 ticks): the warning waits as long, then is dropped
    h.advance(79);
    c.update(h.input(), OTHER);
    expect(c.active).toBe(true);
    h.advance(1);
    expect(c.update(h.input(), FREE).show).toBeNull();
    expect(c.active).toBe(false);
  });
});

describe('drop-3 captions: the hardlight wall and the glint wait for a calm screen', () => {
  it('teach the hardlight wall from its glances, its Shield Wall and its switch; a sandbag wall keeps the plain Cover caption', () => {
    const h = harness();
    const barrier = h.addUnit(1, 'barrier_trooper', 5000);
    const barrier2 = h.addUnit(1, 'barrier_trooper', 5040);
    const sand = h.addUnit(1, 'sandbag_carrier', 5000);
    const sab = h.addUnit(0, 'emp_saboteur', 4900);
    const cases: [Parameters<Harness['input']>[0], string | null][] = [
      [[{ e: 'glanced', id: barrier.id, by: barrier.id, sourceId: 1, kind: 'cover', x: 0 }], 'coverHardlight'],
      [[{ e: 'glanced', id: barrier2.id, by: barrier.id, sourceId: 1, kind: 'shieldWall', x: 0 }], 'coverHardlight'],
      [[{ e: 'formed', side: 1, kind: 'shieldWall', ids: [barrier.id, barrier2.id] }], 'coverHardlight'],
      [[{ e: 'hardlight', id: barrier.id, on: false, by: sab.id, untilTick: 60 }], 'coverHardlight'],
      [[{ e: 'hardlight', id: barrier.id, on: true }], null],
      [[{ e: 'glanced', id: sand.id, by: sand.id, sourceId: 1, kind: 'cover', x: 0 }], 'cover'],
      [[{ e: 'formed', side: 1, kind: 'shieldWall', ids: [sand.id, barrier.id] }], 'cover'],
    ];
    for (const [evs, family] of cases) expect(new SignatureCaptions().update(h.input(evs), FREE).show?.family ?? null, JSON.stringify(evs)).toBe(family);
    // it waits for the calm gate (not urgent)
    const c = new SignatureCaptions();
    expect(c.update(h.input(cases[0]![0]), UNCALM).show).toBeNull();
    h.advance(1);
    expect(c.update(h.input(), FREE).show?.textKey).toBe(sigCaptionKey('coverHardlight'));
    // a player who saw the drop-1 Cover caption still meets the hardlight one
    const seen = new SignatureCaptions({ shown: { 'sig.cover': 1 } });
    expect(seen.update(h.input(cases[0]![0]), FREE).show?.family).toBe('coverHardlight');
  });

  it("show the glint once an enemy's primed dive is spent on a bait: one or two cheap troops in its circle", () => {
    const h = harness();
    const diver = h.addUnit(1, 'dive_bomber', 4000);
    // the dive's own warning has been seen, so only the glint can show here
    const C = (): SignatureCaptions => new SignatureCaptions({ shown: { 'sig.dive': 1 } });
    const at = 3000_000;
    const spent = (extra: Parameters<Harness['input']>[0] = []) => h.input([{ e: 'primed', id: diver.id, on: false }, { e: 'dive', id: diver.id, phase: 'telegraph', shape: 'bomb', x: at, halfLu: 50, impactTick: h.state.tick + 40 }, ...extra]);
    // nobody of the player's in the circle: no bait
    expect(C().update(spent(), FREE).show).toBeNull();
    const bait = h.addUnit(0, 'trench_raider', at + 30_000);
    expect(D3.units.trench_raider!.cost).toBeLessThanOrEqual(PRIMED_BAIT_GOLD);
    expect(C().update(spent(), FREE).show?.textKey).toBe('hint.sig.primed');
    // the cycle turning ready again, or the player's own diver, teach nothing
    expect(C().update(h.input([{ e: 'primed', id: diver.id, on: true }]), FREE).show).toBeNull();
    const own = h.addUnit(0, 'dive_bomber', 2000);
    expect(C().update(h.input([{ e: 'primed', id: own.id, on: false }]), FREE).show).toBeNull();
    // a troop outside the circle does not count; a third troop inside makes it a crowd, not a bait
    h.addUnit(0, 'trench_raider', at + 51_000);
    expect(C().update(spent(), FREE).show?.family).toBe('primed');
    h.addUnit(0, 'rifleman', at - 20_000);
    h.addUnit(0, 'rifleman', at - 40_000);
    expect(C().update(spent(), FREE).show).toBeNull();
    void bait;
  });

  it('count a dear troop as no bait, a summon always as one, and read the EMP and the pulse by their radius', () => {
    const h = harness();
    const sab = h.addUnit(1, 'emp_saboteur', 6000_000);
    const hermit = h.addUnit(1, 'gravity_sage', 9000_000);
    const tank = h.addUnit(0, 'tankette', 6000_000 - 100_000);
    expect(D3.units.tankette!.cost).toBeGreaterThan(PRIMED_BAIT_GOLD);
    expect(new SignatureCaptions().update(h.input([{ e: 'primed', id: sab.id, on: false }]), FREE).show).toBeNull();
    tank.x = 1000_000;
    const decoy = h.addUnit(0, 'tankette', 6000_000 - 110_000);
    decoy.summoned = true;
    expect(new SignatureCaptions().update(h.input([{ e: 'primed', id: sab.id, on: false }]), FREE).show?.family).toBe('primed');
    // outside the pulse's 120: no bait; inside: a bait
    const r = h.addUnit(0, 'rifleman', 9000_000 - 130_000);
    expect(new SignatureCaptions().update(h.input([{ e: 'primed', id: hermit.id, on: false }]), FREE).show).toBeNull();
    r.x = 9000_000 - 100_000;
    expect(new SignatureCaptions().update(h.input([{ e: 'primed', id: hermit.id, on: false }]), FREE).show?.family).toBe('primed');
  });

  it('carry a waiting glint or wall to the next match, shown once such a card is on the field; never a warning', () => {
    const h = harness();
    const barrier = h.addUnit(1, 'barrier_trooper', 5000);
    const mine = h.addUnit(0, 'tankette', 2000);
    const c = new SignatureCaptions();
    c.update(h.input([{ e: 'glanced', id: barrier.id, by: barrier.id, sourceId: 1, kind: 'cover', x: 0 }, { e: 'fuse', id: mine.id, by: barrier.id, phase: 'stuck', x: 0, blastTick: h.state.tick + 40 }]), OTHER);
    expect(c.waiting()).toEqual([{ family: 'coverHardlight', textKey: 'hint.sig.coverHardlight' }]);
    const next = new SignatureCaptions({ carried: c.waiting() });
    const empty = new Harness(config({ content: D3 }));
    expect(next.update(empty.input(), FREE).show).toBeNull();
    empty.addUnit(1, 'barrier_trooper', 5000);
    expect(next.update(empty.input(), FREE).show?.family).toBe('coverHardlight');
    expect(SIG_CAPTION.showTicks).toBe(100);
  });
});

describe('drop-3 captions stay off live, drop-1 and drop-2 content', () => {
  it('find no hardlight wall, no marking pulse and no primed card there', () => {
    for (const c of [content, contentFor({ signatures: 1 }), contentFor({ signatures: 2 })])
      for (const u of Object.values(c.units)) {
        expect(u.signature?.primed, u.id).toBeUndefined();
        for (const a of u.abilities) {
          if (a.kind === 'cover') expect(a.hardlight, u.id).toBeUndefined();
          if (a.kind === 'timeStop') expect(a.statuses, u.id).toBeUndefined();
        }
      }
  });

  it('fire nothing on live content from the drop-3 events that live content can emit', () => {
    const h = new Harness();
    const u = h.addUnit(1, 'woolly_rhino', 2000);
    const c = new SignatureCaptions();
    // live content: a Time Stop is a stun (no caption), a primed flag never comes, a glance is the plain Cover one
    expect(c.update(h.input([{ e: 'abilityUsed', id: u.id, ability: 'timeStop', x: 0 }, { e: 'primed', id: u.id, on: false }]), FREE).show).toBeNull();
  });
});
