/**
 * The Mint content (queue item 42, behind `LIVE_MINT`): it validates on its own and on top of every signature drop,
 * the live content stays without it, and the Mint's static checks catch each class of mistake.
 */
import { describe, expect, it } from 'vitest';
import type { FortDef } from '@/contracts/content';
import { SIGNATURE_DROP_IDS, contentFor } from '../drops';
import { LIVE_SIGNATURE_DROP, content } from '../index';
import { LIVE_MINT, MINT_IDS, MINT_ROWS, mintContentFor } from '../mint';
import { validateContent } from '../schema';
import type { Content } from '../types';
import { cloneData } from '../util';

function withMint(c: Content, id: string, patch: Partial<FortDef>): Content {
  const out = cloneData(c) as Content;
  (out.forts as Record<string, FortDef>)[id] = { ...(out.forts[id] as FortDef), ...patch };
  return out;
}

describe('the Mint content', () => {
  it('is off in the live game', () => {
    expect(LIVE_MINT).toBe(false);
    expect(Object.values(content.forts).filter((f) => f.fortKind === 'mint')).toEqual([]);
  });

  it('validates with every signature drop, and its hash names neither the live nor the drop content', () => {
    for (const drop of SIGNATURE_DROP_IDS) {
      const c = mintContentFor({ signatures: drop });
      expect(validateContent(c)).toEqual([]);
      expect(c.hash).not.toBe(contentFor({ signatures: drop }).hash);
      // one Mint for each age of the build: drop 3 plays the merged Future, so the Cosmic Age's has no age to stand in
      const mints = MINT_IDS.filter((id) => c.forts[id]?.fortKind === 'mint');
      expect(mints).toEqual(Object.values(MINT_ROWS).filter((m) => c.order.ages.includes(m.age)).map((m) => m.id));
      expect(mints).toHaveLength(c.order.ages.length);
    }
  });

  it('is compiled once per drop, on the live drop by default', () => {
    expect(mintContentFor()).toBe(mintContentFor({ signatures: LIVE_SIGNATURE_DROP }));
    expect(mintContentFor({ signatures: 0 })).toBe(mintContentFor({ signatures: 0 }));
  });

  it('every Mint has its strings', async () => {
    const en = (await import('@/i18n/content.en.json')).default as unknown as { card: Record<string, { name: string; desc?: string }> };
    for (const id of MINT_IDS) {
      expect(en.card[id]?.name).toBeTruthy();
      expect(en.card[id]?.desc).toMatch(/25 gold every 10 s/);
    }
  });

  it('the static checks catch a Mint that pays by age, pays XP, costs too little, stands on Field pads or pays back late', () => {
    const c = mintContentFor();
    const bad = (patch: Partial<FortDef>) => validateContent(withMint(c, 'coin_press', patch)).map((i) => i.message);
    expect(bad({ mint: { goldPerPayout: 30, everyMs: 10000, payouts: 10, bountyXpBp: 0 } })).toContain('Mint gold is flat: 25 every 10 s in every age');
    expect(bad({ mint: { goldPerPayout: 25, everyMs: 10000, payouts: 10, bountyXpBp: 7000 } })).toContain('a destroyed Mint pays no XP');
    expect(bad({ cost: 100 })).toContain('a Mint is Rare, 150 gold, 3 pop');
    expect(bad({ pads: 'any' })).toContain('a Mint has a medium body on Home pads only');
    expect(bad({ mint: { goldPerPayout: 25, everyMs: 20000, payouts: 10, bountyXpBp: 0 } }).some((m) => m.startsWith('Mint gold is flat'))).toBe(true);
    expect(bad({ mint: undefined })).toContain('a Mint has mint data and only a Mint has it');
  });
});
