/**
 * The keyword chips (DESIGN A18.17.9, queue items 51 and 52): what a card's chips show, that live content shows none
 * (the release switch, A18.17.13), that the UI's keys and role table mirror the content's, and that a chip opens its
 * one-line rule on a tap.
 */
import { formationNameKey, formationRuleKey, FORMATIONS_OF_ROLE, formationsOfRole, kwNameKey, kwRuleKey } from '@/content';
import { contentFor } from '@/content/drops';
import type { FormationRole, SignatureFamily } from '@/contracts';
import { i18n } from '@/i18n';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { installDom, text, type FakeElement } from '../../screens/test/dom';
import { cardKeywords, familiesIn, formationName, formationRule, kwName, kwRule, ROLE_FORMATIONS, unitKeywords } from '../keyword';
import { FormationChip, KeywordChip, KeywordInline, KeywordRow } from '../KeywordChip';
import { defaultKit, PortalContext, UiKitContext } from '../kit';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const sig1 = contentFor({ signatures: 1 });
const sig2 = contentFor({ signatures: 2 });

let container: FakeElement | null = null;
function show(node: preact.ComponentChildren): FakeElement {
  const dom = installDom();
  container = dom.container;
  act(() => render(<UiKitContext.Provider value={defaultKit}>{node}</UiKitContext.Provider>, container as unknown as HTMLElement));
  return dom.container;
}
afterEach(() => {
  if (container) act(() => render(null, container as unknown as HTMLElement));
  container = null;
});

describe('keyword chips: data (A18.17.9)', () => {
  it('mirror the content keys and the role table', () => {
    const families: SignatureFamily[] = ['momentum', 'cover', 'testudo', 'aimedShot'];
    for (const f of families) {
      expect(kwName(f)).toBe(kwNameKey(f));
      expect(kwRule(f)).toBe(kwRuleKey(f));
    }
    for (const k of ['shieldWall', 'phalanx', 'wedge', 'pack', 'firingLine', 'square', 'testudo'] as const) {
      expect(formationName(k)).toBe(formationNameKey(k));
      expect(formationRule(k)).toBe(formationRuleKey(k));
    }
    expect(ROLE_FORMATIONS).toEqual(FORMATIONS_OF_ROLE);
  });

  it('show nothing on live content', () => {
    for (const id of Object.keys(content.units)) expect(cardKeywords(content, id), id).toBeNull();
    expect(familiesIn(content)).toEqual([]);
  });

  it('give every drop-1 troop with a signature its family, and each role the formations drop 1 switches on', () => {
    let n = 0;
    for (const [id, u] of Object.entries(sig1.units)) {
      if (!u.signature) continue;
      n += 1;
      expect(cardKeywords(sig1, id)?.family, id).toBe(u.signature.family);
    }
    expect(n).toBeGreaterThan(50);
    for (const role of Object.keys(ROLE_FORMATIONS) as FormationRole[]) {
      expect(unitKeywords(sig1, { formation: role })?.formations ?? [], role).toEqual(formationsOfRole(sig1, role));
    }
    // a Cover troop walls up and fronts a Phalanx; the Firing Line and the Square wait for drop 2
    expect(cardKeywords(sig1, 'hide_shield')).toEqual({ family: 'cover', formations: ['shieldWall', 'phalanx'] });
    expect(unitKeywords(sig1, { formation: 'line' })).toBeNull();
    expect(familiesIn(sig1)).toContain('momentum');
    // every chip name and rule has its string
    for (const f of familiesIn(sig1)) {
      expect(i18n.t(kwName(f)), f).not.toBe(kwName(f));
      expect(i18n.t(kwRule(f)), f).not.toBe(kwRule(f));
    }
  });
});

