/**
 * The first-seen signature captions (DESIGN A18.17.9; F1, PLAN 10.3 F1-UI): each family's caption fires from its sim
 * event, once per profile, one at a time for 5 s, in one template; never beside another teaching text (it waits while
 * one shows, and starts only when no tutorial prompt is due or showed in the last 10 s; one that gave way within 2 s
 * goes back in the queue); the training match shows none and what it met carries to the next match; an aimed shot
 * and Hardened fire only for drop-1 cards; live content's events and cards never fire one.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { i18n } from '@/i18n';
import { createSim } from '@/sim';
import { devSpawn } from '@/sim/debug';
import { TutorialDirector } from '../director';
import { SIG_CAPTION, SIG_CAPTION_FAMILIES, SIG_PLUNDER_KEY, SignatureCaptions, sigCaptionKey, type CaptionGate } from '../hints';
import { MATCH1, MATCH1_PEBBLER_TICK, sec, type MatchScript } from '../scripts';
import { Harness, config } from './helpers';

/** A troop's attack: the match's first clash. */
const clash = (id: number) => ({ e: 'attackStarted' as const, id, targetId: 999, windupTicks: 6, attackIndex: 0 });
/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const sig1 = contentFor({ signatures: 1 });
const sig2 = contentFor({ signatures: 2 });

const FREE: CaptionGate = { otherOnScreen: false, calm: true };
const OTHER: CaptionGate = { otherOnScreen: true, calm: false };
const UNCALM: CaptionGate = { otherOnScreen: false, calm: false };

