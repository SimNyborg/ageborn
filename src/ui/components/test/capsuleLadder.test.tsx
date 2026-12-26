/**
 * The 2026-09-29 capsule ladder in the UI components (DESIGN A6.4, A10; ui-plan 3.2, 3.5;
 * docs/requests/capsule-tiers-wp9.md): what an unopened capsule may show, the drum icon's rings,
 * summit gems and crests, and the odds sheet's ladder lines. Everything comes from the content tables.
 */
import { content } from '@/content';
import type { CapsuleTier, PendingCapsule } from '@/contracts';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { midGameSave } from '../../screens/fixtures/saves';
import { installDom, text, type FakeElement } from '../../screens/test/dom';
import { byVisibleTier, climbsOnOpen, legendaryBagTiers, pendingCrests, pendingNameKey, tierCrests, visibleTier } from '../capsuleLook';
import { CapsuleIcon, DRUM_RINGS, TIER_COLOR, TIER_LADDER } from '../icons';
import { UiKitContext, defaultKit } from '../kit';
import { LadderNotice } from '../LadderNotice';
import { OddsSheet } from '../OddsSheet';
import { oddsModel, skinRarityOddsBp } from '../oddsModel';

const caps = content.capsules;

let container: FakeElement | null = null;
function show(node: preact.ComponentChildren) {
  const dom = installDom();
  container = dom.container;
  act(() => render(<UiKitContext.Provider value={defaultKit}>{node}</UiKitContext.Provider>, container as unknown as HTMLElement));
  return dom.container;
}
afterEach(() => {
  if (container) act(() => render(null, container as unknown as HTMLElement));
  container = null;
});

function pending(kind: PendingCapsule['kind'], tier: CapsuleTier, startTier: CapsuleTier, createdAt = 0, scriptIndex: number | null = null): PendingCapsule {
  return { id: `${kind}-${tier}-${createdAt}`, kind, tier, startTier, scriptIndex, age: null, contents: { stacks: [], amber: 0, dust: 0, skin: null }, createdAt };
}

describe('the ladder the UI draws mirrors the content', () => {
  it('has the content tier order and the summit above the 4th ring', () => {
    expect([...TIER_LADDER]).toEqual(caps.tierOrder);
    expect(caps.tierOrder.indexOf(caps.summitAbove)).toBe(DRUM_RINGS - 1);
    // Every tier has a colour, the retired Jade and Platinum included (item 55 P1).
    expect(Object.keys(TIER_COLOR).sort()).toEqual(Object.keys(caps.tiers).sort());
  });

  it('keeps every new tier colour off the rarity colours (tier colours are fills, never rarity)', () => {
    const rarity = ['#B8C0CC', '#22B8CF', '#B066D9', '#F5B82E'];
    for (const tier of caps.tierOrder) expect(rarity).not.toContain(TIER_COLOR[tier].toUpperCase());
    expect(TIER_COLOR.gold).toBe('#EFE0B0');
    expect(TIER_COLOR.platinum).toBe('#C4F2EA');
    expect(TIER_COLOR.aeon).toBe('#5D3DFF');
  });

  it('crests come from the Legendary guarantees: Gold 1, Aeon 3, none below', () => {
    expect(caps.tierOrder.map((t) => tierCrests(caps, t))).toEqual([0, 0, 0, 1, 3]);
  });

  it('lists the Legendary tiers of the bag from the top with their exact counts', () => {
    expect(legendaryBagTiers(caps)).toEqual([
      { tier: 'aeon', n: 1 },
      { tier: 'gold', n: 7 },
    ]);
  });
});

