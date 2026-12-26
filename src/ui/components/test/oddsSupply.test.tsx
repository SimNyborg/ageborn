/**
 * Item 55, design-7: the Odds sheet names the retired Supply Capsule (A15.4) only while it still matters to the save
 * (allowance left, or an unopened Supply Capsule in the tray). The scripted capsule's own kind is tested in
 * `src/meta/test/scriptKind.test.ts`.
 */
import { content } from '@/content';
import type { SaveDoc } from '@/contracts';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { midGameSave } from '../../screens/fixtures/saves';
import { installDom, text, type FakeElement } from '../../screens/test/dom';
import { UiKitContext, defaultKit } from '../kit';
import { OddsSheet } from '../OddsSheet';
import { oddsModel } from '../oddsModel';

let container: FakeElement | null = null;
function show(s: SaveDoc) {
  const dom = installDom();
  container = dom.container;
  const m = oddsModel(content.capsules, content.rarities, s, true, content.cosmetics.collections);
  act(() => render(<UiKitContext.Provider value={defaultKit}>{<OddsSheet model={m} />}</UiKitContext.Provider>, container as unknown as HTMLElement));
  return dom.container;
}
afterEach(() => {
  if (container) act(() => render(null, container as unknown as HTMLElement));
  container = null;
});

/** A save with no allowance and no Supply Capsule waiting. */
function noSupply(s: SaveDoc): SaveDoc {
  return { ...s, capsules: { ...s.capsules, dailyBank: 0, pending: s.capsules.pending.filter((p) => p.kind !== 'daily') } };
}

describe('the Odds sheet and the retired Supply Capsule (design-7)', () => {
  it('leaves the Supply odds and the "and Supply" note out when the save has no allowance and no Supply Capsule', () => {
    const s = noSupply(midGameSave(content));
    expect(oddsModel(content.capsules, content.rarities, s, true).supplyShown).toBe(false);
    const el = show(s);
    expect(el.querySelector('[data-testid="odds-supply-title"]')).toBeNull();
    expect(el.querySelector('[data-testid="odds-supply-bronze"]')).toBeNull();
    expect(text(el.querySelector('[data-testid="odds-reveal-note"]')!)).toBe('Sundial Capsules show their tier when you open them.');
    expect(text(el)).not.toContain('Supply');
  });

  it('shows them while allowance is left, the same test as Home', () => {
    const base = noSupply(midGameSave(content));
    const s = { ...base, capsules: { ...base.capsules, dailyBank: 2 } };
    const el = show(s);
    expect(text(el.querySelector('[data-testid="odds-supply-title"]')!)).toBe('Supply Capsule');
    expect(el.querySelector('[data-testid="odds-supply-bronze"]')).not.toBeNull();
    expect(text(el.querySelector('[data-testid="odds-reveal-note"]')!)).toBe('Sundial and Supply Capsules show their tier when you open them.');
  });

  it('shows them while an unopened Supply Capsule waits in the tray, so its odds stay one tap away', () => {
    const s = midGameSave(content);
    const withDaily = { ...s, capsules: { ...s.capsules, dailyBank: 0 } };
    expect(withDaily.capsules.pending.some((p) => p.kind === 'daily')).toBe(true);
    expect(oddsModel(content.capsules, content.rarities, withDaily, true).supplyShown).toBe(true);
  });

  it('ignores a legacy daily that is really scripted capsule 3 (granted before design-7)', () => {
    const base = noSupply(midGameSave(content));
    const daily = midGameSave(content).capsules.pending.find((p) => p.kind === 'daily')!;
    const s = { ...base, capsules: { ...base.capsules, pending: [...base.capsules.pending, { ...daily, id: 'old-third', scriptIndex: 3 }] } };
    expect(oddsModel(content.capsules, content.rarities, s, true).supplyShown).toBe(false);
  });
});
