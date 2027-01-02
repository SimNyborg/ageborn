/**
 * R6 leftovers (docs/feedback/r6-leftovers.md, items 7 and 8), match 2's tutorial. Item 6 is src/app/test/tutorialHand.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { i18n } from '@/i18n';
import { TutorialDirector, type DirectorLogEntry } from '../director';
import { AdaptiveHints } from '../hints';
import { ADAPTIVE, MATCH2, MATCH2_TREASURY_LATEST, sec } from '../scripts';
import { Harness, config, type Ev } from './helpers';

/** Three melee losses to a turret in one window: the pattern of the turret hint. */
function turretLosses(h: Harness) {
  return [h.died('bonker', 'turret', 'rock_tosser'), h.died('bonker', 'turret', 'rock_tosser'), h.died('tuskback', 'turret', 'rock_tosser')];
}

describe('item 8: the turret hint names a ranged troop that outranges the turret (orchestrator, 2027-01-01)', () => {
  it('names its card ("Send {card}.") instead of a fixed one', () => {
    expect(i18n.t('tutorial.hint.turretShredsMelee', { card: 'Atlatl Throwers' })).toBe('Their turret shreds melee. Send Atlatl Throwers.');
  });

  it('points at and names the outranging card, wherever it sits in the tray', () => {
    const cfg = config();
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'pebbler', 'tuskback', 'atlatl_thrower', null] };
    const h = new Harness(cfg);
    h.advance();
    expect(new AdaptiveHints().update(h.input(turretLosses(h)))).toMatchObject({
      id: 'turretShredsMelee',
      target: 'card3',
      varKeys: { card: content.units['atlatl_thrower']!.nameKey },
    });
  });

  it('with no troop that outranges it, says how to attack a one-target turret instead, pointing at Hold', () => {
    const cfg = config();
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'pebbler', 'tuskback', null, null] };
    const h = new Harness(cfg);
    h.advance();
    expect(new AdaptiveHints().update(h.input(turretLosses(h)))).toMatchObject({ id: 'turretShredsMelee', textKey: 'tutorial.hint.turretHold', target: 'stanceHold' });
    expect(i18n.t('tutorial.hint.turretHold')).toBe('Their turret shreds melee. Hold, then push together.');
  });

  it('gives no Hold advice against a turret that hits several (a push does worse there), nor while Hold is not on the screen', () => {
    const cfg = config();
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'pebbler', 'tuskback', null, null] };
    const h = new Harness(cfg);
    h.advance();
    // the Log Roller rolls down a line of troops
    const byRoller = [h.died('bonker', 'turret', 'log_roller'), h.died('bonker', 'turret', 'log_roller'), h.died('tuskback', 'turret', 'log_roller')];
    expect(new AdaptiveHints().update(h.input(byRoller))).toBeNull();
    const locked = config();
    locked.sides[0].loadouts.stone = { ...locked.sides[0].loadouts.stone!, units: ['bonker', 'pebbler', 'tuskback', null, null] };
    locked.training = { ...(locked.training ?? {}), stanceEnabled: [false, true] };
    const h2 = new Harness(locked);
    h2.advance();
    expect(new AdaptiveHints().update(h2.input(turretLosses(h2)))).toBeNull();
  });

  it('names the troop with the longest reach, never a support: a Friar in slot 1 and a Longbowman in slot 2 against a Pitch Cauldron', () => {
    const cfg = config();
    cfg.sides[0].loadouts.medieval = { ...cfg.sides[0].loadouts.stone!, units: ['footman', 'friar', 'longbowman', null, null] };
    const h = new Harness(cfg);
    h.state.sides[0].ageIndex = cfg.content.formats[cfg.format]!.ages.indexOf('medieval');
    h.advance();
    const byCauldron = [h.died('footman', 'turret', 'pitch_cauldron'), h.died('footman', 'turret', 'pitch_cauldron'), h.died('footman', 'turret', 'pitch_cauldron')];
    expect(content.units['friar']!.group).toBe('support');
    expect(new AdaptiveHints().update(h.input(byCauldron))).toMatchObject({ target: 'card2', varKeys: { card: content.units['longbowman']!.nameKey } });
  });

  it('measures against the turret that did it: the Atlatl Thrower (400) outranges a Log Roller (300), not a Grumpy Toad (420)', () => {
    const cfg = config();
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'tuskback', 'atlatl_thrower', null, null] };
    const by = (h: Harness, t: string) => [h.died('bonker', 'turret', t), h.died('bonker', 'turret', t), h.died('tuskback', 'turret', t)];
    const h = new Harness(cfg);
    h.advance();
    expect(new AdaptiveHints().update(h.input(by(h, 'grumpy_toad')))?.varKeys).toBeUndefined();
    const h2 = new Harness(cfg);
    h2.advance();
    expect(new AdaptiveHints().update(h2.input(by(h2, 'log_roller')))).toMatchObject({ target: 'card2', varKeys: { card: content.units['atlatl_thrower']!.nameKey } });
  });

  it('never sends a support: a Friar (150) outranges the Pitch Cauldron (130), the Longbowman behind it is named', () => {
    const cfg = config();
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'friar', 'longbowman', null, null] };
    const h = new Harness(cfg);
    h.advance();
    const losses = [h.died('bonker', 'turret', 'pitch_cauldron'), h.died('bonker', 'turret', 'pitch_cauldron'), h.died('bonker', 'turret', 'pitch_cauldron')];
    expect(new AdaptiveHints().update(h.input(losses))).toMatchObject({ target: 'card2', varKeys: { card: content.units['longbowman']!.nameKey } });
  });
});

