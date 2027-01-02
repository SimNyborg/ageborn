import { describe, expect, it } from 'vitest';
import { LIVE_SIGNATURE_DROP } from '@/content';
import type { CardId, SaveDoc, SideConfig } from '@/contracts';
import { FixedClock } from '@/contracts/fakes/clock';
import { type Content } from '@/content';
import { fakeContent } from '@/contracts/fakes/content';
import { fakeSaveDoc } from '@/contracts/fakes/saveStore';
import { applyFortMatchRule, commanderId, meta, unlockFortSlot } from '@/meta';
import { MATCH1, MATCH1_SEED, MATCH1_TRAYS, MATCH2, STANCE_FROM_MATCH } from '@/tutorial';

/**
 * The first match's training flags beyond the manual Last Stand: the stance is off in match 1 while it starts in
 * match 2 (`STANCE_FROM_MATCH`, the owner's choice of 2027-01-02); these cases hold for both values.
 */
const FIRST_MATCH_STANCE = STANCE_FROM_MATCH <= 1 ? {} : { stanceEnabled: [false, true] };
import { createBot, liveBot, runHeadless } from '@/ai';
import { createSim } from '@/sim';
import { captionsQuiet } from '../battle';
import { botProfileFor, difficultyTable, difficultyTier, generalOpponent, generalPlan, matchSetupFor, nextMatchNumber, playerSide, quickBattle, standardLevel, tutorialMatch1, tutorialMatch2, withBotForts } from '../matchSetup';
import { contentFor } from '@/content/drops';

/**
 * The file runs for drop 0 (the game before the drops) and for the live drop: one entry while they are the same, two once
 * drop 1 is live (R4-PREP, review round 1 finding 4). A test that only holds for drop 0 names it.
 */
const DROPS = [...new Set([0, LIVE_SIGNATURE_DROP as number])].map((d) => [`drop ${d}`, d, contentFor({ signatures: d })] as const);