describe('keyword chips: drop 2 (PLAN-2 6.5)', () => {
  it('give every drop-2 troop its family, the line role both formations, and every new chip its strings', () => {
    for (const f of ['burn', 'focus', 'backstep', 'tunnel', 'overrun', 'rampage', 'spotting', 'firingLine'] as const) {
      expect(familiesIn(sig2), f).toContain(f);
      expect(familiesIn(sig1), f).not.toContain(f);
      expect(i18n.t(kwName(f)), f).not.toBe(kwName(f));
      expect(i18n.t(kwRule(f)), f).not.toBe(kwRule(f));
    }
    for (const f of familiesIn(sig2)) expect(i18n.t(kwRule(f)), f).not.toBe(kwRule(f));
    for (const k of ['firingLine', 'square'] as const) expect(i18n.t(formationName(k)), k).not.toBe(formationName(k));
    expect(unitKeywords(sig2, { formation: 'line' })).toEqual({ family: null, formations: ['firingLine', 'square'] });
    expect(cardKeywords(sig2, 'steam_driller')).toEqual({ family: 'focus', formations: ['phalanx'] });
    expect(cardKeywords(sig2, 'mammoth_matriarch')).toEqual({ family: 'overrun', formations: [] });
  });

  it('never name a formation twice: a line troop whose family is the Firing Line forms the Square', () => {
    for (const id of ['fusilier', 'carbineer']) expect(cardKeywords(sig2, id), id).toEqual({ family: 'firingLine', formations: ['square'] });
    for (const [id, u] of Object.entries(sig2.units)) {
      const k = cardKeywords(sig2, id);
      if (k?.family) expect(k.formations as string[], id).not.toContain(u.signature?.family);
    }
  });
});

describe('keyword chips: render', () => {
  it('draws the glyph and the name, and opens the rule on a tap', () => {
    const root = show(<KeywordChip family="momentum" />);
    const chip = root.querySelector('[data-testid="kw-chip"]')!;
    expect(chip.tagName.toLowerCase()).toBe('button');
    expect(text(chip)).toBe(i18n.t('kw.momentum.name'));
    expect(chip.querySelectorAll('svg path').length).toBeGreaterThan(1);
    expect(chip.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('[data-testid="kw-chip-rule"]')).toBeNull();
    act(() => chip.click());
    const pop = root.querySelector('[data-testid="kw-chip-rule"]');
    expect(pop).not.toBeNull();
    expect(text(pop!)).toContain(i18n.t('kw.momentum.rule'));
    expect(chip.getAttribute('aria-expanded')).toBe('true');
    // a second tap closes it
    act(() => chip.click());
    expect(root.querySelector('[data-testid="kw-chip-rule"]')).toBeNull();
  });

  it('shows "Forms: ..." with every formation, and its rules', () => {
    const root = show(<FormationChip kinds={['shieldWall', 'phalanx']} />);
    const chip = root.querySelector('[data-testid="kw-forms"]')!;
    expect(text(chip)).toBe(i18n.t('ui.kw.forms', { names: `${i18n.t('formation.shieldWall.name')}${i18n.t('ui.kw.formsJoin')}${i18n.t('formation.phalanx.name')}` }));
    act(() => chip.click());
    const rule = text(root.querySelector('[data-testid="kw-forms-rule"]')!);
    expect(rule).toContain(i18n.t('formation.shieldWall.rule'));
    expect(rule).toContain(i18n.t('formation.phalanx.rule'));
  });

  it('draws still labels in a tip, and nothing for a card without keywords', () => {
    const root = show(
      <PortalContext.Provider value={{ current: null }}>
        <KeywordRow keywords={{ family: 'cover', formations: ['shieldWall'] }} size="sm" still />
        <KeywordRow keywords={null} />
        <FormationChip kinds={[]} />
      </PortalContext.Provider>,
    );
    expect(root.querySelectorAll('button').length).toBe(0);
    expect(root.querySelectorAll('.ui-kw-chip').length).toBe(2);
    expect(root.querySelectorAll('[data-testid="kw-row"]').length).toBe(1);
  });

  it('draws inline labels for a line of text: a badge and the name each, no pills, no buttons', () => {
    const root = show(
      <>
        <KeywordInline keywords={{ family: 'cover', formations: ['shieldWall', 'phalanx'] }} />
        <KeywordInline keywords={{ family: 'raider', formations: [] }} testid="raider" />
        <KeywordInline keywords={null} testid="none" />
      </>,
    );
    const cover = root.querySelector('[data-testid="kw-inline"]')!;
    expect(cover.querySelectorAll('.ui-kw-inline__item').length).toBe(2);
    expect(cover.querySelectorAll('.ui-kw-badge').length).toBe(2);
    expect(text(cover)).toContain(i18n.t('kw.cover.name'));
    expect(text(cover)).toContain(i18n.t('formation.phalanx.name'));
    expect(text(root.querySelector('[data-testid="raider"]')!)).toBe(i18n.t('kw.raider.name'));
    expect(root.querySelector('[data-testid="none"]')).toBeNull();
    expect(root.querySelectorAll('button').length).toBe(0);
    expect(root.querySelectorAll('.ui-kw-chip').length).toBe(0);
  });
});
