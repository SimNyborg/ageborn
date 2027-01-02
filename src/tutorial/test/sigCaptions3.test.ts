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
import tutorialStrings from '@/i18n/tutorial.en.json';
import { PRIMED_BAIT_GOLD, SIG_CAPTION, SIG_DIVE_STRAFE_KEY, SIG_DROP3_KEYS, SignatureCaptions, sigCaptionKey, type CaptionGate } from '../hints';
import { BUBBLE_TEXT_NEW_PX, bubbleLines } from './bubbleLines';
import { Harness, config } from './helpers';

/** One event of a tick's input. */
type Ev = NonNullable<Parameters<Harness['input']>[0]>[number];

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
  // the three cards with drop 3's own lines for shared captions (A18.17.18): the Tankette's tracked rush, the Board
  // Bandit's small overrun and the Assault Gun's stagger on its splash shell
  withAbility('tankette', (a) => [...a.filter((x) => x.kind !== 'firstHitBonus'), { kind: 'firstHitBonus', multBp: 20000, knockback: 0, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }]);
  withAbility('void_skimmer', (a) => [...a, { kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }]);
  withAbility('dive_bomber', (a) => [
    ...a.filter((x) => x.kind !== 'dive'),
    { kind: 'dive', everyMs: 6000, searchLu: 300, minTargets: 2, telegraphMs: 2000, shape: 'bomb', halfLu: 50, damage: 170, dmgType: 'blast', maxTargets: 6, sideLockoutMs: 2000, escortLu: 60 },
  ]);
  const gun = units.assault_gun as UnitDef;
  units.assault_gun = { ...gun, attacks: gun.attacks.map((a, k) => (k === 0 ? { ...a, shove: { every: 3, knockback: 0 } } : a)) };
  return { ...c, units };
}

const D3 = d3();
const harness = (): Harness => new Harness(config({ content: D3 }));