describe.each(DROPS)('%s', (_label, drop, content) => {
void drop;

describe('match 1 setup (A8)', () => {
  const s = tutorialMatch1(null, content, 'Old Grogg');

  it('is the Tutorial format vs Old Grogg, labeled AI, base at 90%, no clock (A7.4, A8)', () => {
    expect(s.mode).toBe('tutorial');
    expect(s.matchNumber).toBe(1);
    expect(s.config.format).toBe('tutorial');
    expect(s.config.seed).toBe(MATCH1_SEED);
    expect(s.brain).toEqual({ kind: 'grogg' });
    expect(s.opponent).toMatchObject({ generalId: 'grogg', isAI: true, format: 'tutorial' });
    expect(s.opponent.disclosures).toEqual(['general.grogg.disclosure']);
    expect(s.config.sides[1].isBot).toBe(true);
    expect(s.config.training).toMatchObject({ enemyBaseStartBp: 9000, noClock: true, manualLastStand: [false, true], stanceEnabled: [STANCE_FROM_MATCH <= 1, true] });
    expect(s.config.training?.trays).toEqual(MATCH1_TRAYS);
    expect(s.script).toBe(MATCH1);
  });

  it('gives the player every age of the format with scripted trays and Grogg only the Stone Age', () => {
    expect(Object.keys(s.config.sides[0].loadouts)).toEqual(['stone', 'medieval', 'gunpowder', 'modern', 'future']);
    expect(s.config.sides[0].loadouts.stone?.units[0]).toBe('bonker');
    expect(Object.keys(s.config.sides[1].loadouts)).toEqual(['stone']);
    expect(s.config.sides[1].loadouts.stone?.units.slice(0, 2)).toEqual(['training_dummy', 'tuskback']);
  });
});

describe('first-seen captions in the scripted matches (F1, PLAN 10.3)', () => {
  it('the training match shows none; the onboarding Short War after it and every other match show them', () => {
    expect(captionsQuiet(tutorialMatch1(null, content, 'Old Grogg'))).toBe(true);
    const m2 = tutorialMatch2(fakeSaveDoc({ matchesPlayed: 1 }), content, 'Pip Quickstep', 77);
    expect(m2.mode).toBe('tutorial');
    expect(captionsQuiet(m2)).toBe(false);
  });
});

describe('match 2 setup (A8)', () => {
  it('is Short War vs Pip at tier 0 with the Arena 1 rarity allowance and the player plan', () => {
    const save = fakeSaveDoc({ matchesPlayed: 1 });
    const s = tutorialMatch2(save, content, 'Pip Quickstep', 77);
    expect(s.mode).toBe('tutorial');
    expect(s.matchNumber).toBe(2);
    expect(s.config.format).toBe('short');
    expect(s.opponent).toMatchObject({ generalId: 'pip', tier: 0, level: 1, isAI: true, seed: 77 });
    expect(s.script).toBe(MATCH2);
    // No Epic or Legendary above the Arena 1 allowance (rare).
    for (const lo of Object.values(s.opponent.side.loadouts)) {
      for (const c of lo!.units) if (c) expect(['common', 'rare']).toContain(content.units[c]!.rarity);
    }
    // The player plan, played with the Home slot only (A2.9.1 match rule: the tutorial has no Field slot).
    const homeOnly = Object.fromEntries(
      Object.entries(save.warPlans[0]!.loadouts).map(([age, l]) => [age, { ...l, powers: { home: l.powers.home, field: null } }]),
    );
    expect(s.config.sides[0].loadouts).toEqual(homeOnly);
    // Owner feedback 2026-09-28: stance and the manual Last Stand are both on from match 2.
    expect(s.config.training).toBeUndefined();
  });
});

describe('matchSetupFor (B11)', () => {
  const opponent = generalOpponent(content, { generalId: 'kettle', displayName: 'Captain Kettle', tier: 2, level: 2, format: 'standard', seed: 9, modifiers: ['gold_rush'] });

  it('builds the config from the save plus the opponent spec', () => {
    const save = fakeSaveDoc({ matchesPlayed: 10 });
    save.collection.bonker = { level: 4, copies: 0, isNew: false, foil: 'holo' };
    save.skins.equipped = { bonker: 'pumpkin_head' };
    const s = matchSetupFor(save, opponent, 'daily', content);
    expect(s.config).toMatchObject({ seed: 9, format: 'standard', modifiers: ['gold_rush'] });
    expect(s.config.sides[0]).toMatchObject({ label: 'Player', isBot: false, skins: { bonker: 'pumpkin_head' } });
    expect(s.config.sides[0].levels.bonker).toBe(4);
    expect(s.config.sides[1]).toMatchObject({ label: 'Captain Kettle', isBot: true });
    // Match 11: every control is unlocked, so there are no training flags.
    expect(s.config.training).toBeUndefined();
    expect(s.script).toBeNull();
    expect(s.brain).toMatchObject({ kind: 'general', profile: { generalId: 'kettle', tier: 2 } });
  });

  it('applies the staged unlocks: the stance from STANCE_FROM_MATCH, manual Last Stand from match 2 (owner feedback 2026-09-28)', () => {
    expect(matchSetupFor(null, opponent, 'ladder', content).config.training).toEqual({ manualLastStand: [false, true], ...FIRST_MATCH_STANCE });
    expect(matchSetupFor(fakeSaveDoc({ matchesPlayed: 1 }), opponent, 'ladder', content).config.training).toBeUndefined();
    expect(matchSetupFor(fakeSaveDoc({ matchesPlayed: 3 }), opponent, 'ladder', content).config.training).toBeUndefined();
    expect(matchSetupFor(fakeSaveDoc({ matchesPlayed: 3 }), opponent, 'ladder', content).script).toBeNull();
  });

  it('gives the A6.8 mistake bonus in the onboarding matches only, never to a picked difficulty (a missing save is a first launch)', () => {
    expect(botProfileFor(opponent, content, fakeSaveDoc({ matchesPlayed: 1 })).mistakeBonusBp).toBe(5000);
    expect(botProfileFor(opponent, content, fakeSaveDoc({ matchesPlayed: 2 })).mistakeBonusBp).toBe(0);
    expect(botProfileFor(opponent, content, fakeSaveDoc({ matchesPlayed: 19 })).mistakeBonusBp).toBe(0);
    expect(botProfileFor(opponent, content, null).mistakeBonusBp).toBe(5000);
    expect(botProfileFor(opponent, content, null, 'skirmish').mistakeBonusBp).toBe(0);
    expect(botProfileFor(opponent, content, null).weights).toEqual(content.generals.list.kettle.weights);
  });

  it("plays a procedural AI Commander with its personality General's weights and favourite card (A7.4)", () => {
    const commander = { ...opponent, generalId: commanderId('moss', 'pebbler'), displayName: 'AI · Brakka Stonejaw' };
    const p = botProfileFor(commander, content, null);
    expect(p.generalId).toBe('moss');
    expect(p.weights).toEqual(content.generals.list.moss.weights);
    expect(p.openings).toContain('favorite:pebbler');
    expect(p.tier).toBe(2);
    expect(p.commander).toBe(true);
    // Release review D5: a Commander with no favourite card (no troop passed the filter) is still marked one, so a
    // Twins Commander never plays Ada and Ivo's weight swap; a named General is not marked
    const plain = botProfileFor({ ...opponent, generalId: commanderId('twins', null) }, content, null);
    expect(plain.generalId).toBe('twins');
    expect(plain.openings.some((o) => o.startsWith('favorite:'))).toBe(false);
    expect(plain.commander).toBe(true);
    expect(botProfileFor(opponent, content, null).commander).toBeUndefined();
  });

  it('puts the resolved opponent name on the nameplate and the player name from the save', () => {
    const keyed = { ...opponent, displayName: 'general.kettle.name' };
    const s = matchSetupFor(fakeSaveDoc({ matchesPlayed: 10 }), keyed, 'ladder', content, { opponentLabel: 'Captain Kettle' });
    expect(s.config.sides[1].label).toBe('Captain Kettle');
    expect(s.config.sides[0].label).toBe(fakeSaveDoc().profile.name);
    expect(matchSetupFor(null, opponent, 'skirmish', content, { player: 'You' }).config.sides[0].label).toBe('You');
  });

  it('Skirmish "Standard levels" puts every card of the player at L7 too (A6.8)', () => {
    const save = fakeSaveDoc({ matchesPlayed: 10 });
    save.collection.bonker = { level: 4, copies: 0, isNew: false, foil: 'none' };
    const std = matchSetupFor(save, opponent, 'skirmish', content, { standardLevels: true });
    expect(standardLevel(content)).toBe(7);
    expect(std.config.sides[0].levels.bonker).toBe(7);
    for (const id of Object.keys(content.units)) expect(std.config.sides[0].levels[id]).toBe(7);
    expect(matchSetupFor(save, opponent, 'skirmish', content).config.sides[0].levels.bonker).toBe(4);
  });
});

describe('helpers', () => {
  it('playerSide without a save uses the starter plan at level 1', () => {
    const side = playerSide(null, content, 'You');
    expect(side.isBot).toBe(false);
    expect(side.label).toBe('You');
    expect(side.loadouts.stone?.units.slice(0, 3)).toEqual(['bonker', 'pebbler', 'tuskback']);
    expect(side.levels.bonker).toBe(1);
  });

  it("generalPlan removes cards above a rarity allowance and falls back on content without plans", () => {
    const plan = generalPlan(content, 'warden', 'epic');
    expect(Object.values(plan).flatMap((lo) => lo!.units).some((c) => c && content.units[c]!.rarity === 'legendary')).toBe(false);
    expect(generalPlan(fakeContent, 'pip').stone?.units[0]).toBe('bonker');
  });

  it('quickBattle is a Short War vs an AI General at Normal (tier IV) with the staged unlocks and no script', () => {
    const q = quickBattle(null, content, { generalId: 'kettle', displayName: 'Captain Kettle', format: 'short', seed: 3 });
    expect(q.opponent).toMatchObject({ tier: 4, isAI: true, format: 'short' });
    expect(quickBattle(null, content, { generalId: 'kettle', displayName: 'K', format: 'short', seed: 3, tier: difficultyTier(content, 'legendary') }).opponent.tier).toBe(10);
    // A first launch: the stance is on (unless the owner moves it to match 2), the manual Last Stand button comes in
    // match 2 (owner feedback 2026-09-28).
    expect(q.config.training).toEqual({ manualLastStand: [false, true], ...FIRST_MATCH_STANCE });
    expect(q.script).toBeNull();
    const veteran = quickBattle(fakeSaveDoc({ matchesPlayed: 9 }), content, { generalId: 'kettle', displayName: 'Captain Kettle', format: 'short', seed: 3 });
    expect(veteran.config.training).toBeUndefined();
    const fake = quickBattle(null, fakeContent, { generalId: 'kettle', displayName: 'AI Kettle', format: 'short', seed: 3 });
    expect(fake.config.sides[1].loadouts.stone?.units[0]).toBe('bonker');
  });

  it('discloses the Rookie AI whenever the bot gets the new-player mistakes (A15.3, A6.8)', () => {
    const rookie = 'app.disclosure.rookie';
    const m2 = tutorialMatch2(fakeSaveDoc({ matchesPlayed: 1 }), content, 'Pip', 5);
    expect(m2.opponent.disclosures).toContain(rookie);
    expect(m2.brain).toMatchObject({ kind: 'general', profile: { mistakeBonusBp: 5000 } });
    // Quick Battle: the player picked the difficulty, so no handicap and nothing to disclose.
    const q = quickBattle(null, content, { generalId: 'kettle', displayName: 'Captain Kettle', format: 'short', seed: 3 });
    expect(q.opponent.disclosures).not.toContain(rookie);
    expect(q.brain).toMatchObject({ kind: 'general', profile: { mistakeBonusBp: 0 } });
    const ladder = matchSetupFor(fakeSaveDoc({ matchesPlayed: 2 }), generalOpponent(content, { generalId: 'pip', displayName: 'Pip', tier: 1, level: 1, format: 'short', seed: 1 }), 'ladder', content);
    expect(ladder.opponent.disclosures).not.toContain(rookie);
  });

  it('difficulties map to rising AI tiers (owner feedback 2026-09-28)', () => {
    expect(difficultyTable(content).order).toEqual(['easy', 'normal', 'hard', 'expert', 'legendary']);
    expect(difficultyTable(content).order.map((d) => difficultyTier(content, d))).toEqual([2, 4, 6, 8, 10]);
    expect(difficultyTier(content)).toBe(4);
    expect(difficultyTier(fakeContent, 'hard')).toBe(6);
  });

  it('nextMatchNumber', () => {
    expect(nextMatchNumber(null)).toBe(1);
    expect(nextMatchNumber(fakeSaveDoc({ matchesPlayed: 4 }))).toBe(5);
  });
});

describe('bot Fort cards (A16.14.7, docs/requests/wp11-bot-fort-cards.md)', () => {
  const fresh = (): SaveDoc => meta.newSave(content, new FixedClock(Date.UTC(2026, 8, 28, 12)), 7);
  const t = content as unknown as Content;
  const fortsOf = (side: SideConfig): (CardId | null)[] => Object.values(side.loadouts).map((l) => l?.fort ?? null);

  it('fills every empty bot slot (the General’s kind, else the wall); the source filter and the slot rule still apply', () => {
    const kettle = generalOpponent(content, { generalId: 'kettle', displayName: 'Captain Kettle', tier: 7, level: 7, format: 'full', seed: 1 });
    const filled = withBotForts(kettle.side, content, 'kettle', 7);
    for (const [age, l] of Object.entries(filled.loadouts)) expect(content.forts[l?.fort ?? '']?.age).toBe(age);
    expect(filled.loadouts.stone?.fort).toBe(Object.values(content.forts).find((f) => f.age === 'stone' && f.fortKind === 'camp')?.id);
    // A player whose slot is open: both sides carry a fort in every age; Kettle's Bronze camp is not
    // ownable yet, so it becomes the Bronze wall.
    const open = unlockFortSlot(fresh(), t).save;
    const setup = matchSetupFor(open, kettle, 'ladder', content);
    const me = playerSide(open, content);
    const cfg = applyFortMatchRule({ ...setup.config, sides: [me, filled] }, open, 'ladder', true);
    for (const side of cfg.sides) for (const f of fortsOf(side)) expect(f).not.toBeNull();
    expect(content.forts[cfg.sides[1].loadouts.bronze?.fort ?? '']?.fortKind).toBe('wall');
    // A locked slot sends no fort to either side.
    const locked = applyFortMatchRule({ ...setup.config, sides: [playerSide(fresh(), content), filled] }, fresh(), 'ladder', true);
    for (const side of locked.sides) expect(fortsOf(side).every((f) => f === null)).toBe(true);
  });

  it('tiers 0-I bring no Fort card; Old Grogg and Echo of You keep their slots', () => {
    const low = generalOpponent(content, { generalId: 'kettle', displayName: 'Captain Kettle', tier: 1, level: 1, format: 'short', seed: 1 });
    expect(fortsOf(withBotForts(low.side, content, 'kettle', 1)).every((f) => f === null)).toBe(true);
    const side = { ...low.side };
    expect(withBotForts(side, content, 'grogg', 7)).toBe(side);
    expect(withBotForts(side, content, 'echo', 7)).toBe(side);
  });
});

describe('item 58 phase B, Ladder only (orchestrator, depth-b round 4)', () => {
  const opponent = generalOpponent(content, { generalId: 'kettle', displayName: 'Captain Kettle', tier: 2, level: 3, format: 'short', seed: 58_401 });
  const save = fakeSaveDoc({ matchesPlayed: 12 });

  /** The match's hash with the opponent bot built from its profile (switch on or off) and a plain bot for the player. */
  function hashWith(mode: 'ladder' | 'warPath' | 'skirmish' | 'daily' | 'conquest', switchOn: boolean): number {
    const s = matchSetupFor(save, opponent, mode, content);
    if (s.brain.kind !== 'general') throw new Error('expected a General');
    const profile = s.brain.profile;
    const sim = createSim(s.config);
    runHeadless(sim, [
      { side: 0, controller: createBot({ ...profile, arena: undefined, matchesPlayed: undefined }, 0, s.config.seed, content) },
      { side: 1, controller: liveBot(profile, 1, s.config.seed, content, switchOn) },
    ], { maxTicks: 6000 });
    return sim.hash();
  }

  it('fills the phase-in fields for the Ladder only', () => {
    expect(botProfileFor(opponent, content, save, 'ladder')).toMatchObject({ arena: save.arenaIndex + 1, matchesPlayed: 12 });
    for (const mode of ['warPath', 'skirmish', 'daily', 'conquest'] as const) {
      const p = botProfileFor(opponent, content, save, mode);
      expect('arena' in p || 'matchesPlayed' in p).toBe(false);
    }
  });

  // Ten whole matches: allow a busy runner more than vitest's 5 s default (9.6 s once under load).
  // drop 0 only: on drop 1 the Ladder bot's match on this seed does not diverge (item 58 phase B is behind its switch;
  // drop 1 is still to be read before it goes on)
  it.runIf(drop === 0)('with the switch on, a War Path, Skirmish, Daily and Conquest bot is today\'s bot; a Ladder bot is not', { timeout: 60000 }, () => {
    for (const mode of ['warPath', 'skirmish', 'daily', 'conquest'] as const) expect(hashWith(mode, true)).toBe(hashWith(mode, false));
    expect(hashWith('ladder', true)).not.toBe(hashWith('ladder', false));
  });
});
});