describe('item 7: the Economy beat by 1:15 at the latest (R7 flows review, finding 2)', () => {
  const treasuryOnly = { ...MATCH2, beats: MATCH2.beats.filter((b) => b.id === 'm2.treasury') };
  const started = (h: Harness): Ev => ({ e: 'researchStarted', side: 0, pick: 'economy.granary', cost: 150, endTick: h.state.tick + 200 });

  it('a player who can pay sees it from 0:15, as before', () => {
    const h = new Harness();
    const d = new TutorialDirector(treasuryOnly, { adaptive: false });
    h.gold(250);
    h.state.tick = sec(15);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury');
  });

  it('a player who keeps spending sees it at 1:15, is let go 12 s later, and never sees it again', () => {
    const h = new Harness();
    const log: DirectorLogEntry[] = [];
    const d = new TutorialDirector(treasuryOnly, { adaptive: false, onLog: (e) => log.push(e) });
    h.gold(20);
    for (let t = sec(15); t < MATCH2_TREASURY_LATEST; t += sec(5)) {
      h.state.tick = t;
      d.update(h.input());
      expect(d.prompt, `at ${t}`).toBeNull();
    }
    h.state.tick = MATCH2_TREASURY_LATEST;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm2.treasury', target: 'council' });
    h.state.tick = MATCH2_TREASURY_LATEST + sec(11);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury');
    h.state.tick = MATCH2_TREASURY_LATEST + sec(12);
    d.update(h.input());
    expect(d.prompt).toBeNull();
    h.gold(500);
    h.state.tick = sec(200);
    d.update(h.input());
    expect(d.prompt).toBeNull();
    expect(log.filter((e) => e.id === 'm2.treasury').map((e) => e.kind)).toEqual(['beatShown', 'beatTimeout']);
  });

  it('shown unaffordable, gold that arrives in time keeps it up to its full 30 s, and research ends it', () => {
    const h = new Harness();
    const d = new TutorialDirector(treasuryOnly, { adaptive: false });
    h.gold(20);
    h.state.tick = MATCH2_TREASURY_LATEST;
    d.update(h.input());
    h.gold(250);
    h.state.tick = MATCH2_TREASURY_LATEST + sec(20);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury');
    h.advance();
    d.update(h.input([started(h)]));
    expect(d.prompt).toBeNull();
  });
});