describe('drop-3 captions: the strings', () => {
  it('lead with the chip word in the template, and the glint says what to do', () => {
    const lead: Record<string, string> = {
      fuse: 'Fuse',
      dive: 'Dive',
      diveStrafe: 'Dive',
      coverHardlight: 'Cover',
      sunderPulse: 'Sunder',
      momentumRush: 'Momentum',
      overrunSmall: 'Overrun',
      shoveShell: 'Stagger',
    };
    for (const [k, word] of Object.entries(lead)) {
      const text = i18n.t(`hint.sig.${k}`);
      expect(text, k).toMatch(new RegExp(`^${word}: [a-z].*\\.( [A-Z][^.]*\\.)?$`));
      // the copy guide: no em dash, no "lu", no exclamation; nothing the unanchored bubble does not show ("this wall",
      // "its ability"), and a unit never wraps away from its number
      expect(text, k).not.toMatch(/—|\blu\b|!|\bthis\b|ability/);
      expect(text, k).not.toMatch(/\d s\b/);
    }
    // the stance button is "Charge": no Momentum line says it
    expect(i18n.t(SIG_DROP3_KEYS.momentum)).not.toMatch(/charge/i);
    // one phrasing for one act: both Dive lines say "Shoot the plane down"
    for (const k of ['hint.sig.dive', SIG_DIVE_STRAFE_KEY]) expect(i18n.t(k), k).toContain('Shoot the plane down, or pull back troops not yet fighting.');
    expect(i18n.t('hint.sig.primed')).toBe('A glinting enemy has its ability ready. Bait it with a cheap troop, then send your wave.');
    expect(SIG_DIVE_STRAFE_KEY).toBe('hint.sig.diveStrafe');
    // the strafe line never promises that walking clears it (A18.17.18: a strafe cannot be walked off)
    expect(i18n.t(SIG_DIVE_STRAFE_KEY)).not.toMatch(/moving|bomb|shadow/);
    expect(i18n.t('hint.sig.dive')).toMatch(/shadow/);
  });

  // Drop 2's rule (REVIEW-D3V phase 2 item 3): every caption takes two lines in the bubble at 844 x 390, measured with
  // the text face's widths (`bubbleLines.ts`), and at most three at 1280 x 720, where the font is larger.
  it('take two lines in the bubble at 844 x 390 and at most three at 1280 x 720, drop 1 and drop 2 included', () => {
    const sig = (tutorialStrings as { hint: { sig: Record<string, string> } }).hint.sig;
    expect(Object.keys(sig).length).toBeGreaterThanOrEqual(23);
    const drop3 = ['fuse', 'dive', 'diveStrafe', 'coverHardlight', 'sunderPulse', 'primed', 'momentumRush', 'overrunSmall', 'shoveShell'];
    for (const k of Object.keys(sig)) {
      const text = i18n.t(`hint.sig.${k}`);
      const box = drop3.includes(k) ? BUBBLE_TEXT_NEW_PX : undefined;
      expect(bubbleLines(text, 844, box), `${k} at 844 x 390: "${text}"`).toBeLessThanOrEqual(2);
      expect(bubbleLines(text, 1280, box), `${k} at 1280 x 720`).toBeLessThanOrEqual(3);
    }
  });

  it('measure as REVIEW-D3V did in the live bubble (the model behind the line test)', () => {
    // the old lines it measured: three lines at 844 x 390 for four of them, four at 1280 x 720 for the strafe
    const old = {
      dive: 'Dive: the shadow marks standing troops, and the bomb falls 2 s later. Down the plane first, or keep the group moving.',
      diveStrafe: 'Dive: the dotted strip marks standing troops, and the strafe hits it 2 s later. Shoot the fighter down first, or spread out.',
      coverHardlight: 'Cover: bolts and bullets glance off this hardlight wall. Lobs pass; the EMP Saboteur switches it off.',
      sunderPulse: 'Sunder: troops in the ring take 20% more damage for 4 s. Strike now, or bait the next pulse.',
    };
    for (const [k, text] of Object.entries(old)) expect(bubbleLines(text, 844), k).toBe(3);
    expect(bubbleLines(old.diveStrafe, 1280)).toBe(4);
    expect(bubbleLines(i18n.t('hint.sig.square'), 844)).toBe(2);
  });

  // Every number in a drop-3 string is read from the data (PLAN-3 2.9): checked on CONTENT-3's overlay once it exists.
  const sig3 = SIGNATURE_DROP_IDS.includes(3) ? contentFor({ signatures: 3 }) : null;
  it.skipIf(sig3 === null)('quote the numbers the drop-3 data holds', () => {
    const c = sig3!;
    const secs = (key: string): number[] => [...i18n.t(key).matchAll(/(\d+)\u00a0s\b/g)].map((m) => Number(m[1]));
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
    expect(c.waiting()).toEqual([{ family: 'momentum', textKey: SIG_DROP3_KEYS.momentum }]);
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
    // the strafe counts apart from the bomb (REVIEW-D3V N3): a player who met the bomb first still reads the strafe's line
    expect(strafe.shown()).toEqual({ 'sig.diveStrafe': 1 });
    const both = new SignatureCaptions({ shown: { 'sig.dive': 1 } });
    expect(both.update(h.input([dive(enemyBomber.id, 'bomb')]), UNCALM).show).toBeNull();
    expect(both.update(h.input([dive(enemyStrafer.id, 'strafe')]), UNCALM).show?.id).toBe('sig.diveStrafe');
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
    const wall = empty.addUnit(1, 'barrier_trooper', 5000);
    // a carried caption waits for its family's event or the first clash too (drop1-recheck item 1)
    expect(next.update(empty.input(), FREE).show).toBeNull();
    expect(next.update(empty.input([{ e: 'attackStarted', id: wall.id, targetId: 999, windupTicks: 6, attackIndex: 0 }]), FREE).show?.family).toBe('coverHardlight');
    expect(SIG_CAPTION.showTicks).toBe(100);
  });
});