describe('first-seen signature captions', () => {
  it('have their strings, in one template: "Keyword: what it does. What stops it."', () => {
    const keyword: Record<string, string> = {
      momentum: 'Momentum',
      cover: 'Cover',
      raider: 'Raider',
      aimedShot: 'Aimed Shot',
      testudo: 'Tortoise',
      hardened: 'Hardened',
      shove: 'Stagger',
      tunnel: 'Tunnel',
      focus: 'Focus',
      burn: 'Burn',
      overrun: 'Overrun',
      firingLine: 'Firing Line',
      square: 'Square',
      // drop 3 (the primed glint has no chip, so its line has no keyword: its own test, sigCaptions3.test.ts)
      fuse: 'Fuse',
      dive: 'Dive',
      diveStrafe: 'Dive',
      coverHardlight: 'Cover',
      sunderPulse: 'Sunder',
    };
    for (const f of SIG_CAPTION_FAMILIES) {
      if (f === 'primed') continue;
      const text = i18n.t(sigCaptionKey(f));
      expect(text, f).toMatch(new RegExp(`^${keyword[f]}: [a-z].*\\. [A-Z][^.]*\\.$`));
    }
    expect(i18n.t(SIG_PLUNDER_KEY)).toMatch(/^Raider: steals gold when it hits your base\. Block it with melee\.$/);
    expect(i18n.t('hint.sig.momentum')).toBe('Momentum: a running start makes its first hit deal double. Braced spears stop it.');
    // the stance button is "Charge": the Momentum caption never says it
    expect(i18n.t('hint.sig.momentum')).not.toMatch(/charge/i);
    expect(i18n.t('hint.sig.aimedShot')).toContain('Stagger or stun');
  });

  it('fire from their events, once each, one at a time for 5 s', () => {
    const h = new Harness();
    const c = new SignatureCaptions();
    const first = c.update(h.input([{ e: 'charged', id: 5, on: true }, { e: 'raidPast', id: 6, pastId: 7, x: 0 }]), FREE);
    expect(first.show?.textKey).toBe('hint.sig.momentum');
    expect(c.caption?.family).toBe('momentum');
    // the raid waits its turn; a second charge fires nothing
    h.advance(10);
    expect(c.update(h.input([{ e: 'charged', id: 8, on: true }]), FREE)).toEqual({ show: null, ended: null });
    h.advance(SIG_CAPTION.showTicks);
    const end = c.update(h.input(), FREE);
    expect(end).toEqual({ show: null, ended: 'sig.momentum' });
    // the next one rests 10 s after the last left (two captions never follow each other at once)
    h.advance(SIG_CAPTION.quietTicks - 1);
    expect(c.update(h.input([{ e: 'raidPast', id: 6, pastId: 7, x: 0 }]), FREE).show).toBeNull();
    h.advance(1);
    expect(c.update(h.input(), FREE).show?.textKey).toBe('hint.sig.raider');
    expect(c.shown()).toEqual({ 'sig.momentum': 1, 'sig.raider': 1 });
    // a later profile that saw them never sees them again
    const again = new SignatureCaptions({ shown: c.shown() });
    expect(again.update(h.input([{ e: 'charged', id: 5, on: true }]), FREE).show).toBeNull();
  });

  it('read each family from its own events', () => {
    const h = new Harness();
    const cases: [Parameters<Harness['input']>[0], string | null][] = [
      [[{ e: 'glanced', id: 1, by: 1, sourceId: 2, kind: 'cover', x: 0 }], 'cover'],
      [[{ e: 'formed', side: 1, kind: 'shieldWall', ids: [1, 2] }], 'cover'],
      [[{ e: 'testudo', id: 1, phase: 'closing' }], 'testudo'],
      [[{ e: 'glanced', id: 1, by: 1, sourceId: 2, kind: 'testudo', x: 0 }], 'testudo'],
      [[{ e: 'attackStarted', id: 1, targetId: 2, windupTicks: 6, attackIndex: 0, shove: true }], 'shove'],
      [[{ e: 'charged', id: 1, on: false }], null],
      [[{ e: 'testudo', id: 1, phase: 'open' }], null],
      [[{ e: 'formed', side: 0, kind: 'pack', ids: [1, 2, 3] }], null],
      [[{ e: 'attackStarted', id: 1, targetId: 2, windupTicks: 6, attackIndex: 0 }], null],
    ];
    for (const [evs, family] of cases) {
      const c = new SignatureCaptions();
      expect(c.update(h.input(evs), FREE).show?.family ?? null, JSON.stringify(evs)).toBe(family);
    }
  });

  it('teach the raider on the first enemy Plunder against the player, not on the player own', () => {
    const h = new Harness();
    const mine = new SignatureCaptions();
    expect(mine.update(h.input([{ e: 'plundered', id: 5, from: 1, gold: 3 }]), FREE).show).toBeNull();
    const theirs = new SignatureCaptions();
    const shown = theirs.update(h.input([{ e: 'plundered', id: 6, from: 0, gold: 3 }]), FREE).show;
    expect(shown?.family).toBe('raider');
    expect(shown?.textKey).toBe(SIG_PLUNDER_KEY);
    // one raider caption per profile, whichever trigger came first
    h.advance(SIG_CAPTION.showTicks);
    theirs.update(h.input(), FREE);
    expect(theirs.update(h.input([{ e: 'raidPast', id: 6, pastId: 7, x: 0 }]), FREE).show).toBeNull();
    expect(theirs.shown()).toEqual({ 'sig.raider': 1 });
  });

  it('teach Hardened on a small blow at a drop-1 Hardened troop only', () => {
    const drop1 = new Harness(config({ content: sig1 }));
    const rhino = drop1.addUnit(1, 'woolly_rhino', 2000);
    const bonker = drop1.addUnit(0, 'bonker', 1900);
    const hit = (heavy: boolean) => ({
      e: 'hit' as const, targetId: rhino.id, sourceId: bonker.id, sourceCard: 'bonker', castId: null, sourceKind: 'unit' as const,
      damage: 300, shieldAbsorbed: 0, heavy, modBp: 10000, x: 2000, dmgType: 'blunt' as const,
    });
    const big = new SignatureCaptions();
    expect(big.update(drop1.input([hit(true)]), FREE).show).toBeNull();
    const small = new SignatureCaptions();
    expect(small.update(drop1.input([hit(false)]), FREE).show?.textKey).toBe('hint.sig.hardened');
    // live content: the same blow at the live Woolly Rhino (no Hardened) teaches nothing
    const live = new Harness(config({ content }));
    const r = live.addUnit(1, 'woolly_rhino', 2000);
    const b = live.addUnit(0, 'bonker', 1900);
    const c = new SignatureCaptions();
    expect(c.update(live.input([{ ...hit(false), targetId: r.id, sourceId: b.id }]), FREE).show).toBeNull();
  });

  it('never show beside another teaching text, wait for a calm screen, and wait at most 15 s', () => {
    const h = new Harness();
    const c = new SignatureCaptions();
    // another text on screen, then a prompt due or just shown: it waits
    expect(c.update(h.input([{ e: 'charged', id: 5, on: true }]), OTHER).show).toBeNull();
    h.advance(20);
    expect(c.update(h.input(), UNCALM).show).toBeNull();
    h.advance(20);
    expect(c.update(h.input(), FREE).show?.family).toBe('momentum');
    // a text arrives 3 s in: the caption gives way (read long enough: it counts)
    h.advance(SIG_CAPTION.requeueTicks + 20);
    expect(c.update(h.input(), OTHER).ended).toBe('sig.momentum');
    expect(c.shown()).toEqual({ 'sig.momentum': 1 });
    // one met while the screen stays busy longer than the wait is dropped (the next one met fires it)
    expect(c.update(h.input([{ e: 'raidPast', id: 6, pastId: 7, x: 0 }]), OTHER).show).toBeNull();
    h.advance(SIG_CAPTION.waitTicks + 1);
    expect(c.update(h.input(), FREE).show).toBeNull();
    expect(c.update(h.input([{ e: 'raidPast', id: 6, pastId: 7, x: 0 }]), FREE).show?.family).toBe('raider');
  });

  it('go back in the queue when they give way within 2 s, and show again on a calm screen', () => {
    const h = new Harness();
    const c = new SignatureCaptions();
    expect(c.update(h.input([{ e: 'charged', id: 5, on: true }]), FREE).show?.family).toBe('momentum');
    h.advance(10);
    expect(c.update(h.input(), OTHER).ended).toBe('sig.momentum');
    expect(c.shown()['sig.momentum'] ?? 0).toBe(0);
    h.advance(40);
    expect(c.update(h.input(), UNCALM).show).toBeNull();
    h.advance(40);
    expect(c.update(h.input(), FREE).show?.family).toBe('momentum');
    expect(c.shown()).toEqual({ 'sig.momentum': 1 });
  });

  it('show none in the training match, and carry what it met to the next match', () => {
    const h = new Harness(config({ content: sig1 }));
    const m1 = new SignatureCaptions({ quiet: true });
    expect(m1.update(h.input([{ e: 'glanced', id: 1, by: 1, sourceId: 2, kind: 'cover', x: 0 }]), FREE).show).toBeNull();
    h.advance(SIG_CAPTION.waitTicks * 4);
    expect(m1.update(h.input([{ e: 'attackStarted', id: 1, targetId: 2, windupTicks: 6, attackIndex: 0, shove: true }]), FREE).show).toBeNull();
    expect(m1.shown()).toEqual({});
    const carry = m1.waiting();
    expect(carry.map((w) => w.family)).toEqual(['cover', 'shove']);
    // match 2: a carried caption shows at the first calm moment once its family is on the field and the armies have
    // met (drop1-recheck item 1: not 7 s in, before any fight)
    const m2h = new Harness(config({ content: sig1 }));
    const m2 = new SignatureCaptions({ carried: carry });
    m2h.advance(SIG_CAPTION.waitTicks * 4);
    expect(m2.update(m2h.input(), FREE).show).toBeNull();
    const b = m2h.addUnit(1, 'bonker', 2000);
    expect(m2.update(m2h.input(), FREE).show).toBeNull();
    expect(m2.update(m2h.input([clash(b.id)]), UNCALM).show).toBeNull();
    expect(m2.update(m2h.input(), FREE).show?.family).toBe('shove');
    // and one still waiting at its end carries again
    expect(m2.waiting().map((w) => w.family)).toEqual(['cover']);
  });

  it('fire an aimed shot only for a card with an aimed attack (drop-1 content)', () => {
    const live = new Harness(config({ content }));
    const bowman = live.addUnit(0, 'belly_bowman', 1000);
    const c = new SignatureCaptions();
    expect(c.update(live.input([{ e: 'attackStarted', id: bowman.id, targetId: 1, windupTicks: 40, attackIndex: 0 }]), FREE).show).toBeNull();
    const drop1 = new Harness(config({ content: sig1 }));
    const b = drop1.addUnit(1, 'belly_bowman', 2000);
    const p = drop1.addUnit(1, 'pebbler', 2100);
    const d = new SignatureCaptions();
    expect(d.update(drop1.input([{ e: 'attackStarted', id: p.id, targetId: 1, windupTicks: 8, attackIndex: 0 }]), FREE).show).toBeNull();
    expect(d.update(drop1.input([{ e: 'attackStarted', id: b.id, targetId: 1, windupTicks: 40, attackIndex: 0 }]), FREE).show?.textKey).toBe('hint.sig.aimedShot');
  });
});

