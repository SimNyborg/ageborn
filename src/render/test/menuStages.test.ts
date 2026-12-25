/**
 * `menuStages` (showcase/index.ts): its dev handle `lastHome` points at the newest Home island and lets go of it once
 * that island is destroyed (MEM follow-up: it kept the last island, and through its host the Home screen the player
 * had left, in memory for the rest of the session).
 */
import { Container } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import { content } from '@/content';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { menuStages } from '../showcase';
import type { DioramaApp } from '../showcase/diorama';
import type { HomeStageRequest } from '../showcase/home';

const host = { getBoundingClientRect: () => ({ width: 343, height: 194 }), clientWidth: 343, clientHeight: 194 } as unknown as HTMLElement;
const noFrames = { request: () => 1, cancel: () => {} };

/** The menus' shared app (a stand-in: the island goes live on it). */
const fakeApp = (): DioramaApp =>
  ({ stage: new Container(), attach: () => {}, resize: () => {}, render: () => {}, upload: () => {}, onContext: () => () => {}, destroy: () => {} }) as unknown as DioramaApp;

const req = (): HomeStageRequest => ({
  troops: [
    { side: 0, slot: 0, card: 'footman', skin: null, x: 247.5, y: 224 },
    { side: 1, slot: 0, card: 'squire_pair', skin: null, x: 352.5, y: 224 },
  ],
  poles: [],
  island: { width: 600, height: 340, center: 300, ground: 224, unitsPerLu: 0.92 },
  teamPreset: 'default',
  lite: false,
  seed: 1234,
});

describe('menuStages lastHome', () => {
  it('points at the newest island, keeps it while an older one goes, and is null once the newest is destroyed', async () => {
    const stages = menuStages(new FakeArtProvider(), { content, createApp: () => Promise.resolve(fakeApp()), frames: noFrames });
    const mount = stages.home;
    expect(mount).not.toBeNull();
    const a = mount!(host, req());
    // (the island's code loads on first use)
    await vi.waitFor(() => expect(stages.lastHome).not.toBeNull(), { timeout: 15_000 });
    const first = stages.lastHome;
    const b = mount!(host, req());
    await vi.waitFor(() => expect(stages.lastHome).not.toBe(first), { timeout: 15_000 });
    const second = stages.lastHome;
    expect(second).not.toBeNull();
    // the older island going leaves the newer one as it was
    a.destroy();
    expect(stages.lastHome).toBe(second);
    b.destroy({ now: true });
    expect(stages.lastHome).toBeNull();
  });
});