describe("drop 3's lines for the shared captions (REVIEW-D3V phase 2 item 4)", () => {
  it('give the Tankette, the Board Bandit and the Assault Gun lines that are true for them', () => {
    expect(D3.units.assault_gun!.attacks[0]!.splashRadius ?? 0).toBeGreaterThan(0);
    const h = harness();
    const tank = h.addUnit(1, 'tankette', 5000_000);
    const bandit = h.addUnit(1, 'void_skimmer', 5000_000);
    const gun = h.addUnit(1, 'assault_gun', 5000_000);
    const mine = h.addUnit(0, 'rifleman', 4900_000);
    const first = (ev: Ev): string | undefined => new SignatureCaptions().update(h.input([ev]), FREE).show?.textKey;
    expect(first({ e: 'charged', id: tank.id, on: true })).toBe(SIG_DROP3_KEYS.momentum);
    expect(first({ e: 'trampled', id: mine.id, by: bandit.id })).toBe(SIG_DROP3_KEYS.overrun);
    expect(first({ e: 'attackStarted', id: gun.id, targetId: mine.id, windupTicks: 10, attackIndex: 0, shove: true })).toBe(SIG_DROP3_KEYS.shove);
    // the count is the family's: one Momentum caption per profile, whichever line it showed
    const c = new SignatureCaptions();
    c.update(h.input([{ e: 'charged', id: tank.id, on: true }]), FREE);
    expect(c.shown()).toEqual({ 'sig.momentum': 1 });
  });

  it("keep drop 1's and drop 2's lines for their own cards", () => {
    const h = new Harness(config({ content: contentFor({ signatures: 2 }) }));
    const cuirassier = h.addUnit(1, 'cuirassier', 5000_000);
    const matriarch = h.addUnit(1, 'mammoth_matriarch', 5000_000);
    const tractor = h.addUnit(1, 'steam_tractor', 5000_000);
    const mine = h.addUnit(0, 'fusilier', 4900_000);
    const first = (ev: Ev): string | undefined => new SignatureCaptions().update(h.input([ev]), FREE).show?.textKey;
    expect(first({ e: 'charged', id: cuirassier.id, on: true })).toBe('hint.sig.momentum');
    expect(first({ e: 'trampled', id: mine.id, by: matriarch.id })).toBe('hint.sig.overrun');
    expect(first({ e: 'attackStarted', id: tractor.id, targetId: mine.id, windupTicks: 10, attackIndex: 0, shove: true })).toBe('hint.sig.shove');
  });

  // Every card that can fire each caption, in every content: a card with a tracked rush, a small overrun or a splash
  // stagger reads drop 3's line, and none exists before drop 3, so drop 1's and drop 2's lines are only ever read for
  // the cards they were written for.
  const traits = (c: CompiledContent): { rush: string[]; small: string[]; shell: string[]; plain: Record<string, string[]> } => {
    const r = { rush: [] as string[], small: [] as string[], shell: [] as string[], plain: { momentum: [] as string[], overrun: [] as string[], shove: [] as string[] } };
    for (const u of Object.values(c.units)) {
      for (const a of u.abilities) {
        if (a.kind === 'firstHitBonus' && (a.chargeSpeedBp ?? 0) > 0) (a.knockback === 0 ? r.rush : r.plain.momentum!).push(u.id);
        if (a.kind === 'overrun') (a.maxSize === 'small' ? r.small : r.plain.overrun!).push(u.id);
      }
      for (const a of u.attacks) if (a.shove) ((a.splashRadius ?? 0) > 0 ? r.shell : r.plain.shove!).push(u.id);
    }
    return r;
  };
  it('find no tracked rush, small overrun or splash stagger on live, drop-1 or drop-2 content', () => {
    for (const c of [content, contentFor({ signatures: 1 }), contentFor({ signatures: 2 })]) {
      const t = traits(c);
      expect([...t.rush, ...t.small, ...t.shell]).toEqual([]);
    }
    expect(traits(contentFor({ signatures: 2 })).plain.overrun).toContain('mammoth_matriarch');
    expect(traits(contentFor({ signatures: 1 })).plain.momentum).toContain('tuskback');
  });
  const sig3 = SIGNATURE_DROP_IDS.includes(3) ? contentFor({ signatures: 3 }) : null;
  it.skipIf(sig3 === null)("read drop 3's line for every drop-3 card that fires one, and the old line only for medium overrunners and melee shovers", () => {
    const c = sig3!;
    const t = traits(c);
    const h = new Harness(config({ content: c }));
    const mine = h.addUnit(0, c.units.rifleman ? 'rifleman' : Object.keys(c.units)[0]!, 4900_000);
    const line = (ev: (id: number) => Ev, card: string): string | undefined => {
      const u = h.addUnit(1, card, 5000_000);
      return new SignatureCaptions().update(h.input([ev(u.id)]), FREE).show?.textKey;
    };
    for (const id of t.rush) expect(line((u) => ({ e: 'charged', id: u, on: true }), id), id).toBe(SIG_DROP3_KEYS.momentum);
    for (const id of t.small) expect(line((u) => ({ e: 'trampled', id: mine.id, by: u }), id), id).toBe(SIG_DROP3_KEYS.overrun);
    for (const id of t.shell) expect(line((u) => ({ e: 'attackStarted', id: u, targetId: mine.id, windupTicks: 10, attackIndex: 0, shove: true }), id), id).toBe(SIG_DROP3_KEYS.shove);
    // the shell line says fliers are out of reach (REVIEW-D3V round 2 N2): every shell staggerer is ground-only
    expect(t.shell.length).toBeGreaterThan(0);
    for (const id of t.shell) expect(c.units[id]!.attacks.some((a) => a.shove && a.hitsAir), id).toBe(false);
    // the old Momentum line names braced spears: no drop-3 charger may read it
    for (const id of t.plain.momentum!) expect(c.units[id]!.age === 'modern' || c.units[id]!.age === 'future', id).toBe(false);
  });
});