describe('first-seen captions of drop 2 (PLAN-2 6.5)', () => {
  it('read Focus, Burn, Overrun, the Firing Line and the Square from their events', () => {
    const h = new Harness(config({ content: sig2 }));
    const cases: [Parameters<Harness['input']>[0], string | null][] = [
      [[{ e: 'attackStarted', id: 1, targetId: 2, windupTicks: 6, attackIndex: 0, focus: 2 }], 'focus'],
      [[{ e: 'attackStarted', id: 1, targetId: 2, windupTicks: 6, attackIndex: 0, focus: 1 }], null],
      [[{ e: 'statusApplied', id: 1, kind: 'burn', ms: 3000, frozen: false }], 'burn'],
      [[{ e: 'statusApplied', id: 1, kind: 'slow', ms: 3000, frozen: false }], null],
      [[{ e: 'trampled', id: 1, by: 2 }], 'overrun'],
      [[{ e: 'formed', side: 0, kind: 'firingLine', ids: [1, 2] }], 'firingLine'],
      [[{ e: 'formed', side: 1, kind: 'square', ids: [1, 2] }], 'square'],
      [[{ e: 'rampage', id: 1, stacks: 1 }], null],
      [[{ e: 'backstep', id: 1, fromX: 0, toX: 60_000 }], null],
    ];
    for (const [evs, family] of cases) {
      const c = new SignatureCaptions();
      expect(c.update(h.input(evs), FREE).show?.family ?? null, JSON.stringify(evs)).toBe(family);
    }
  });

  it('warn of an enemy Sapper on its telegraph at once, past the calm and the rest, and never of the player own', () => {
    const h = new Harness(config({ content: sig2 }));
    const theirs = h.addUnit(1, 'sapper', 200_000);
    const mine = h.addUnit(0, 'sapper', 1_800_000);
    const c = new SignatureCaptions();
    expect(c.update(h.input([{ e: 'tunnel', id: mine.id, phase: 'surfacing' }]), FREE).show).toBeNull();
    expect(c.update(h.input([{ e: 'tunnel', id: theirs.id, phase: 'digging' }]), FREE).show).toBeNull();
    // a calmer caption is on screen and the screen is not calm: the telegraph's warning replaces it at once
    expect(c.update(h.input([{ e: 'charged', id: 9, on: true }]), FREE).show?.family).toBe('momentum');
    h.advance(SIG_CAPTION.requeueTicks + 10);
    const r = c.update(h.input([{ e: 'tunnel', id: theirs.id, phase: 'surfacing' }]), UNCALM);
    expect(r.ended).toBe('sig.momentum');
    expect(r.show?.textKey).toBe('hint.sig.tunnel');
    expect(c.shown()).toEqual({ 'sig.momentum': 1, 'sig.tunnel': 1 });
  });

  it('warn on a real Sapper from the sim: at its own surfacing tick, the whole 1.5 s telegraph before it is up', () => {
    const cfg = config({ content: sig2, training: { noClock: true } });
    const sim = createSim(cfg);
    // the enemy's Sapper, spawned on Charge (the default stance): it digs in and comes up before the player's gate
    const id = devSpawn(sim, 1, 'sapper', { p: 600 }).id;
    const c = new SignatureCaptions();
    const at: Record<string, number> = {};
    let shown = -1;
    let onScreenAtUp = false;
    for (let i = 0; i < 2400 && at['up'] === undefined; i++) {
      const events = sim.step([]);
      for (const e of events) if (e.e === 'tunnel' && e.id === id) at[e.phase] = e.tick;
      const r = c.update({ state: sim.state, config: cfg, events, side: 0 }, UNCALM);
      if (r.show?.family === 'tunnel') shown = sim.state.tick;
      if (at['up'] !== undefined) onScreenAtUp = c.caption?.family === 'tunnel';
    }
    // (it dug in as it spawned: the `digging` event is the spawn's)
    expect(Object.keys(at).sort()).toEqual(['surfacing', 'under', 'up']);
    expect(shown).toBe(at['surfacing']);
    expect(at['up']! - at['surfacing']!).toBe(30);
    // still up when the Sapper breaks out (5 s on screen)
    expect(onScreenAtUp).toBe(true);
  });

  it('let a Sapper warning wait only as long as the telegraph, and never carry it to the next match', () => {
    const h = new Harness(config({ content: sig2 }));
    const theirs = h.addUnit(1, 'sapper', 200_000);
    const c = new SignatureCaptions();
    expect(c.update(h.input([{ e: 'tunnel', id: theirs.id, phase: 'surfacing' }]), OTHER).show).toBeNull();
    expect(c.waiting()).toEqual([]);
    h.advance(SIG_CAPTION.urgentWaitTicks + 1);
    expect(c.update(h.input(), FREE).show).toBeNull();
    // the next surfacing warns again
    expect(c.update(h.input([{ e: 'tunnel', id: theirs.id, phase: 'surfacing' }]), FREE).show?.family).toBe('tunnel');
  });

  it('carry a Square met in the training match until a line troop is on the field', () => {
    const h = new Harness(config({ content: sig2 }));
    const m1 = new SignatureCaptions({ quiet: true });
    expect(m1.update(h.input([{ e: 'formed', side: 1, kind: 'square', ids: [1, 2] }]), FREE).show).toBeNull();
    const carry = m1.waiting();
    expect(carry.map((w) => w.family)).toEqual(['square']);
    const m2h = new Harness(config({ content: sig2 }));
    const m2 = new SignatureCaptions({ carried: carry });
    m2h.addUnit(1, 'hussar', 1_000_000);
    expect(m2.update(m2h.input(), FREE).show).toBeNull();
    const line = m2h.addUnit(1, 'carbineer', 1_200_000);
    expect(m2.update(m2h.input([clash(line.id)]), FREE).show?.family).toBe('square');
  });

  it('never fire on live or drop-1 content (none of their cards has these kinds)', () => {
    for (const c of [content, sig1]) {
      for (const u of Object.values(c.units)) {
        expect(u.abilities.some((a) => a.kind === 'tunnel' || a.kind === 'overrun'), u.id).toBe(false);
        expect(u.attacks.some((a) => a.focus !== undefined || (a.onHit ?? []).some((s) => s.kind === 'burn')), u.id).toBe(false);
        expect(u.formation === 'line', u.id).toBe(false);
      }
    }
  });
});

