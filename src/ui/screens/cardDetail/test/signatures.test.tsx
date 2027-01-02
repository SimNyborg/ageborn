/**
 * Signatures on the card detail and in the Card Album (DESIGN A18.17.9, queue items 51 and 52): on drop-1 content a
 * troop shows its keyword chips, its one-line card text and its "Strong:" and "Weak:" lines above the class rows, and
 * the album shows each troop's keyword and a keyword filter. On live content nothing of it shows (A18.17.13).
 */
import { contentFor } from '@/content/drops';
import { UNIT_CLASSES, unitClass } from '@/core/cardClass';
import { i18n } from '@/i18n';
import { afterEach, describe, expect, it } from 'vitest';
import type { SignatureFamily } from '@/contracts';
import { kwName } from '../../../components/keyword';
import { keywordChips } from '../../collection/keywordFilter';
import { cardTile, counterClasses, detailCounterClasses, namedTroops } from '../../model/cards';
import { fixtureSave } from '../../fixtures/saves';
import { CLASS_NAME_KEY } from '../../../components/ClassIcon';
import { text } from '../../test/dom';
import { mount, rawKeyIn, type Mounted } from '../../test/harness';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const sig1 = contentFor({ signatures: 1 });

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
});

const detail = (card: string, live = false): Mounted => mount({ routes: [{ id: 'home' }, { id: 'cardDetail', card }], content: live ? content : sig1 });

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

describe('card detail: the class rows beside the named lines (F1)', () => {
  const t = (k: string): string => i18n.t(k);

  it('drops a strength the Weak line names a card of, and a weakness the Strong line names one of', () => {
    let changed = 0;
    for (const id of sig1.order.units) {
      const def = sig1.units[id]!;
      if (!def.signature) continue;
      const base = counterClasses(sig1, def);
      const rows = detailCounterClasses(sig1, def, t);
      const weakNamed = def.signature.counters.map((c) => unitClass(sig1.units[c]!));
      const strongNamed = namedTroops(sig1, def, t(def.signature.strongKey), t).map((u) => unitClass(u));
      for (const c of rows.strong) expect(weakNamed, `${id} strong ${c}`).not.toContain(c);
      for (const c of rows.weak) expect(strongNamed, `${id} weak ${c}`).not.toContain(c);
      // only those go from the Strong row; the Weak row is the named counters' classes (DROP2-FIX, UI review S2-1),
      // in the class order, so it never names a class the Weak line does not back, nor one the measured table calls a
      // strength (review round 1, F3)
      expect(rows.strong, id).toEqual(base.strong.filter((c) => !weakNamed.includes(c)));
      expect(rows.weak, id).toEqual(UNIT_CLASSES.filter((c) => weakNamed.includes(c) && !strongNamed.includes(c) && !base.strong.includes(c)));
      if (rows.strong.length !== base.strong.length || rows.weak.join() !== base.weak.join()) changed += 1;
    }
    expect(changed).toBeGreaterThan(10);
  });

  it('never shows a Weak class the measured counter table calls a strength, on any signature card of drops 1 and 2', () => {
    // review round 1, F3: one named troop (the Cuirassier's Hussar is Infantry) must not turn a class the card beats
    // into "Weak vs"; the cards that end with no Weak row at all are pinned, so a content change shows up here
    const sig2 = contentFor({ signatures: 2 });
    const noWeak: string[] = [];
    for (const id of sig2.order.units) {
      const def = sig2.units[id]!;
      if (!def.signature) continue;
      const strong = counterClasses(sig2, def).strong;
      const rows = detailCounterClasses(sig2, def, t);
      for (const c of rows.weak) expect(strong, `${id} weak ${c}`).not.toContain(c);
      if (rows.weak.length === 0) noWeak.push(id);
    }
    expect(detailCounterClasses(sig2, sig2.units['cuirassier']!, t).weak).not.toContain('infantry');
    expect(detailCounterClasses(sig2, sig2.units['sapper']!, t).weak).toEqual(['infantry']);
    expect(noWeak.sort()).toMatchInlineSnapshot(`
      [
        "boulder_hurler",
        "siege_belfry",
      ]
    `);
  });

  it('reads the Strong line by its names, plurals too, and never part of a word', () => {
    const bolas = sig1.units['bolas_thrower']!;
    // a line of its own (the content's lines change with the drops' copy passes)
    expect(namedTroops(sig1, bolas, 'The Tuskback (no charge while slowed), and raiders it slows for a blocker.', t).map((u) => u.id)).toEqual(['tuskback']);
    const pike = sig1.units['warhammer_sergeant']!;
    expect(namedTroops(sig1, pike, 'Footmen and Pikemen hold; Squires run.', t).map((u) => u.id).sort()).toEqual(['footman', 'pikeman', 'squire_pair']);
    expect(namedTroops(sig1, pike, 'Footmanship and Pikemanlike.', t)).toEqual([]);
    // the player's own troops ("for your Footmen") are partners, not troops the line is about
    expect(namedTroops(sig1, pike, 'Slowing Squires for your Footmen.', t).map((u) => u.id)).toEqual(['squire_pair']);
  });

  it('Hide Shield no longer reads strong against the classes its Weak line names', () => {
    m = detail('hide_shield');
    const def = sig1.units['hide_shield']!;
    const named = new Set(def.signature!.counters.map((c) => unitClass(sig1.units[c]!)));
    const base = counterClasses(sig1, def).strong;
    expect(base.some((c) => named.has(c))).toBe(true);
    const strongRow = m.q('[data-testid="class-strong"]');
    const shown = strongRow ? text(strongRow) : '';
    for (const c of base.filter((x) => named.has(x))) expect(shown, c).not.toContain(i18n.t(CLASS_NAME_KEY[c]));
    expect(rawKeyIn(m.container)).toBeNull();
  });

  it('gives every card tile (the Album tip, the War Plan tile) the same rows as the card detail (R2F UI S2-4)', () => {
    const save = fixtureSave(sig1, 'mid');
    for (const id of sig1.order.units) {
      const def = sig1.units[id]!;
      const tile = cardTile(save, sig1, id, t)!;
      expect({ strong: tile.strong, weak: tile.weak }, id).toEqual(detailCounterClasses(sig1, def, t));
    }
    // the review's case: the Album tip no longer says Strong vs Infantry for the Tuskback
    expect(cardTile(save, sig1, 'tuskback', t)!.strong).not.toContain('infantry');
    expect(counterClasses(sig1, sig1.units['tuskback']!).strong).toContain('infantry');
    // live tiles keep their measured rows
    const live = fixtureSave(content, 'mid');
    for (const id of content.order.units) {
      const tile = cardTile(live, content, id, t)!;
      expect({ strong: tile.strong, weak: tile.weak }, id).toEqual(counterClasses(content, content.units[id]!));
    }
  });

  it("shows the Discus Thrower's Weak row from its named counters: Strong vs Support, Weak vs Infantry (DROP2-FIX)", () => {
    // its Weak line names the Shield Bearer, the Cretan Archer and the Amazon Rider; the Strong line names a Ranged troop
    // (so Ranged stays out of the Weak row) and the class table's measured Weak vs cards gave no row at all before
    const def = sig1.units['discus_thrower']!;
    expect(def.signature?.counters).toEqual(['shield_bearer', 'cretan_archer', 'amazon_rider']);
    expect(detailCounterClasses(sig1, def, t)).toEqual({ strong: ['support'], weak: ['infantry'] });
    m = detail('discus_thrower');
    expect(text(m.q('[data-testid="class-strong"]')!)).toContain(i18n.t(CLASS_NAME_KEY.support));
    expect(text(m.q('[data-testid="class-weak"]')!)).toContain(i18n.t(CLASS_NAME_KEY.infantry));
    expect(text(m.q('[data-testid="card-sig-weak"]')!)).toBe(`${i18n.t('ui.card.sig.weak')} ${i18n.t('card.discus_thrower.weak')}`);
  });

  it('shows the Sapper Weak vs Infantry, the class of the melee troops its Weak line names, never Ranged (UI review S2-1)', () => {
    const sig2 = contentFor({ signatures: 2 });
    const def = sig2.units['sapper']!;
    expect(counterClasses(sig2, def).weak).toContain('ranged');
    expect(detailCounterClasses(sig2, def, t).weak).toEqual(['infantry']);
    m = mount({ routes: [{ id: 'home' }, { id: 'cardDetail', card: 'sapper' }], content: sig2 });
    const weak = text(m.q('[data-testid="class-weak"]')!);
    expect(weak).toContain(i18n.t(CLASS_NAME_KEY.infantry));
    expect(weak).not.toContain(i18n.t(CLASS_NAME_KEY.ranged));
  });

  it('leaves every live card and every card without a signature as it was', () => {
    for (const id of content.order.units) {
      const def = content.units[id]!;
      expect(detailCounterClasses(content, def, t), id).toEqual(counterClasses(content, def));
    }
  });
});