describe('drop-3 captions: what they are about, and the HUD moments', () => {
  it("name their subject: the diver and its shadow or strip, the charge's carrier and planter, the pulse's ring, the glint, the wall", () => {
    const h = harness();
    const diver = h.addUnit(1, 'dive_bomber', 4000_000);
    const mine = h.addUnit(0, 'tankette', 2000_000);
    const bomber = h.addUnit(1, 'sticky_bomber', 2100_000);
    const hermit = h.addUnit(1, 'gravity_sage', 6000_000);
    const barrier = h.addUnit(1, 'barrier_trooper', 5000_000);
    const show = (ev: Ev, o = {}) => new SignatureCaptions(o).update(h.input([ev]), FREE).show;
    expect(show({ e: 'dive', id: diver.id, phase: 'telegraph', shape: 'bomb', x: 3000_000, halfLu: 50, impactTick: h.state.tick + 40 })?.subject).toEqual({ ids: [diver.id], points: [{ x: 3000_000, halfLu: 50 }] });
    expect(show({ e: 'fuse', id: mine.id, by: bomber.id, phase: 'stuck', x: 2000_000, blastTick: h.state.tick + 40 })?.subject).toEqual({ ids: [mine.id, bomber.id], points: [{ x: 2000_000, halfLu: 0 }] });
    expect(show({ e: 'abilityUsed', id: hermit.id, ability: 'timeStop', x: 6000_000 })?.subject).toEqual({ ids: [hermit.id], points: [{ x: 6000_000, halfLu: 120 }] });
    expect(show({ e: 'glanced', id: barrier.id, by: barrier.id, sourceId: 1, kind: 'cover', x: 0 })?.subject).toEqual({ ids: [barrier.id], points: [] });
    // calmer captions name none (the bubble keeps its place)
    expect(show({ e: 'charged', id: mine.id, on: true })?.subject).toBeUndefined();
  });

  it('let a HUD moment hold back a new caption, an urgent one until its moment is over, and cut one already up', () => {
    const h = harness();
    const diver = h.addUnit(1, 'dive_bomber', 4000_000);
    const tank = h.addUnit(1, 'tankette', 5000_000);
    const MOMENT: CaptionGate = { otherOnScreen: false, calm: true, moment: true };
    const dive = (): Ev => ({ e: 'dive', id: diver.id, phase: 'telegraph', shape: 'bomb', x: 3000_000, halfLu: 50, impactTick: h.state.tick + 40 });
    const c = new SignatureCaptions();
    expect(c.update(h.input([dive()]), MOMENT).show).toBeNull();
    h.advance(20);
    expect(c.update(h.input(), MOMENT).show).toBeNull();
    // the banner leaves before the landing: the warning shows then
    h.advance(5);
    expect(c.update(h.input(), FREE).show?.family).toBe('dive');
    // a moment that comes up while the warning shows cuts it (REVIEW-D3V round 2, item 1): hardly read, it goes back
    // in the queue with its subject and its landing, uncounted, and shows again once the banner leaves
    h.advance(1);
    expect(c.update(h.input(), MOMENT)).toEqual({ show: null, ended: 'sig.dive' });
    expect(c.shown()['sig.dive'] ?? 0).toBe(0);
    h.advance(2);
    expect(c.update(h.input(), MOMENT).show).toBeNull();
    h.advance(1);
    const again = c.update(h.input(), FREE).show;
    expect(again?.family).toBe('dive');
    expect(again?.subject).toEqual({ ids: [diver.id], points: [{ x: 3000_000, halfLu: 50 }] });
    expect(c.shown()['sig.dive']).toBe(1);
    // cut again by a banner that lasts past the landing: dropped, not carried, and counted for neither
    h.advance(1);
    expect(c.update(h.input(), MOMENT).ended).toBe('sig.dive');
    h.advance(20);
    expect(c.update(h.input(), FREE).show).toBeNull();
    expect(c.waiting()).toEqual([]);
    expect(c.shown()['sig.dive'] ?? 0).toBe(0);
    // a calm caption cut after it was read counts and does not come back
    const read = new SignatureCaptions();
    expect(read.update(h.input([{ e: 'charged', id: tank.id, on: true }]), FREE).show?.family).toBe('momentum');
    h.advance(SIG_CAPTION.requeueTicks);
    expect(read.update(h.input(), MOMENT).ended).toBe('sig.momentum');
    expect(read.shown()).toEqual({ 'sig.momentum': 1 });
    expect(read.waiting()).toEqual([]);
    // a warning whose landing passes under a banner is dropped
    const late = new SignatureCaptions();
    late.update(h.input([dive()]), MOMENT);
    h.advance(40);
    expect(late.update(h.input(), FREE).show).toBeNull();
    // a calm caption waits out the banner too
    const calm = new SignatureCaptions();
    expect(calm.update(h.input([{ e: 'charged', id: tank.id, on: true }]), MOMENT).show).toBeNull();
    h.advance(1);
    expect(calm.update(h.input(), FREE).show?.family).toBe('momentum');
  });

  it("show the glint no later than its card's cycle comes round, and never carry it (REVIEW-D3V N1)", () => {
    const h = harness();
    const diver = h.addUnit(1, 'dive_bomber', 4000_000);
    const at = 3000_000;
    h.addUnit(0, 'trench_raider', at + 30_000);
    const spent = () => h.input([{ e: 'primed', id: diver.id, on: false }, { e: 'dive', id: diver.id, phase: 'telegraph', shape: 'bomb', x: at, halfLu: 50, impactTick: h.state.tick + 40 }]);
    const every = (D3.units.dive_bomber!.abilities.find((a) => a.kind === 'dive') as { everyMs: number }).everyMs;
    const cycle = Math.ceil((every * 20) / 1000);
    expect(cycle).toBeLessThan(SIG_CAPTION.waitTicks);
    const c = new SignatureCaptions({ shown: { 'sig.dive': 1 } });
    c.update(spent(), OTHER);
    expect(c.waiting()).toEqual([]);
    h.advance(cycle - 1);
    expect(c.update(h.input(), FREE).show?.family).toBe('primed');
    const late = new SignatureCaptions({ shown: { 'sig.dive': 1 } });
    late.update(spent(), OTHER);
    h.advance(cycle);
    expect(late.update(h.input(), FREE).show).toBeNull();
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
