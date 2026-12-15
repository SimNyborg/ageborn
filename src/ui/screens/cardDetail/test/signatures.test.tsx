/**
 * Signatures on the card detail and in the Card Album (DESIGN A18.17.9, queue items 51 and 52): on drop-1 content a
 * troop shows its keyword chips, its one-line card text and its "Strong:" and "Weak:" lines above the class rows, and
 * the album shows each troop's keyword and a keyword filter. On live content nothing of it shows (A18.17.13).
 */
import { contentFor } from '@/content/drops';
import { i18n } from '@/i18n';
import { afterEach, describe, expect, it } from 'vitest';
import { text } from '../../test/dom';
import { mount, rawKeyIn, type Mounted } from '../../test/harness';

const sig1 = contentFor({ signatures: 1 });

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const detail = (card: string, live = false): Mounted => mount({ routes: [{ id: 'home' }, { id: 'cardDetail', card }], ...(live ? {} : { content: sig1 }) });

describe('card detail: the signature block', () => {
  it('leads with the chips, the card text and the Strong: and Weak: lines above the class rows', () => {
    m = detail('tuskback');
    const block = m.q('[data-testid="card-sig"]');
    expect(block).not.toBeNull();
    expect(text(m.q('[data-testid="card-kw"]')!)).toBe(i18n.t('kw.momentum.name'));
    expect(text(m.q('[data-testid="card-forms"]')!)).toContain(i18n.t('formation.wedge.name'));
    expect(text(m.q('[data-testid="card-sig-desc"]')!)).toBe(i18n.t('card.tuskback.sig.desc'));
    expect(text(m.q('[data-testid="card-sig-strong"]')!)).toBe(`${i18n.t('ui.card.sig.strong')} ${i18n.t('card.tuskback.strong')}`);
    expect(text(m.q('[data-testid="card-sig-weak"]')!)).toBe(`${i18n.t('ui.card.sig.weak')} ${i18n.t('card.tuskback.weak')}`);
    // above the matrix's Strong vs / Weak vs rows, and the card text shows once
    const right = m.q('.cd-right')!;
    const kids = right.childNodes.filter((n) => n.nodeType === 1) as unknown as { getAttribute(k: string): string | null }[];
    const order = kids.map((k) => k.getAttribute('data-testid'));
    expect(order.indexOf('card-sig')).toBeLessThan(order.indexOf('counter-classes'));
    expect(m.qa('.cd-desc').length).toBe(0);
    expect(rawKeyIn(m.container)).toBeNull();
  });

  it('opens the family rule from the chip', () => {
    m = detail('belly_bowman');
    m.click('[data-testid="card-kw"]');
    expect(text(m.document.body as never)).toContain(i18n.t('kw.aimedShot.rule'));
  });

  it('shows the chips of every drop-1 troop without a raw key', () => {
    for (const id of ['hide_shield', 'torch_runner', 'woolly_rhino', 'boulder_hurler', 'bonker', 'elk_chieftain', 'scorpion', 'pebbler']) {
      m = detail(id);
      expect(m.q('[data-testid="card-sig"]'), id).not.toBeNull();
      expect(rawKeyIn(m.container), id).toBeNull();
      m.unmount();
      m = null;
    }
  });

  it('is unchanged on live content', () => {
    m = detail('tuskback', true);
    expect(m.q('[data-testid="card-sig"]')).toBeNull();
    expect(m.q('[data-testid="card-kw"]')).toBeNull();
    expect(m.qa('.cd-desc').length).toBe(1);
    expect(text(m.q('.cd-desc')!)).toBe(i18n.t('card.tuskback.desc'));
  });

  it('shows no block on a turret, a power or a fort', () => {
    for (const id of ['gravity_well', 'meteor_shower']) {
      m = detail(id);
      expect(m.q('[data-testid="card-sig"]'), id).toBeNull();
      m.unmount();
      m = null;
    }
  });
});

describe('Card Album: keywords', () => {
  const album = (live = false): Mounted => mount({ routes: [{ id: 'home' }, { id: 'collection' }], ...(live ? {} : { content: sig1 }) });

  it('shows each troop keyword under its tile and filters by keyword (drop 1)', () => {
    m = album();
    const line = m.q('[data-testid="dex-tilekw-tuskback"]');
    expect(line).not.toBeNull();
    expect(text(line!)).toBe(i18n.t('kw.momentum.name'));
    // the filter sheet lists the families; picking one narrows the album to its cards
    m.click('[data-testid="dex-filters"]');
    m.click('[data-testid="dex-kw-raider"]');
    const shown = m.qa('[data-testid^="dex-tilekw-"]').map((e) => e.getAttribute('data-testid'));
    expect(shown.sort()).toEqual(['dex-tilekw-brigand', 'dex-tilekw-thracian_raider', 'dex-tilekw-torch_runner']);
    expect(text(m.q('[data-testid="dex-filters"]')!)).toContain('1');
    m.click('[data-testid="dex-kw-all"]');
    expect(m.qa('[data-testid^="dex-tilekw-"]').length).toBeGreaterThan(50);
    expect(rawKeyIn(m.container)).toBeNull();
  });

  it('shows no keyword and no keyword filter on live content', () => {
    m = album(true);
    expect(m.qa('[data-testid^="dex-tilekw-"]').length).toBe(0);
    m.click('[data-testid="dex-filters"]');
    expect(m.q('[data-testid="dex-kw-all"]')).toBeNull();
  });
});
