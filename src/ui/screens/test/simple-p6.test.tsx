/**
 * Item 61 P6 (simplicity plan, finding 10): Customize in four groups. General, Troops, Battlefield
 * (Bases, Backdrops, Flags, Decorations) and Emotes (Emotes, Quotes); NEW dots on the group and the
 * segment; a group reopens the segment it showed last this session; the segment row is one node that
 * survives a change of segment (keyboard focus stays on it); the age of Bases and Backdrops is a chip
 * that opens a sheet.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { content as realContent } from '@/content';
import { GROUP_SEGMENTS, lastSegment } from '@/ui/screens/customize/groups';
import { fixtureSave } from '../fixtures/saves';
import { text } from './dom';
import { flush, mount, type Mounted } from './harness';

let m: Mounted | null = null;
afterEach(() => {
  m?.unmount();
  m = null;
  // the session memory is module state; every test starts a fresh session
  for (const k of Object.keys(lastSegment)) delete lastSegment[k as keyof typeof lastSegment];
});

const calls = (name: string) => m!.log.calls.filter((c) => c.name === name).map((c) => c.args[0]);
const cust = (tab: string) => mount({ state: 'mid', routes: [{ id: 'home' }, { id: 'customize', tab: tab as 'flags' }] });
const selected = (testid: string) => m!.q(`[data-testid="${testid}"]`)!.getAttribute('aria-selected');

describe('Customize in four groups (item 61 P6)', () => {
  const withFresh = (...keys: string[]) => {
    const s = fixtureSave(realContent, 'mid');
    return { ...s, cosmetics: { ...s.cosmetics, fresh: keys } };
  };
  const open = (tab: string, ...keys: string[]) => mount({ save: withFresh(...keys), routes: [{ id: 'home' }, { id: 'customize', tab: tab as 'flags' }] });

  it('a group and the segment holding NEW items wear a dot; opening the segment marks them seen, and the cards keep their pip for this visit', () => {
    m = open('troops', 'emote.clap', 'baseSkin.rose_keep');
    expect(m.q('[data-testid="group-new-emotes"]')).not.toBeNull();
    expect(m.q('[data-testid="group-new-battlefield"]')).not.toBeNull();
    expect(m.q('[data-testid="group-new-general"]')).toBeNull();
    expect(calls('markCosmeticsSeen')).toEqual([]);
    // the Emotes group opens on its segment with NEW items, which marks them seen
    m.click('[data-testid="group-emotes"]');
    expect(m.q('[data-testid="tab-emotes"]')!.getAttribute('aria-selected')).toBe('true');
    expect(calls('markCosmeticsSeen')).toEqual([['emote.clap']]);
    expect(m.save.value.cosmetics.fresh).toEqual(['baseSkin.rose_keep']);
    expect(m.q('[data-testid="group-new-emotes"]')).toBeNull();
    expect(m.q('[data-testid="tab-new-emotes"]')).toBeNull();
    expect(m.q('[data-testid="new-emote.clap"]')).not.toBeNull();
    expect(m.q('[data-testid="new-emote.heart"]')).toBeNull();
    // away and back: still NEW for this visit, and nothing more to mark
    m.click('[data-testid="tab-quotes"]');
    m.click('[data-testid="tab-emotes"]');
    expect(m.q('[data-testid="new-emote.clap"]')).not.toBeNull();
    expect(calls('markCosmeticsSeen')).toHaveLength(1);
    // Battlefield still holds the NEW base: its group dot, and in the group the Bases segment's dot
    expect(m.q('[data-testid="group-new-battlefield"]')).not.toBeNull();
    m.click('[data-testid="group-battlefield"]');
    expect(m.q('[data-testid="tab-bases"]')!.getAttribute('aria-selected')).toBe('true');
    expect(m.q('[data-testid="tab-new-flags"]')).toBeNull();
  });

  it('a group opens on the segment it showed last on this visit; a deep link opens its segment inside its group', () => {
    m = cust('flags');
    expect(m.q('[data-testid="group-battlefield"]')!.getAttribute('aria-selected')).toBe('true');
    expect(m.q('[data-testid="tab-flags"]')!.getAttribute('aria-selected')).toBe('true');
    expect(m.q('[data-testid="cust-flags"]')).not.toBeNull();
    m.click('[data-testid="tab-decorations"]');
    m.click('[data-testid="group-troops"]');
    expect(m.q('[data-testid="cust-troops"]')).not.toBeNull();
    m.click('[data-testid="group-battlefield"]');
    expect(m.q('[data-testid="tab-decorations"]')!.getAttribute('aria-selected')).toBe('true');
    expect(m.q('[data-testid="cust-decorations"]')).not.toBeNull();
    // a group never opened on this visit starts on its first segment
    m.click('[data-testid="group-emotes"]');
    expect(m.q('[data-testid="tab-emotes"]')!.getAttribute('aria-selected')).toBe('true');
    m.unmount();
    m = cust('quotes');
    expect(m.q('[data-testid="group-emotes"]')!.getAttribute('aria-selected')).toBe('true');
    expect(m.q('[data-testid="tab-quotes"]')!.getAttribute('aria-selected')).toBe('true');
    m.unmount();
    // the old "Banner & title" id opens General on the Banner slot
    m = cust('look');
    expect(m.q('[data-testid="group-general"]')!.getAttribute('aria-selected')).toBe('true');
    expect(m.q('[data-testid="gen-tab-banner"]')!.getAttribute('aria-selected')).toBe('true');
  });

  it('remembers the last segment of a group for the session, across a fresh visit to Customize', () => {
    m = cust('flags');
    m.click('[data-testid="tab-decorations"]');
    m.unmount();
    m = cust('troops');
    m.click('[data-testid="group-battlefield"]');
    expect(selected('tab-decorations')).toBe('true');
    expect(m.q('[data-testid="cust-decorations"]')).not.toBeNull();
  });

  it('a group with NEW items opens on the segment holding them, ahead of the remembered one', () => {
    m = open('flags', 'baseSkin.rose_keep');
    m.click('[data-testid="tab-decorations"]');
    m.click('[data-testid="group-troops"]');
    m.click('[data-testid="group-battlefield"]');
    expect(selected('tab-bases')).toBe('true');
  });

  it('every segment panel hosts the segment row (each renders through MockLayout; P6 r2 N3)', () => {
    for (const tab of Object.values(GROUP_SEGMENTS).flat()) {
      m = cust(tab);
      expect(m.q('.cust-seg-host [data-testid="cust-seg"]'), tab).not.toBeNull();
      m.unmount();
      m = null;
    }
  });

  it('keeps one segment row node across a change of segment, so keyboard focus is not lost', () => {
    m = cust('bases');
    const row = m.q('[data-testid="cust-seg"]');
    expect(row).not.toBeNull();
    expect(m.qa('[data-testid="cust-seg"]')).toHaveLength(1);
    m.click('[data-testid="tab-backdrops"]');
    m.click('[data-testid="tab-flags"]');
    expect(m.q('[data-testid="cust-seg"]')).toBe(row);
    expect(m.qa('[data-testid="cust-seg"]')).toHaveLength(1);
    // the segment panel is labelled by the segment tab, the group panel by the group tab
    expect(m.q('#cust-seg-panel')!.getAttribute('aria-labelledby')).toBe('cust-seg-tab-flags');
    expect(m.q('#cust-panel')!.getAttribute('aria-labelledby')).toBe('cust-tab-battlefield');
    // Troops and General have no segment row
    m.click('[data-testid="group-troops"]');
    expect(m.q('[data-testid="cust-seg"]')).toBeNull();
  });

  it('the age of Bases is a chip on the heading line that opens a sheet of ages', () => {
    m = cust('bases');
    const chip = m.q('[data-testid="cust-age"]')!;
    expect(chip.getAttribute('aria-label')).toBe(`Choose an age: ${text(chip)}`);
    expect(m.q('[data-testid="cust-age-sheet"]')).toBeNull();
    m.click('[data-testid="cust-age"]');
    flush();
    const rows = m.qa('[data-testid="cust-age-sheet"] [data-testid^="age-tab-"]');
    expect(rows.length).toBe(realContent.order.ages.length);
    expect(rows.filter((r) => r.getAttribute('aria-pressed') === 'true')).toHaveLength(1);
    m.click('[data-testid="cust-age-sheet"] [data-testid="age-tab-stone"]');
    flush();
    expect(text(m.q('[data-testid="cust-age"]')!)).toBe('Stone Age');
  });
});
