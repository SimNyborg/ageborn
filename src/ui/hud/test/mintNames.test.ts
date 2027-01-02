/**
 * The Mint's card names (queue item 42) against the battle tray's name rule (`docs/copy-guide.md` "Names"): a Mint is
 * a fort, which the Fort button shows by its face, not in the troop tray; the names still fit the tightest tray's
 * name box (39 px from the 11 px floor, two lines, the fitter of `nameFit.ts`), so no screen ever has to cut one.
 */
import { describe, expect, it } from 'vitest';
import { mintContentFor, MINT_IDS } from '@/content/mint';
import { i18n } from '@/i18n';
import { fortBountyGold } from '../../components/fortInfo';
import { fitTrayName, type MeasureText } from '../nameFit';
import metrics from './fixtures/ageborn-text-700.metrics.json';

const advance: Record<string, number> = metrics.advance;
const kern: Record<string, number> = metrics.kern;
const measure: MeasureText = (text, px) => {
  let units = 0;
  for (let i = 0; i < text.length; i++) units += (advance[text[i]!] ?? 0) + (kern[text.slice(i, i + 2)] ?? 0);
  return (units * px) / metrics.unitsPerEm;
};

describe("the Mint's names", () => {
  it('fit the tightest tray name box on two lines', () => {
    const c = mintContentFor({ unmerged: true });
    expect(MINT_IDS.length).toBe(8);
    const hidden = MINT_IDS.map((id) => i18n.t(c.forts[id]!.nameKey)).filter((name) => fitTrayName([name, null], measure, 39, 11).hidden);
    expect(hidden).toEqual([]);
  });
});

describe('the Mint card texts (copy guide keyword template)', () => {
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  /** The template built from the content's numbers, so a balance change fails here until the words follow. */
  const template = (id: string): string => {
    const c = mintContentFor({ unmerged: true });
    const f = c.forts[id]!;
    const m = f.mint!;
    const bounty = fortBountyGold(c, f);
    return `Mint: pays ${m.goldPerPayout} gold every ${Math.round(m.everyMs / 1000)} s, ${WORDS[m.payouts]} times, then closes. Breaking it pays the enemy ${bounty} gold.`;
  };

  it('the copy guide carries the template for the numbers as they are', () => {
    expect(template(MINT_IDS[0]!)).toBe('Mint: pays 25 gold every 10 s, ten times, then closes. Breaking it pays the enemy 75 gold.');
  });

  it('each is one line of its own flavour, then the Mint template word for word', () => {
    const flavours = new Set<string>();
    for (const id of MINT_IDS) {
      const want = template(id);
      const desc = i18n.t(`card.${id}.desc`);
      expect(desc.endsWith(` ${want}`), id).toBe(true);
      const flavour = desc.slice(0, -want.length - 1);
      expect(flavour.split('. ').length, id).toBe(1);
      expect(flavour.endsWith('.'), id).toBe(true);
      flavours.add(flavour);
    }
    expect(flavours.size).toBe(MINT_IDS.length);
  });
});
