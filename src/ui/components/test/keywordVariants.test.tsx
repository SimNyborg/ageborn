/**
 * Drop 3's chips (DESIGN A18.17.18, PLAN-3 6.8): the variant chips (`kw.<family>.<variant>.name`) with their own
 * glyphs, Flying's `carpet` keeping the Flying chip, the new Fuse and Dive glyphs, and the Collection's keyword filter
 * with the variants. Live, drop-1 and drop-2 content carry no variant, so nothing they show changes.
 */
import { content } from '@/content';
import { contentFor } from '@/content/drops';
import type { SignatureFamily } from '@/contracts';
import { KEYWORD_GLYPHS, KEYWORD_VARIANT_GLYPHS, keywordGlyph } from '@/core/keywordGlyphs';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { filterByKeyword, keywordChips } from '../../screens/collection/keywordFilter';
import { installDom, type FakeElement } from '../../screens/test/dom';
import { signatureLabel } from '../../screens/cardDetail/CardShowcase';
import { cardKeywords, chipVariant, familiesIn, keywordKey, keywordsIn, kwName, kwRule, parseKeywordKey, signatureParts, unitKeywords } from '../keyword';
import { KeywordChip, KeywordInline } from '../KeywordChip';
import { defaultKit, UiKitContext } from '../kit';
import { DROP3_UI_SIGNATURES, drop3UiContent } from './drop3Fixture';

const d3 = drop3UiContent();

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

/** Every element under `el` (depth first). */
function all(el: FakeElement): FakeElement[] {
  const out: FakeElement[] = [];
  const walk = (e: FakeElement): void => {
    out.push(e);
    for (const c of e.childNodes) if ((c as FakeElement).tagName) walk(c as FakeElement);
  };
  walk(el);
  return out;
}

describe('variant chips (A18.17.18)', () => {
  it('read kw.<family>.<variant> keys, and the plain family keys without a variant', () => {
    expect(kwName('heal', 'repair')).toBe('kw.heal.repair.name');
    expect(kwRule('heal', 'repair')).toBe('kw.heal.repair.rule');
    expect(kwName('summon', 'brood')).toBe('kw.summon.brood.name');
    expect(kwName('heal')).toBe('kw.heal.name');
    expect(kwName('heal', null)).toBe('kw.heal.name');
    expect(kwRule('fuse')).toBe('kw.fuse.rule');
  });

  it("keep Flying's chip for the carpet bomber (the variant only feeds the count)", () => {
    expect(chipVariant({ family: 'flying', variant: 'carpet' })).toBeNull();
    expect(chipVariant({ family: 'heal', variant: 'mend' })).toBe('mend');
    expect(chipVariant({ family: 'heal' })).toBeNull();
    expect(chipVariant(undefined)).toBeNull();
    expect(cardKeywords(d3, 'sky_fortress')).toEqual({ family: 'flying', formations: [] });
    expect(keywordKey(d3.units.sky_fortress!.signature)).toBe('flying');
  });

  it('give each variant card its variant, and plain cards no variant field', () => {
    expect(cardKeywords(d3, 'repair_drone')).toEqual({ family: 'heal', variant: 'repair', formations: [] });
    expect(cardKeywords(d3, 'bio_weaver')?.variant).toBe('mend');
    expect(cardKeywords(d3, 'holo_projector')?.variant).toBe('decoys');
    expect(cardKeywords(d3, 'swarm_matron')?.variant).toBe('brood');
    expect(cardKeywords(d3, 'combat_medic')).toEqual({ family: 'heal', formations: [] });
    expect(cardKeywords(d3, 'sticky_bomber')).toEqual({ family: 'fuse', formations: [] });
    expect('variant' in (unitKeywords(d3, d3.units.dive_bomber) ?? {})).toBe(false);
  });

  it('match the table the UI was built on, on the real drop-3 cards (CONTENT-3, C3b)', () => {
    for (const [id, s] of Object.entries(DROP3_UI_SIGNATURES)) {
      const sig = d3.units[id]?.signature;
      expect([sig?.family, sig?.variant, sig?.primed], id).toEqual([s.family, s.variant, s.primed]);
    }
    // every variant or primed card on drop 3 is in the table
    for (const [id, u] of Object.entries(d3.units)) if (u.signature?.variant || u.signature?.primed) expect(DROP3_UI_SIGNATURES[id], id).toBeDefined();
  });

  it('round-trip the filter key', () => {
    expect(parseKeywordKey('heal.repair')).toEqual({ family: 'heal', variant: 'repair' });
    expect(parseKeywordKey('fuse')).toEqual({ family: 'fuse', variant: null });
    for (const [id, s] of Object.entries(DROP3_UI_SIGNATURES)) {
      const k = keywordKey(d3.units[id]!.signature)!;
      expect(parseKeywordKey(k).family, id).toBe(s.family);
    }
  });

  it('leave live, drop-1 and drop-2 content without a variant', () => {
    for (const c of [content, contentFor({ signatures: 1 }), contentFor({ signatures: 2 })])
      for (const [id, u] of Object.entries(c.units)) {
        expect(u.signature?.variant, id).toBeUndefined();
        const k = cardKeywords(c, id);
        if (k) expect('variant' in k, id).toBe(false);
      }
  });
});