describe('the director tells when a scripted prompt is due (F1: captions keep the screen calm for it)', () => {
  it('a timed beat within the window, or a triggered beat waiting for its turn', () => {
    const h = new Harness();
    const d = new TutorialDirector(MATCH1, { adaptive: false });
    d.update(h.input());
    // match 1's first beat is on screen (that one counts as busy by itself); the Pebbler's timed beat is due from
    // 10 s before its tick, and nothing else is due before then
    expect(d.prompt).not.toBeNull();
    const q = SIG_CAPTION.quietTicks;
    expect(d.dueWithin(h.state.tick, q)).toBe(false);
    expect(d.dueWithin(MATCH1_PEBBLER_TICK - q - 1, q)).toBe(false);
    expect(d.dueWithin(MATCH1_PEBBLER_TICK - q, q)).toBe(true);
    // a beat whose trigger already holds waits behind the one on screen: due at once
    const two: MatchScript = {
      id: 'match1',
      sequential: true,
      beats: [
        { id: 'a', textKey: 'tutorial.m1.sendBonker', target: null, trigger: { k: 'start' }, done: { k: 'shownFor', ticks: 400 } },
        { id: 'b', textKey: 'tutorial.m1.pebbler', target: null, trigger: { k: 'start' }, done: { k: 'shownFor', ticks: 1 } },
        { id: 'c', textKey: 'tutorial.m1.buildTurret', target: null, trigger: { k: 'atTick', tick: 2 }, done: { k: 'shownFor', ticks: 1 }, onlyInAge: 1 },
      ],
    };
    const w = new TutorialDirector(two, { adaptive: false });
    w.update(h.input());
    expect(w.prompt?.id).toBe('a');
    expect(w.dueWithin(h.state.tick, q)).toBe(true);
    // a beat for another age is never due (it may wait a whole age)
    const late: MatchScript = { ...two, beats: [two.beats[2]!] };
    const l = new TutorialDirector(late, { adaptive: false });
    l.update(h.input());
    expect(l.dueWithin(h.state.tick, q)).toBe(false);
    const none = new TutorialDirector(null, { adaptive: false });
    none.update(h.input());
    expect(none.dueWithin(h.state.tick, q)).toBe(false);
  });
});

