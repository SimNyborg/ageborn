/**
 * Graphics Auto (DESIGN B6, B16) after RUNTIME job 4: every battle view started at High and spent its first 4.5 s there
 * (1.5 s warm-up, a 3 s window) before it dropped to Lite, at 2-3 times Lite's frame time on a slow device; a Restart or
 * the next match did it again. Now the page keeps Auto's verdict (`AutoVerdict`: later views start at Lite) and a device
 * far over the limit drops after the window's first second.
 */
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim } from '@/contracts/fakes/sim';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import { AUTO_VERDICT_EARLY_MS, AutoPresetMonitor, AutoVerdict } from '../presets';

/** Frames of `ms` until the monitor drops (or `maxMs` of frames pass); the frame time fed until the drop, or null. */
function dropAfter(m: AutoPresetMonitor, ms: number, maxMs = 20_000): number | null {
  let fed = 0;
  while (fed < maxMs) {
    fed += ms;
    if (m.frame(ms)) return fed;
  }
  return null;
}

describe('Graphics Auto: a device far over the limit drops sooner', () => {
  it('drops after the warm-up and 1 s of frames averaging over 40 ms (under 25 fps), not after the full 3 s', () => {
    // a battle view on a slow phone at High: 120 ms frames (the software-GL profile's 100-280 ms)
    const slow = dropAfter(new AutoPresetMonitor('auto', false), 120);
    expect(slow).not.toBeNull();
    // the warm-up and the window's first second, each rounded up to a whole frame
    expect(slow!).toBeLessThanOrEqual(1500 + 1000 + 2 * 120);
    expect(slow!).toBeGreaterThanOrEqual(1500 + 1000);
  });

  it('keeps the full 3 s window for a device just over the limit (20-40 ms)', () => {
    const near = dropAfter(new AutoPresetMonitor('auto', false), 30);
    expect(near).not.toBeNull();
    expect(near!).toBeGreaterThanOrEqual(1500 + 3000);
    // and never drops one that holds the limit, however long it runs
    expect(dropAfter(new AutoPresetMonitor('auto', false), 16.7, 60_000)).toBeNull();
  });

  it('still ignores the warm-up (uploads, lazy bakes): a heavy first second then 60 fps stays High', () => {
    const m = new AutoPresetMonitor('auto', false);
    for (let i = 0; i < 6; i++) expect(m.frame(250)).toBe(false);
    // one more hitch inside the window's first second, then a steady 60 fps
    expect(m.frame(200)).toBe(false);
    for (let i = 0; i < 600; i++) expect(m.frame(16.7)).toBe(false);
    expect(m.preset).toBe('high');
  });
});

describe('Graphics Auto: the page keeps its verdict (AutoVerdict)', () => {
  it('starts High until a view has dropped early in its frames, then Lite; never climbs back', () => {
    const v = new AutoVerdict();
    expect(v.start).toBe('high');
    v.note('high', 3000);
    expect(v.start).toBe('high');
    // a drop late in a battle (a big fight, a hot phone) is not kept: the next battle tries High again
    v.note('lite', AUTO_VERDICT_EARLY_MS + 1);
    expect(v.start).toBe('high');
    v.note('lite', 2640);
    expect(v.start).toBe('lite');
    v.note('high', 1000);
    expect(v.start).toBe('lite');
  });

  it('a view reports how far into its frames Auto dropped', () => {
    const drops: [string, number][] = [];
    const view = new BattleView({ sim: new FakeSim(), art: new FakeArtProvider(), audio: new FakeAudio(), onPresetChange: (p, ms) => drops.push([p, ms]) });
    for (let i = 0; i < 40 && drops.length === 0; i++) view.render(1, 120);
    expect(drops).toEqual([['lite', 2640]]);
    view.destroy();
  });

  it('a monitor started at Lite stays there; an explicit setting ignores the verdict', () => {
    const auto = new AutoPresetMonitor('auto', false, { start: 'lite' });
    expect(auto.preset).toBe('lite');
    for (let i = 0; i < 400; i++) expect(auto.frame(5)).toBe(false);
    expect(auto.preset).toBe('lite');
    expect(new AutoPresetMonitor('high', false, { start: 'lite' }).preset).toBe('high');
    expect(new AutoPresetMonitor('lite', false, { start: 'high' }).preset).toBe('lite');
    expect(new AutoPresetMonitor('auto', true).preset).toBe('high');
  });

  it('a battle view under Auto starts at the verdict: Lite\'s resolution and particle cap from its first frame', () => {
    const make = (o: Partial<ConstructorParameters<typeof BattleView>[0]> = {}) =>
      new BattleView({ sim: new FakeSim(), art: new FakeArtProvider(), audio: new FakeAudio(), ...o });
    const after = make({ autoStart: 'lite' });
    expect(after.preset).toBe('lite');
    expect(after.resolution(2)).toBe(1);
    expect(after.stats().particleCap).toBe(300);
    const first = make();
    expect(first.preset).toBe('high');
    expect(first.resolution(2)).toBe(2);
    const high = make({ autoStart: 'lite', settings: { graphics: 'high' } });
    expect(high.preset).toBe('high');
    // a Settings change back to Auto mid-battle starts at the verdict too
    high.setSettings({ graphics: 'auto' });
    expect(high.preset).toBe('lite');
    for (const v of [after, first, high]) v.destroy();
  });
});