describe('drop-3 glyphs', () => {
  const variants = ['heal.repair', 'heal.mend', 'summon.decoys', 'summon.brood'];

  it('draw one glyph per variant chip of A18.17.18, and none for Flying (it keeps its chip)', () => {
    expect(Object.keys(KEYWORD_VARIANT_GLYPHS).sort()).toEqual([...variants].sort());
    for (const k of variants) {
      const { family, variant } = parseKeywordKey(k);
      expect(keywordGlyph(family, variant), k).toBe(KEYWORD_VARIANT_GLYPHS[k]);
      expect(keywordGlyph(family, variant), k).not.toBe(KEYWORD_GLYPHS[family]);
    }
    expect(keywordGlyph('flying', 'carpet')).toBe(KEYWORD_GLYPHS.flying);
    expect(keywordGlyph('heal', 'unknown')).toBe(KEYWORD_GLYPHS.heal);
    expect(keywordGlyph('heal')).toBe(KEYWORD_GLYPHS.heal);
  });

  it('keep every path to the view box and two decimals, with known colours', () => {
    const parts = [...Object.values(KEYWORD_VARIANT_GLYPHS).flat(), ...KEYWORD_GLYPHS.fuse, ...KEYWORD_GLYPHS.dive];
    for (const p of parts) {
      for (const n of p.d.match(/-?\d*\.?\d+/g) ?? []) {
        expect(Math.abs(Number(n)), p.d).toBeLessThanOrEqual(24);
        expect(n.split('.')[1]?.length ?? 0, p.d).toBeLessThanOrEqual(2);
      }
      expect([undefined, 'glyph', 'accent', 'ink', 'none']).toContain(p.fill);
    }
  });

  it('give every variant glyph and the new families a shape distinct from every other glyph', () => {
    const sig = (parts: readonly { d: string }[]): string => parts.map((p) => p.d).join('|');
    const seen = new Map<string, string>();
    for (const [f, parts] of Object.entries(KEYWORD_GLYPHS)) seen.set(sig(parts), f);
    for (const [k, parts] of Object.entries(KEYWORD_VARIANT_GLYPHS)) {
      expect(seen.get(sig(parts)), k).toBeUndefined();
      seen.set(sig(parts), k);
    }
    expect(seen.size).toBe(Object.keys(KEYWORD_GLYPHS).length + variants.length);
  });
});

describe('the variant chip on screen', () => {
  it("names the variant, keys its rule and tags it with its filter key; Flying's carpet shows the Flying chip", () => {
    const root = show(
      <>
        <KeywordChip family="heal" variant="repair" testid="v" />
        <KeywordInline keywords={cardKeywords(d3, 'bio_weaver')} testid="i" />
        <KeywordInline keywords={cardKeywords(d3, 'sky_fortress')} testid="f" />
      </>,
    );
    const els = all(root);
    const chip = els.find((e) => e.getAttribute?.('data-testid') === 'v')!;
    expect(chip.getAttribute('data-kw')).toBe('heal.repair');
    const inline = els.filter((e) => e.getAttribute?.('data-kw')).map((e) => e.getAttribute('data-kw'));
    expect(inline).toContain('heal.mend');
    expect(inline).toContain('flying');
  });
});

describe("the Collection's keyword filter with the variants", () => {
  const t = (k: string): string => k;

  it('lists Repair, Mend, Decoys and Brood apart from Heal and Summon, and Fuse and Dive', () => {
    const keys = keywordsIn(d3);
    for (const k of ['heal', 'heal.repair', 'heal.mend', 'summon.decoys', 'summon.brood', 'fuse', 'dive', 'flying']) expect(keys, k).toContain(k);
    expect(keys).not.toContain('flying.carpet');
    const chips = keywordChips(d3, [], t, 'en');
    expect(new Set(chips).size).toBe(chips.length);
    expect(chips).toContain('heal.mend');
  });

  it('narrows the album to one variant, and the plain chip to the plain cards', () => {
    const dex = {
      shown: 4,
      ages: [{ entries: ['repair_drone', 'bio_weaver', 'combat_medic', 'sticky_bomber'].map((id) => ({ id })) }],
    } as unknown as Parameters<typeof filterByKeyword>[0];
    const ids = (pick: string): string[] => filterByKeyword(dex, d3, pick).ages.flatMap((a) => a.entries.map((e) => e.id));
    expect(ids('heal.repair')).toEqual(['repair_drone']);
    expect(ids('heal.mend')).toEqual(['bio_weaver']);
    expect(ids('heal')).toEqual(['combat_medic']);
    expect(ids('fuse')).toEqual(['sticky_bomber']);
    expect(ids('all')).toHaveLength(4);
  });

  it('keeps drop 2 unchanged: its keys are its families', () => {
    const sig2 = contentFor({ signatures: 2 });
    const fams: SignatureFamily[] = familiesIn(sig2);
    expect(keywordsIn(sig2)).toEqual(fams);
  });

  it("names the Info preview's variant part in the showcase caption (drop 3), and no part before it", () => {
    // the fixture carries only the signatures: a Heal variant and a primed card get their parts from the signature
    expect(signatureParts(d3, 'repair_drone')).toEqual([{ family: 'heal', variant: 'repair' }]);
    expect(signatureParts(d3, 'bio_weaver')).toEqual([{ family: 'heal', variant: 'mend' }]);
    expect(signatureParts(d3, 'combat_medic')).toEqual([]);
    expect(signatureParts(d3, 'sky_fortress')).toEqual([]);
    expect(signatureParts(d3, 'emp_saboteur')).toEqual([{ family: 'emp' }]);
    const keys: string[] = [];
    const t = ((k: string) => (keys.push(k), k)) as unknown as Parameters<typeof signatureLabel>[0];
    signatureLabel(t, { family: 'heal', variant: 'repair' });
    signatureLabel(t, { family: 'cover' });
    expect(keys).toEqual(['kw.heal.repair.name', 'kw.cover.name']);
    for (const c of [content, contentFor({ signatures: 1 }), contentFor({ signatures: 2 })])
      for (const u of Object.values(c.units)) for (const part of signatureParts(c, u.id)) expect('variant' in part, u.id).toBe(false);
  });
});