describe('an unopened capsule shows only what is already true (A10, A15.1 red line 7)', () => {
  it('a climbing capsule shows its start tier and kind name, never its rolled tier or crests', () => {
    const win = pending('win', 'aeon', 'clay');
    const supply = pending('daily', 'gold', 'bronze');
    const meter = pending('meter', 'gold', 'clay');
    for (const c of [win, supply, meter]) {
      expect(climbsOnOpen(caps, c.kind)).toBe(true);
      expect(visibleTier(caps, c)).toBe(c.startTier);
      expect(pendingCrests(caps, c)).toBe(0);
    }
    expect(pendingNameKey(caps, win)).toBe('capsuleKind.win.name');
    expect(pendingNameKey(caps, supply)).toBe('capsuleKind.daily.name');
    expect(pendingNameKey(caps, pending('win', 'gold', 'clay', 0, 4))).toBe('ui.capsules.starter');
  });

  it('a fixed-tier capsule shows its tier, name and crests', () => {
    const road = pending('road', 'aeon', 'aeon');
    expect(climbsOnOpen(caps, 'road')).toBe(false);
    expect(visibleTier(caps, road)).toBe('aeon');
    expect(pendingCrests(caps, road)).toBe(3);
    expect(pendingNameKey(caps, road)).toBe('capsuleTier.aeon.name');
  });

  it('orders by the visible tier, then oldest first; a hidden Aeon never jumps the queue', () => {
    const list = [pending('win', 'aeon', 'clay', 1), pending('road', 'silver', 'silver', 3), pending('win', 'bronze', 'clay', 0), pending('daily', 'bronze', 'bronze', 2)];
    expect(byVisibleTier(caps, list).map((c) => c.id)).toEqual(['road-silver-3', 'daily-bronze-2', 'win-bronze-0', 'win-aeon-1']);
  });
});

describe('CapsuleIcon (ui-plan 3.5)', () => {
  const parts = (el: FakeElement) => ({
    rings: el.querySelectorAll('.ui-capicon__ring').length,
    summit: el.querySelectorAll('.ui-capicon__summit').length,
    crests: el.querySelectorAll('.ui-capicon__crestmark').length,
  });

  it('from 32 px lights rings 1-4 up to Gold, then a summit gem; crests only when asked', () => {
    const expected = [
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
      [4, 1],
    ];
    caps.tierOrder.forEach((tier, i) => {
      const el = show(<CapsuleIcon tier={tier} size={48} />);
      expect(parts(el)).toEqual({ rings: expected[i]![0], summit: expected[i]![1], crests: 0 });
      expect(el.querySelector('svg')!.getAttribute('data-tier')).toBe(tier);
    });
    expect(parts(show(<CapsuleIcon tier="aeon" size={48} crests={tierCrests(caps, 'aeon')} />)).crests).toBe(3);
  });

  it('below 32 px is a flat silhouette with a "★n" badge for crests', () => {
    const el = show(<CapsuleIcon tier="aeon" size={18} crests={3} />);
    expect(parts(el)).toEqual({ rings: 0, summit: 0, crests: 0 });
    expect(text(el.querySelector('.ui-capicon__crest')!)).toBe('★3');
    expect(show(<CapsuleIcon tier="silver" size={18} />).querySelector('.ui-capicon__crest')).toBeNull();
  });
});

