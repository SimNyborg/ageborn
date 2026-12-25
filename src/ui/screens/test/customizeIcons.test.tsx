/**
 * Customize › General's slot glyphs (`customize/icons.tsx`, MEM follow-up): every icon gets glyph vnodes of its own.
 * Preact writes the DOM it renders into the vnode itself, so a glyph vnode kept at module level held the first
 * Customize panel that showed it, with that panel's whole tree, for the rest of the session. A second render of the
 * same slot draws the same SVG.
 */
import { h, render, type VNode } from 'preact';
import { describe, expect, it } from 'vitest';
import { SlotIcon } from '../customize/icons';
import { FakeElement, installDom, type FakeNode } from './dom';

const SLOTS = ['face', 'hair', 'eyes', 'brows', 'nose', 'mouth', 'facialHair', 'headwear', 'top', 'accessory', 'background', 'frame', 'banner', 'title', 'portrait'];

/** The rendered markup of a node: tag, attributes in order, children. */
function markup(n: FakeNode): string {
  if (!(n instanceof FakeElement)) return '';
  const attrs = n.attributes.map((a) => ` ${a.name}="${a.value}"`).join('');
  return `<${n.localName}${attrs}>${n.childNodes.map(markup).join('')}</${n.localName}>`;
}

function draw(slot: string): string {
  const { container } = installDom();
  render(h(SlotIcon, { slot, size: 22 }), container as unknown as HTMLElement);
  const out = container.childNodes.map(markup).join('');
  render(null, container as unknown as HTMLElement);
  return out;
}

describe('SlotIcon', () => {
  it('gives every icon glyph vnodes of its own', () => {
    for (const slot of SLOTS) {
      const a = SlotIcon({ slot }) as VNode<{ children?: unknown }>;
      const b = SlotIcon({ slot }) as VNode<{ children?: unknown }>;
      expect(a.props.children, slot).toBeTruthy();
      expect(a.props.children, slot).not.toBe(b.props.children);
    }
  });

  it('draws the same SVG every time, and nothing for a slot it has no glyph for', () => {
    for (const slot of SLOTS) {
      const first = draw(slot);
      expect(first, slot).toMatch(/^<svg [^>]*viewBox="0 0 24 24"[^>]*><(path|ellipse|circle|rect)/);
      expect(draw(slot), slot).toBe(first);
    }
    expect(draw('nothing')).toMatch(/^<svg [^>]*><\/svg>$/);
    expect(draw('constructor')).toMatch(/^<svg [^>]*><\/svg>$/);
  });
});
