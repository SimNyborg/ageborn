/**
 * The Mint's tip lines (queue item 42): its payout numbers, and its own traits in place of the decay line (it closes
 * after its last coin, breaking it pays the enemy, Siege stops it); every key has an English string.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { mintContentFor } from '@/content/mint';
import { i18n } from '@/i18n';
import { fortBountyGold, fortNumbers, fortTraitParams, fortTraits, mintGhostLabel } from '../fortInfo';

const mint = mintContentFor().forts['gold_sluice']!;
const t = (key: string, params?: Record<string, string | number>): string => i18n.t(key, params);

describe('the Mint in the fort tip', () => {
  it('lists its payout and how many', () => {
    expect(fortNumbers({ t }, mint)).toEqual([`${t('fort.stat.hp')} ${mint.hp}`, '25 gold every 10 s', '10 payouts']);
  });

  it('has its own traits in place of the decay line, each with a string', () => {
    const traits = fortTraits(mint, true);
    expect(traits).not.toContain('fort.trait.decay');
    expect(traits).toEqual(expect.arrayContaining(['fort.trait.heavyX2', 'fort.trait.mintClose', 'fort.trait.mintBounty', 'fort.trait.mintSiege']));
    for (const k of traits) expect(t(k), k).not.toBe(k);
  });

  it('says the bounty one way: the copy template\'s words, in the trait and the card text', () => {
    const c = mintContentFor();
    expect(fortBountyGold(c, mint)).toBe(75);
    const rule = 'Breaking it pays the enemy 75 gold';
    expect(t('fort.trait.mintBounty', fortTraitParams(c, mint))).toBe(rule);
    // the 75 is read from content: a different cost or bounty rate changes the line
    expect(t('fort.trait.mintBounty', fortTraitParams(c, { ...mint, cost: 200 }))).toBe('Breaking it pays the enemy 100 gold');
    expect(t(`card.${mint.id}.desc`).endsWith(`${rule}.`)).toBe(true);
    // the role and answer lines of Card detail leave the rule to the card text and the traits
    for (const k of ['ui.fort.role.mint', 'ui.fort.answer.mint']) expect(t(k), k).not.toMatch(/75|half its cost/);
  });

  it('labels the drag ghost with what it pays in all and over how long', () => {
    expect(mintGhostLabel(t, mint)).toBe('Pays 250 over 1:40');
    expect(mintGhostLabel(t, { ...mint, mint: { ...mint.mint!, payouts: 8, everyMs: 7500 } })).toBe('Pays 200 over 1:00');
    expect(mintGhostLabel(t, content.forts['palisade']!)).toBeNull();
  });

  it('leaves the other forts as they were', () => {
    const wall = content.forts['palisade']!;
    expect(fortTraits(wall)).toContain('fort.trait.decay');
    expect(fortTraits(wall).some((k) => k.includes('mint'))).toBe(false);
  });
});