describe('the odds sheet for the longer ladder', () => {
  it('builds the ladder lines from data', () => {
    const m = oddsModel(content.capsules, content.rarities, midGameSave(content), true, content.cosmetics.collections);
    expect(m.bagSize).toBe(200);
    expect(m.bag.map((r) => r.tier)).toEqual(caps.tierOrder);
    expect(m.legendaryBag.map((x) => `${x.n} ${x.tier}`)).toEqual(['1 aeon', '7 gold']);
    expect(m.tiers.map((r) => r.crests)).toEqual([0, 0, 0, 1, 3]);
    // Item 55 P1: every tier a capsule can open as is listed, and only those (Jade and Platinum are retired).
    expect(m.tiers.map((r) => r.tier)).toEqual(['clay', 'bronze', 'silver', 'gold', 'aeon']);
    expect(m.dailyBp.map((d) => d.tier)).toEqual(['bronze', 'silver', 'gold', 'aeon']);
    expect(m.legacyBag).toBe(false);
    expect(m.notice).toBe(false);
  });

  it('gives each skin tier the exact rarity split the roll uses (Wardrobe weights from skinMinRarity up)', () => {
    const m = oddsModel(content.capsules, content.rarities, midGameSave(content), true);
    const skins = content.rarities.skinOrder;
    for (const r of m.tiers) {
      const d = content.capsules.tiers[r.tier];
      if (d.skinChanceBp === 0) {
        expect(r.skinRarityBp, r.tier).toEqual([]);
        continue;
      }
      const from = skins.indexOf(d.skinMinRarity);
      const w = skins.filter((_, i) => i >= from).map((x) => content.rarities.skins[x].crateOddsBp);
      const total = w.reduce((a, b) => a + b, 0);
      expect(r.skinRarityBp.reduce((a, x) => a + x.bp, 0), r.tier).toBe(10000);
      r.skinRarityBp.forEach((x, i) => expect(Math.abs(x.bp - (w[i]! * 10000) / total), `${r.tier} ${x.rarity}`).toBeLessThan(1));
    }
    expect(skinRarityOddsBp(content.rarities, 'epic')).toEqual([
      { rarity: 'epic', bp: 8182 },
      { rarity: 'legendary', bp: 1818 },
    ]);
  });

  it('says so while a bag from before the ladder finishes (bagSize 100)', () => {
    const s = midGameSave(content);
    const legacy = { ...s, capsules: { ...s.capsules, bag: [0, 1, 1, 2, 6], bagSize: 100 } };
    const m = oddsModel(content.capsules, content.rarities, legacy, true);
    expect(m.bagTotal).toBe(100);
    expect(m.legacyBag).toBe(true);
    const el = show(<OddsSheet model={m} />);
    expect(text(el.querySelector('[data-testid="odds-bag-left"]')!)).toBe('5 of 100 left in your current bag');
    // Release review D4: the size line explains the 100; a bag with no Jade or Platinum slot gets no retired-slot line
    expect(m.bagOldSize).toBe(true);
    expect(m.bagRetired).toEqual([]);
    expect(text(el.querySelector('[data-testid="odds-bag-legacy"]')!)).toBe(
      'Your current bag was started when a bag held 100 capsules, so it finishes with that mix. The next bag holds 200.',
    );
    expect(el.querySelector('[data-testid="odds-bag-retired-jade"]')).toBeNull();
    expect(el.querySelector('[data-testid="odds-bag-retired-platinum"]')).toBeNull();
  });

  it('a 100 bag that still holds a Jade slot says both, each in its own line (release review D4)', () => {
    const s = midGameSave(content);
    const legacy = { ...s, capsules: { ...s.capsules, bag: [0, 3, 6], bagSize: 100 } };
    const m = oddsModel(content.capsules, content.rarities, legacy, true);
    expect(m.bagRetired).toEqual([{ tier: 'jade', grants: 'silver' }]);
    const el = show(<OddsSheet model={m} />);
    expect(text(el.querySelector('[data-testid="odds-bag-legacy"]')!)).toContain('held 100 capsules');
    expect(text(el.querySelector('[data-testid="odds-bag-retired-jade"]')!)).toBe(
      'Your current bag still has Jade slots from before the five tiers. They open as Silver, and the counts above include them.',
    );
    expect(el.querySelector('[data-testid="odds-bag-retired-platinum"]')).toBeNull();
  });

  it('says so while a 200 bag from before the five tiers still holds a Jade or Platinum slot (item 55 P1)', () => {
    const s = midGameSave(content);
    const old = { ...s, capsules: { ...s.capsules, bag: [0, 2, 3, 5], bagSize: 200 } };
    const m = oddsModel(content.capsules, content.rarities, old, true);
    expect(m.legacyBag).toBe(true);
    expect(m.bagOldSize).toBe(false);
    expect(m.bag.map((r) => [r.tier, r.leftInBag])).toEqual([['clay', 1], ['bronze', 0], ['silver', 2], ['gold', 0], ['aeon', 1]]);
    const el = show(<OddsSheet model={m} />);
    // no size line for a 200 bag; one line per retired tier it still holds
    expect(el.querySelector('[data-testid="odds-bag-legacy"]')).toBeNull();
    expect(text(el.querySelector('[data-testid="odds-bag-retired-jade"]')!)).toBe(
      'Your current bag still has Jade slots from before the five tiers. They open as Silver, and the counts above include them.',
    );
    expect(text(el.querySelector('[data-testid="odds-bag-retired-platinum"]')!)).toBe(
      'Your current bag still has Platinum slots from before the five tiers. They open as Aeon, and the counts above include them.',
    );
  });

  it('shows the list bag line, the reveal note, crests, sure skins and the ladder rules; tier names are plain text', () => {
    const el = show(<OddsSheet model={oddsModel(content.capsules, content.rarities, midGameSave(content), true, content.cosmetics.collections)} />);
    expect(text(el.querySelector('[data-testid="odds-aeon-line"]')!)).toBe('Exactly 1 Aeon and 7 Gold in every 200 Sundial Capsules.');
    expect(text(el.querySelector('[data-testid="odds-reveal-note"]')!)).toBe('Sundial and Supply Capsules show their tier when you open them.');
    expect(text(el.querySelector('[data-testid="odds-bag-gold"]')!)).toContain('★1');
    expect(text(el.querySelector('[data-testid="odds-bag-silver"]')!)).not.toContain('★');
    // Item 55 P1: no row for a retired tier
    expect(el.querySelector('[data-testid="odds-bag-jade"]')).toBeNull();
    expect(el.querySelector('[data-testid="odds-bag-platinum"]')).toBeNull();
    expect(text(el.querySelector('[data-testid="odds-extras-silver"]')!)).toContain('at least 2 Rare and 2 Epic');
    const aeon = text(el.querySelector('[data-testid="odds-extras-aeon"]')!);
    expect(aeon).toContain('Second and third Legendary: 1 copy each.');
    // The exact split the roll uses (A6.4 step 7, A15.3): the Wardrobe weights from Epic up, 1800 : 400.
    expect(aeon).toContain('A skin, Epic or better: Epic 81.82% and Legendary 18.18%.');
    expect(text(el.querySelector('[data-testid="odds-extras-gold"]')!)).toContain('45% chance of a skin: Rare 78%, Epic 18%, and Legendary 4%.');
    expect(text(el.querySelector('[data-testid="odds-extras-silver"]')!)).not.toContain('Legendary');
    const rules = text(el.querySelector('[data-testid="odds-ladder-rules"]')!);
    expect(rules).toContain('Each Legendary crest');
    expect(rules).toContain('summit strike');
    expect(rules).toContain('furthest from maxing');
    expect(rules).toContain('waiting in an unopened capsule or already in this capsule');
    expect(text(el.querySelector('[data-testid="odds-supply-aeon"]')!)).toContain('0.5%');
    // Tier colours are fills only (ui-plan 3.2): no text is painted in a tier colour.
    const painted = el.querySelectorAll('[style]').filter((x) => /(^|;)\s*color:/i.test(x.getAttribute('style') ?? ''));
    expect(painted).toEqual([]);
  });

  it('the notice card names the change, adds the legacy line only when a skill Aeon was granted, and closes', () => {
    const tiers = caps.tierOrder.map((tier) => ({ tier, crests: tierCrests(caps, tier) }));
    let closed = 0;
    let el = show(<LadderNotice tiers={tiers} onClose={() => (closed += 1)} />);
    // Item 55 P1: the card now says what the five-tier ladder changed for this save, in one line.
    expect(text(el.querySelector('#cap-notice-title')!)).toBe('Five capsule tiers');
    // Release review D11: a capsule already earned keeps every card; the retired tiers' rewards come as Silver and Aeon
    expect(text(el)).toContain(
      'Jade and Platinum are retired. A Jade capsule you already have shows as Silver and a Platinum one as Gold, with the same cards inside, so you lose nothing.',
    );
    expect(text(el)).toContain('From now on, Jade rewards come as Silver and Platinum rewards as Aeon.');
    expect(el.querySelectorAll('svg').length).toBeGreaterThanOrEqual(5);
    expect(el.querySelector('[data-testid="capsule-ladder-legacy"]')).toBeNull();
    act(() => (el.querySelector('[data-testid="capsule-ladder-notice-close"]') as FakeElement).click());
    expect(closed).toBe(1);
    el = show(<LadderNotice tiers={tiers} legacy={2} />);
    expect(text(el.querySelector('[data-testid="capsule-ladder-legacy"]')!)).toContain('2 Aeon Capsules you had already earned are on your shelf');
    el = show(<LadderNotice tiers={tiers} legacy={1} />);
    expect(text(el.querySelector('[data-testid="capsule-ladder-legacy"]')!)).toContain('An Aeon Capsule you had already earned is on your shelf');
    expect(el.querySelector('[data-testid="capsule-ladder-notice-close"]')).toBeNull();
  });
});
