/**
 * War Path view models (ui-plan 2.3, 2.6, 4.1) agree with the meta rules they mirror (the UI may not
 * import meta, DESIGN B2), and the shell's tabs follow the unlock order.
 */
import { unmergedContent } from '@/content/drops';
import type { SaveDoc, WarPathDifficulty } from '@/contracts';
import { meta } from '@/meta';
import { featureUnlocked, levelTier as metaTier } from '@/meta/warPath';
import { describe, expect, it } from 'vitest';
import { fixtureSave, FIXTURE_STATES, newPlayerSave } from '../fixtures/saves';
import { contentFor } from '@/content/drops';
import { bandNameKey, featureOpen, levelArt, levelTier, mapBands, mapNodes, mapRegions, pendingUnlock, playLevelId, playTarget, UNLOCK_ORDER } from '../model/warPath';
import { shellTabs } from '../warPath/shell';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

const DIFFS: WarPathDifficulty[] = ['easy', 'normal', 'hard', 'expert', 'legendary'];

/**
 * A save with the first `n` War Path levels beaten and `n` wins; the onboarding (its two matches) is
 * done from 2 wins on.
 */
function withBeaten(s: SaveDoc, n: number): SaveDoc {
  return {
    ...s,
    stats: { ...s.stats, wins: n },
    tutorial: { ...s.tutorial, step: n >= 2 ? 4 : n === 1 ? 2 : 0 },
    warPath: { ...s.warPath, legacy: false, stars: Object.fromEntries(content.warPath.order.slice(0, n).map((id) => [id, 1])) },
  };
}

describe('War Path view model = meta rules', () => {
  it('nodes and their states match meta.warPathNodes for every fixture', () => {
    for (const state of FIXTURE_STATES) {
      const s = fixtureSave(content, state);
      const ui = mapNodes(s, content).map((n) => [n.level.id, n.state, n.stars, n.crown]);
      const m = meta.warPathNodes(s, content).map((n) => [n.level.id, n.state, n.stars, n.crown]);
      expect(ui).toEqual(m);
    }
  });

  it('tiers per difficulty match A18.6.2 for every level', () => {
    for (const id of content.warPath.order) {
      const l = content.warPath.levels[id]!;
      for (const d of DIFFS) expect(levelTier(content, l, d)).toBe(metaTier(content, l, d));
    }
  });

  it('features open with their wins, in the unlock order (ui-plan 2.6, owner decision 2026-09-30)', () => {
    const s = newPlayerSave(content);
    for (let n = 0; n <= 8; n++) {
      const x = withBeaten(s, n);
      for (const f of UNLOCK_ORDER) if (f !== 'campaign') expect(featureOpen(x, content, f)).toBe(featureUnlocked(x, content, f));
    }
    expect(UNLOCK_ORDER).toEqual(['army', 'ladder', 'campaign', 'capsules', 'modes', 'customize', 'progress', 'daily']);
    expect(content.warPath.unlocks).toEqual({ army: 1, capsules: 2, modes: 3, customize: 4, progress: 5, ladder: 2, daily: 6 });
  });

  it('wins in any mode open features; the Ladder and the Campaign card open when the onboarding ends', () => {
    const s = withBeaten(newPlayerSave(content), 0);
    // Ladder wins, no War Path level beyond the onboarding: the tabs still open (the path is optional).
    const ladder = { ...withBeaten(s, 2), stats: { ...s.stats, wins: 5 } };
    expect(featureOpen(ladder, content, 'progress')).toBe(true);
    expect(featureUnlocked(ladder, content, 'progress')).toBe(true);
    expect(featureOpen(ladder, content, 'daily')).toBe(false);
    // Match 2 lost: one win, but the onboarding is over, so Home is the Ladder hub.
    const lost = { ...withBeaten(s, 1), tutorial: { ...s.tutorial, step: 4 } };
    expect(featureOpen(lost, content, 'ladder')).toBe(true);
    expect(featureUnlocked(lost, content, 'ladder')).toBe(true);
    expect(featureOpen(lost, content, 'campaign')).toBe(true);
    expect(featureOpen(lost, content, 'capsules')).toBe(false);
    // While the onboarding runs, neither is open.
    expect(featureOpen(withBeaten(s, 1), content, 'ladder')).toBe(false);
    expect(featureOpen(withBeaten(s, 1), content, 'campaign')).toBe(false);
  });

  it('regions sum their stars; Play targets the current level, or the onboarding match while due', () => {
    const mid = fixtureSave(content, 'mid');
    expect(mapRegions(mid, content)[0]).toMatchObject({ age: 'stone', from: 0, to: 9, max: 30, done: true });
    expect(playLevelId(mid, content)).toBe('wp.bronze.l07');
    const first = { ...withBeaten(newPlayerSave(content), 0), tutorial: { step: 0, hintsShown: {} } };
    expect(playTarget(first, content, 'wp.stone.l01')).toEqual({ kind: 'tutorial', match: 1 });
    expect(playTarget({ ...first, tutorial: { step: 4, hintsShown: {} } }, content, 'wp.stone.l01')).toEqual({ kind: 'level', level: 'wp.stone.l01' });
  });
});