describe('item 7: the Economy beat never cuts a hint on screen', () => {
  it('a hint showing at 1:15 is waited out, then the beat shows', () => {
    const h = new Harness();
    const treasuryOnly = { ...MATCH2, beats: MATCH2.beats.filter((b) => b.id === 'm2.treasury') };
    const d = new TutorialDirector(treasuryOnly, { adaptive: true });
    h.gold(20);
    // four rope beats on our base ending 2 s before 1:15: "Your base crumbles..." shows from then
    h.state.tick = MATCH2_TREASURY_LATEST - sec(6);
    for (let k = 0; k < 4; k += 1) {
      h.state.tick += sec(1);
      d.update(h.input([{ e: 'crumbled', side: 0, amount: 100 }]));
    }
    const hintAt = h.state.tick;
    expect(d.prompt?.id).toBe('hint.crumbling');
    h.state.tick = MATCH2_TREASURY_LATEST;
    d.update(h.input());
    expect(d.prompt?.id).toBe('hint.crumbling');
    h.state.tick = hintAt + ADAPTIVE.showTicks;
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury');
  });
});

describe('the Economy beat followed to the pick (R6 leftovers review, findings 2 and 3)', () => {
  it('keeps its full 30 s once followed, says the pick line (its own prompt id), and research ends it', () => {
    const h = new Harness();
    const treasuryOnly = { ...MATCH2, beats: MATCH2.beats.filter((b) => b.id === 'm2.treasury') };
    const d = new TutorialDirector(treasuryOnly, { adaptive: false });
    h.gold(20);
    h.state.tick = MATCH2_TREASURY_LATEST;
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm2.treasury', textKey: 'tutorial.m2.treasury' });
    // the player opens the Council and the Economy line by 1:19: the UI reports the pick step
    h.state.tick = MATCH2_TREASURY_LATEST + sec(4);
    d.follow('m2.treasury');
    d.update(h.input());
    expect(d.prompt).toMatchObject({ id: 'm2.treasury.pick', textKey: 'tutorial.m2.treasuryPick', target: 'council' });
    expect(i18n.t('tutorial.m2.treasuryPick')).toBe('Granary: tap it when you can pay.');
    // past the 12 s that let go of a player who did not follow
    h.state.tick = MATCH2_TREASURY_LATEST + sec(20);
    d.update(h.input());
    expect(d.prompt?.id).toBe('m2.treasury.pick');
    h.gold(150);
    h.advance();
    d.update(h.input([{ e: 'researchStarted', side: 0, pick: 'economy.granary', cost: 150, endTick: h.state.tick + 200 }]));
    expect(d.prompt).toBeNull();
  });

  it('without research it ends at its own 30 s, and a follow for another prompt changes nothing', () => {
    const h = new Harness();
    const treasuryOnly = { ...MATCH2, beats: MATCH2.beats.filter((b) => b.id === 'm2.treasury') };
    const d = new TutorialDirector(treasuryOnly, { adaptive: false });
    h.gold(20);
    h.state.tick = MATCH2_TREASURY_LATEST;
    d.update(h.input());
    d.follow('m2.scroll');
    h.state.tick = MATCH2_TREASURY_LATEST + sec(12);
    d.update(h.input());
    expect(d.prompt).toBeNull();
    const d2 = new TutorialDirector(treasuryOnly, { adaptive: false });
    h.state.tick = MATCH2_TREASURY_LATEST;
    d2.update(h.input());
    d2.follow('m2.treasury.pick');
    h.state.tick = MATCH2_TREASURY_LATEST + sec(29);
    d2.update(h.input());
    expect(d2.prompt?.id).toBe('m2.treasury.pick');
    h.state.tick = MATCH2_TREASURY_LATEST + sec(30);
    d2.update(h.input());
    expect(d2.prompt).toBeNull();
  });
});