describe('Card Album: keywords', () => {
  const album = (live = false): Mounted => mount({ routes: [{ id: 'home' }, { id: 'collection' }], content: live ? content : sig1 });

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

  it('lists the keyword chips by name and says Siege once (the class chip finds the same cards)', () => {
    m = album();
    m.click('[data-testid="dex-filters"]');
    const chips = m
      .qa('[data-testid^="dex-kw-"]')
      .map((e) => e.getAttribute('data-testid')!.slice('dex-kw-'.length))
      .filter((k) => k !== 'all');
    const names = chips.map((k) => i18n.t(kwName(k as SignatureFamily)));
    expect(chips.length).toBeGreaterThan(20);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
    expect(chips).not.toContain('siege');
    expect(chips).toContain('siegeRange');
    expect(m.q('[data-testid="dex-class-siege"]')).not.toBeNull();
    // the siege keyword's cards are all siege-class cards, so nothing becomes unreachable
    for (const id of sig1.order.units.filter((u) => sig1.units[u]?.signature?.family === 'siege')) expect(unitClass(sig1.units[id]!), id).toBe('siege');
  });

  it('keeps a keyword named like a class when its cards are not all of that class', () => {
    const classes = [{ cls: 'siege' as const, name: i18n.t('ui.class.siege') }];
    const t = (k: string): string => (k === kwName('raider') ? i18n.t('ui.class.siege') : i18n.t(k));
    expect(keywordChips(sig1, classes, t, 'en')).toContain('raider');
    expect(keywordChips(sig1, classes, (k) => i18n.t(k), 'en')).not.toContain('siege');
  });

  it('shows no keyword and no keyword filter on live content', () => {
    m = album(true);
    expect(m.qa('[data-testid^="dex-tilekw-"]').length).toBe(0);
    m.click('[data-testid="dex-filters"]');
    expect(m.q('[data-testid="dex-kw-all"]')).toBeNull();
  });
});