describe('the shell tabs (ui-plan 2.2, 2.6)', () => {
  it('first launch shows no tabs; after level 1 Army is open, the rest locked, the next one says its level', () => {
    const s = withBeaten(newPlayerSave(content), 0);
    expect(shellTabs(s, content).every((t) => t.hidden)).toBe(true);
    const one = shellTabs(withBeaten(s, 1), content);
    expect(one.every((t) => !t.hidden)).toBe(true);
    expect(one.find((t) => t.id === 'army')!.lockedUntil).toBeNull();
    expect(one.find((t) => t.id === 'capsules')).toMatchObject({ lockedUntil: 2, showLevel: true });
    expect(one.find((t) => t.id === 'customize')).toMatchObject({ lockedUntil: 4, showLevel: false });
    expect(one.find((t) => t.id === 'battle')!.lockedUntil).toBeNull();
    // Item 61: every tab carries the wins so far, so the next locked one reads "1/2 wins".
    expect(one.find((t) => t.id === 'capsules')!.wins).toBe(1);
  });

  it('never more than 2 ready badges, and never on Customize', () => {
    for (const state of FIXTURE_STATES) {
      const tabs = shellTabs(fixtureSave(content, state), content);
      expect(tabs.filter((t) => typeof t.badge === 'number').length).toBeLessThanOrEqual(2);
      expect(tabs.find((t) => t.id === 'customize')!.badge ?? null).toBeNull();
    }
  });

  it('an unlock ceremony is due once per feature and never for a legacy save', () => {
    const s = withBeaten(newPlayerSave(content), 1);
    expect(pendingUnlock({ ...s, flags: {} }, content)).toBe('army');
    expect(pendingUnlock({ ...s, flags: { 'ui-unlock.army': true } }, content)).toBeNull();
    expect(pendingUnlock({ ...s, flags: {}, warPath: { ...s.warPath, legacy: true } }, content)).toBeNull();
  });
});

describe('the map\'s bands (item 15: a region of chapters draws each chapter in its own landscape)', () => {
  it('live: one band per region, equal to its region, drawn in its own age', () => {
    const mid = fixtureSave(content, 'mid');
    const regions = mapRegions(mid, content);
    const bands = mapBands(mid, content);
    expect(bands.map(({ key: _k, art: _a, chapterIndex: _c, region: _r, ...rest }) => rest)).toEqual(regions);
    bands.forEach((b, i) => expect(b).toMatchObject({ key: b.age, art: b.age, chapterIndex: 0, region: i }));
    for (const id of content.warPath.order) expect(levelArt(content.warPath.levels[id]!)).toBe(content.warPath.levels[id]!.region);
  });

  it('merged: the Future draws the City, then the Moon in the Cosmic art, with a chapter banner at L11', () => {
    const merged = contentFor({ signatures: 0, merge15: true });
    const order = merged.warPath.order;
    const s = { ...fixtureSave(merged, 'mid'), warPath: { ...fixtureSave(merged, 'mid').warPath, stars: Object.fromEntries(order.slice(0, order.indexOf('wp.future.l10') + 1).map((id) => [id, 3])) } };
    const bands = mapBands(s, merged);
    const future = bands.filter((b) => b.age === 'future');
    expect(future.map((b) => [b.key, b.art, b.chapterIndex, b.to - b.from + 1])).toEqual([
      ['future', 'future', 0, 10],
      ['cosmic', 'cosmic', 1, 10],
    ]);
    expect(order[future[1]!.from]).toBe('wp.cosmic.l01');
    expect(merged.warPath.levels[order[future[1]!.from]!]!.index).toBe(11);
    expect(future[0]).toMatchObject({ stars: 30, max: 30, done: true });
    expect(future[1]).toMatchObject({ stars: 0, max: 30, done: false });
    expect(bands.map((b) => b.age)).not.toContain('cosmic');
    expect(bandNameKey(future[1]!)).toBe('warPath.chapter.cosmic');
    expect(bandNameKey(bands[0]!)).toBe('warPath.region.stone');
    // the bands cover the map without gaps, and the region totals are unchanged
    bands.forEach((b, i) => expect(b.from).toBe(i === 0 ? 0 : bands[i - 1]!.to + 1));
    expect(bands.at(-1)!.to).toBe(order.length - 1);
    const fr = mapRegions(s, merged).find((r) => r.age === 'future')!;
    expect([fr.from, fr.to, fr.stars, fr.max]).toEqual([future[0]!.from, future[1]!.to, 30, 60]);
  });
});