describe('first-seen captions and the camera (R2F, UI S3-6)', () => {
  /** A gate that sees only the troops in `seen`. */
  const view = (seen: Set<number>, base: CaptionGate = FREE): CaptionGate => ({ ...base, inView: (id) => seen.has(id) });

  it('count an event only while a troop it is about is in view', () => {
    const h = new Harness(config({ content: sig1 }));
    const tusk = h.addUnit(1, 'tuskback', 1_600_000);
    const seen = new Set<number>();
    const c = new SignatureCaptions();
    // the charge happens off screen: nothing counts, nothing waits
    expect(c.update(h.input([{ e: 'charged', id: tusk.id, on: true }]), view(seen)).show).toBeNull();
    expect(c.active).toBe(false);
    // the next one in view counts and shows
    seen.add(tusk.id);
    expect(c.update(h.input([{ e: 'charged', id: tusk.id, on: true }]), view(seen)).show?.family).toBe('momentum');
  });

  it('read the troops each event is about, and show with one of the family in view (the shield, not only its target)', () => {
    const h = new Harness(config({ content: sig1 }));
    const shield = h.addUnit(0, 'hide_shield', 400_000);
    const wall = h.addUnit(0, 'hide_shield', 420_000);
    const shot = h.addUnit(0, 'pebbler', 380_000);
    const raider = h.addUnit(1, 'torch_runner', 900_000);
    const passed = h.addUnit(0, 'pebbler', 950_000);
    const glance: Parameters<Harness['input']>[0] = [{ e: 'glanced', id: shot.id, by: shield.id, sourceId: 99, kind: 'cover', x: 0 }];
    const cases: [Parameters<Harness['input']>[0], number[], string][] = [
      [glance, [shield.id], 'cover'],
      [[{ e: 'formed', side: 0, kind: 'shieldWall', ids: [shield.id, wall.id] }], [wall.id], 'cover'],
      [[{ e: 'raidPast', id: raider.id, pastId: passed.id, x: 0 }], [raider.id], 'raider'],
    ];
    for (const [evs, ids, family] of cases) {
      expect(new SignatureCaptions().update(h.input(evs), view(new Set())).show, family).toBeNull();
      expect(new SignatureCaptions().update(h.input(evs), view(new Set(ids))).show?.family, family).toBe(family);
    }
    // the glance's target alone in view: it counts, but the caption waits for a shield on screen
    const c = new SignatureCaptions();
    const seen = new Set([shot.id]);
    expect(c.update(h.input(glance), view(seen)).show).toBeNull();
    expect(c.active).toBe(true);
    seen.add(wall.id);
    expect(c.update(h.input(), view(seen)).show?.family).toBe('cover');
  });

  it('start a caption met in view only while a troop of its family is in view, within its wait', () => {
    const h = new Harness(config({ content: sig1 }));
    const tusk = h.addUnit(1, 'tuskback', 1_600_000);
    const seen = new Set<number>([tusk.id]);
    const c = new SignatureCaptions();
    // met in view while another text is up: it waits
    expect(c.update(h.input([{ e: 'charged', id: tusk.id, on: true }]), view(seen, OTHER)).show).toBeNull();
    // the screen is free, but the camera has moved off every charger: it keeps waiting
    seen.clear();
    h.advance(20);
    expect(c.update(h.input(), view(seen)).show).toBeNull();
    // a charger comes back into view: it shows
    seen.add(tusk.id);
    h.advance(1);
    expect(c.update(h.input(), view(seen)).show?.family).toBe('momentum');
  });

  it('let a carried caption wait until a troop of its family is on screen, not only on the field', () => {
    const h = new Harness(config({ content: sig1 }));
    const c = new SignatureCaptions({ carried: [{ family: 'shove', textKey: 'hint.sig.shove' }] });
    const bonker = h.addUnit(1, 'bonker', 1_800_000);
    const seen = new Set<number>();
    expect(c.update(h.input(), view(seen)).show).toBeNull();
    h.advance(SIG_CAPTION.waitTicks * 3);
    expect(c.update(h.input(), view(seen)).show).toBeNull();
    seen.add(bonker.id);
    expect(c.update(h.input([clash(bonker.id)]), view(seen)).show?.family).toBe('shove');
  });

  it('let a carried caption wait for its family\'s event or the first clash, not a troop in view alone (drop1-recheck item 1)', () => {
    // 7 s into match 2 a Bonker walks on screen: no fight yet, no Stagger line
    const h = new Harness(config({ content: sig1 }));
    const c = new SignatureCaptions({ carried: [{ family: 'shove', textKey: 'hint.sig.shove' }] });
    const bonker = h.addUnit(1, 'bonker', 1_800_000);
    h.advance(sec(7));
    expect(c.update(h.input(), FREE).show).toBeNull();
    h.advance(sec(20));
    expect(c.update(h.input(), FREE).show).toBeNull();
    // its family's own event arms it (a shove in view), without waiting for any other fight
    const armed = new SignatureCaptions({ carried: [{ family: 'shove', textKey: 'hint.sig.shove' }] });
    expect(armed.update(h.input([{ e: 'attackStarted', id: bonker.id, targetId: 999, windupTicks: 6, attackIndex: 0, shove: true }]), FREE).show?.family).toBe('shove');
    // the first clash arms it too
    expect(c.update(h.input([clash(bonker.id)]), FREE).show?.family).toBe('shove');
  });

  it('warn of an enemy Sapper wherever the camera is', () => {
    const h = new Harness(config({ content: sig2 }));
    const sapper = h.addUnit(1, 'sapper', 200_000);
    const c = new SignatureCaptions();
    expect(c.update(h.input([{ e: 'tunnel', id: sapper.id, phase: 'surfacing' }]), view(new Set(), UNCALM)).show?.family).toBe('tunnel');
  });

  it('see every troop without a view (a headless run): nothing changes there', () => {
    const h = new Harness(config({ content: sig1 }));
    const tusk = h.addUnit(1, 'tuskback', 1_600_000);
    expect(new SignatureCaptions().update(h.input([{ e: 'charged', id: tusk.id, on: true }]), FREE).show?.family).toBe('momentum');
  });
});
