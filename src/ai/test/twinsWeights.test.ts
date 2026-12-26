/**
 * Item 55 design-4: Ada & Ivo take turns. The bot plays the weights of the twin in charge of the age it has reached
 * (Ada builds and holds, Ivo pushes) and swaps them at every evolve; every other General keeps one set.
 */
import { describe, expect, it } from 'vitest';
import { botProfile, createBot } from '@/ai';
import { readGeneral, weightsBp } from '../personalities';
import { content, observation } from './helpers';

const cfgOf = (bot: unknown): { weights: Record<string, number> } => (bot as { brainCfg: { weights: Record<string, number> } }).brainCfg;

describe('Ada & Ivo swap weights at every evolve (item 55 design-4)', () => {
  it('reads Ada in Stone and Ivo in Bronze from content, and nothing for the other Generals', () => {
    const g = readGeneral(content, 'twins')!;
    expect(g.ageWeights.stone?.turret).toBeGreaterThan(g.ageWeights.bronze?.turret ?? 0);
    expect(g.ageWeights.bronze?.aggr).toBeGreaterThan(g.ageWeights.stone?.aggr ?? 100);
    expect(Object.keys(g.ageWeights).sort()).toEqual(['bronze', 'cosmic', 'future', 'gunpowder', 'industrial', 'medieval', 'modern', 'stone']);
    for (const id of ['pip', 'kettle', 'moss', 'ledger', 'boomsworth', 'rook', 'tempest', 'warden']) expect(readGeneral(content, id)?.ageWeights, id).toEqual({});
  });

  it('plays the age it has reached: Ada, then Ivo after the evolve, then Ada again', () => {
    const g = readGeneral(content, 'twins')!;
    const bot = createBot(botProfile(content, { generalId: 'twins', tier: 6 }), 1, 7, content);
    const ages = ['stone', 'bronze', 'medieval'] as const;
    const at = (ageIndex: number) => ({ ...observation({ side: 1, ageIndex }), ages: [...ages] });
    bot.onTick(at(0));
    expect(cfgOf(bot).weights).toEqual(weightsBp(g.ageWeights.stone!));
    bot.onTick(at(1));
    expect(cfgOf(bot).weights).toEqual(weightsBp(g.ageWeights.bronze!));
    bot.onTick(at(2));
    expect(cfgOf(bot).weights).toEqual(weightsBp(g.ageWeights.medieval!));
  });

  it('keeps one set for a General without ages (Rook)', () => {
    const p = botProfile(content, { generalId: 'rook', tier: 6 });
    const bot = createBot(p, 1, 7, content);
    for (const ageIndex of [0, 1, 2]) {
      bot.onTick({ ...observation({ side: 1, ageIndex }), ages: ['stone', 'bronze', 'medieval'] });
      expect(cfgOf(bot).weights).toEqual(weightsBp(p.weights));
    }
  });

  it('keeps one set for a Commander that copies the Twins (a found player is not Ada and Ivo)', () => {
    const p = botProfile(content, { generalId: 'commander:twins:hoplite', personalityOf: 'twins', favoriteCard: 'hoplite', tier: 6 });
    expect(p.commander).toBe(true);
    const bot = createBot(p, 1, 7, content);
    for (const ageIndex of [0, 1, 2]) {
      bot.onTick({ ...observation({ side: 1, ageIndex }), ages: ['stone', 'bronze', 'medieval'] });
      expect(cfgOf(bot).weights).toEqual(weightsBp(p.weights));
    }
  });

  it('keeps one set for a Twins Commander with no favourite card: the flag tells it apart (release review D5)', () => {
    // commanderId('twins', null) when no troop passed the filter: no `favorite:` opening, still not Ada and Ivo
    const p = botProfile(content, { generalId: 'commander:twins:', personalityOf: 'twins', tier: 6 });
    expect(p.openings.some((o) => o.startsWith('favorite:'))).toBe(false);
    expect(p.commander).toBe(true);
    const bot = createBot(p, 1, 7, content);
    for (const ageIndex of [0, 1, 2]) {
      bot.onTick({ ...observation({ side: 1, ageIndex }), ages: ['stone', 'bronze', 'medieval'] });
      expect(cfgOf(bot).weights).toEqual(weightsBp(p.weights));
    }
    // The named Twins carry no flag and do swap
    expect(botProfile(content, { generalId: 'twins', tier: 6 }).commander).toBeUndefined();
  });
});
