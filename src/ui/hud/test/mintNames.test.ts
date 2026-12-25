/**
 * The Mint's card names (queue item 42) against the battle tray's name rule (`docs/copy-guide.md` "Names"): a Mint is
 * a fort, which the Fort button shows by its face, not in the troop tray; the names still fit the tightest tray's
 * name box (39 px from the 11 px floor, two lines, the fitter of `nameFit.ts`), so no screen ever has to cut one.
 */
import { describe, expect, it } from 'vitest';
import { mintContentFor, MINT_IDS } from '@/content/mint';
import { i18n } from '@/i18n';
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
    const c = mintContentFor();
    expect(MINT_IDS.length).toBe(8);
    const hidden = MINT_IDS.map((id) => i18n.t(c.forts[id]!.nameKey)).filter((name) => fitTrayName([name, null], measure, 39, 11).hidden);
    expect(hidden).toEqual([]);
  });
});

describe('the Mint card texts (copy guide keyword template)', () => {
  const TEMPLATE = 'Mint: pays 25 gold every 10 s, ten times, then closes. Breaking it pays the enemy 75 gold.';
  it('each is one line of its own flavour, then the Mint template word for word', () => {
    const flavours = new Set<string>();
    for (const id of MINT_IDS) {
      const desc = i18n.t(`card.${id}.desc`);
      expect(desc.endsWith(` ${TEMPLATE}`), id).toBe(true);
      const flavour = desc.slice(0, -TEMPLATE.length - 1);
      expect(flavour.split('. ').length, id).toBe(1);
      expect(flavour.endsWith('.'), id).toBe(true);
      flavours.add(flavour);
    }
    expect(flavours.size).toBe(MINT_IDS.length);
  });
});
