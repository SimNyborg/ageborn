/**
 * The stage's half of the summary's run of taps (item 61 review F4, round 4 FIX-1): where the show's taps landed
 * reaches the summary, one place per thumb, a key as none, so that a press under either thumb stays the run and a press
 * aimed away from both acts at once. The Pixi stage and the runner are stand-ins (no canvas here): only the screen's DOM
 * overlay and its input are under test, with the summary brought up as the runner would.
 */
import type { ArtProvider } from '@/contracts';
import { render, type ComponentChildren } from 'preact';
import { act } from 'preact/test-utils';
import type { Application } from 'pixi.js';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FakeEvent, installDom, keydown, type FakeElement } from '../../ui/screens/test/dom';
import { CapsuleScreen } from '../CapsuleScreen';
import type { RunnerOptions } from '../runner';
import { TAP_RUN_AIM_MS, TAP_RUN_MASH_MS, TAP_RUN_MAX_MS, type TapSpot } from '../summary';
import { reveal, stack, testCatalog } from './fixtures';

const { runners } = vi.hoisted(() => ({ runners: [] as { opts: RunnerOptions }[] }));
vi.mock('../capsuleStage', () => ({
  CapsuleStage: class {
    root = { removeFromParent: (): void => undefined };
    resize(): void {}
    update(): void {}
    destroy(): void {}
  },
}));
vi.mock('../runner', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../runner')>()),
  ShowRunner: class {
    timeScale = 1;
    opts: RunnerOptions;
    constructor(_plan: unknown, _stage: unknown, opts: RunnerOptions) {
      this.opts = opts;
      runners.push(this);
    }
    start(): void {}
    update(): void {}
    tap(): void {}
    setHold(): void {}
    skip(): void {}
  },
}));

const catalog = testCatalog();
const art = { portrait: () => Promise.resolve('') } as unknown as ArtProvider;
const pixi = {
  stage: { addChild: (): void => undefined },
  screen: { width: 844, height: 390 },
  renderer: { on: (): void => undefined, off: (): void => undefined },
  ticker: { add: (): void => undefined, remove: (): void => undefined },
} as unknown as Application;

let container: FakeElement;
beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
  runners.length = 0;
});
afterEach(() => {
  act(() => render(null, container as unknown as HTMLElement));
  vi.useRealTimers();
});
const show = (el: ComponentChildren): void => {
  act(() => {
    render(el, container as unknown as HTMLElement);
  });
};
const wait = (ms: number): void => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

// Two thumbs about 500 px apart (left, right), and a place away from both
const L = { x: 150, y: 230 };
const R = { x: 650, y: 230 };
const AIMED = { x: 400, y: 330 };

/** The capsule screen with Open next and Done, its calls noted. */
function screen(calls: string[]): void {
  const r = reveal({ tier: 'silver', id: 'c1', stacks: [stack('tuskback', 'common', { copies: 2 })] });
  show(<CapsuleScreen pixi={pixi} art={art} catalog={catalog} reveals={[r]} playMusic={false} onDone={() => calls.push('done')} pendingCount={2} onOpenNext={() => calls.push('next')} />);
}
const stage = () => container.querySelector('[data-testid="capsule-screen"]')!;
/** A tap on the stage during the show: the finger lands at `at` and lifts. */
const stageTap = (at: TapSpot): void => {
  act(() => {
    stage().dispatchEvent(Object.assign(new FakeEvent('pointerdown'), { button: 0, pointerType: 'touch', clientX: at.x, clientY: at.y, timeStamp: performance.now() }));
  });
  act(() => {
    stage().dispatchEvent(new FakeEvent('pointerup'));
  });
};
/** The show reaches its summary, as the runner reports it. */
const summaryUp = (): void => {
  act(() => {
    runners[runners.length - 1]!.opts.onState?.({ index: 0, kind: 'summary', phase: 'run', prompt: null, canSkip: false, canFastForward: false, holding: false, opened: true });
  });
  expect(container.querySelector('[data-testid="capsule-summary"]')!.getAttribute('data-calm')).toBe('false');
};
/** A tap on the summary's Done button at `at`. */
const tapDone = (at: TapSpot): void => {
  const done = () => container.querySelector('[data-testid="capsule-done"]')!;
  act(() => {
    done().dispatchEvent(Object.assign(new FakeEvent('pointerdown'), { clientX: at.x, clientY: at.y }));
  });
  act(() => {
    done().dispatchEvent(Object.assign(new FakeEvent('click'), { detail: 1 }));
  });
};

it('gives the summary both thumbs\' places: a press under either stays the run, one aimed away acts at once (review F4)', () => {
  const calls: string[] = [];
  screen(calls);
  // two thumbs taking turns every 400 ms (each once in 0.8 s, slower than a mash), so the run's window is 600 ms; the
  // summary comes up 50 ms after the right thumb's last tap
  for (const at of [L, R, L]) {
    stageTap(at);
    wait(400);
  }
  stageTap(R);
  wait(50);
  summaryUp();
  // 500 ms in, 550 ms after the last tap (slower than a mash), under the left thumb: still the run, Done is not pressed
  wait(500);
  tapDone(L);
  expect(calls).toEqual([]);
  // a press aimed away from both thumbs, slower than a mash and before the run's pause: Done at once
  wait(TAP_RUN_MASH_MS + 10);
  tapDone(AIMED);
  expect(calls).toEqual(['done']);
});

it('matches a key to its own press: after a pause, a place from before it is not the run\'s (review F4)', () => {
  const calls: string[] = [];
  screen(calls);
  // a tap under the left thumb, a pause, a tap under the right one, then Enter 400 ms later: the run is the right
  // thumb's tap and the key, so its one place is the right thumb's
  stageTap(L);
  wait(2000);
  stageTap(R);
  wait(400);
  act(() => {
    keydown(stage(), 'Enter');
  });
  wait(50);
  summaryUp();
  // the left thumb's old place is not the run's: a press there, slower than a mash, is aimed and acts
  wait(TAP_RUN_AIM_MS + 20);
  tapDone(L);
  expect(calls).toEqual(['done']);
});

it('notes the keys that skip the show: Esc taken in a rhythm from the show does not close the summary (review F3, N5)', () => {
  const calls: string[] = [];
  screen(calls);
  // Esc on the stage three times, 300 ms apart (the stand-in runner's skip does nothing; the stage notes each press),
  // and the summary comes up 50 ms after the last
  for (let i = 0; i < 3; i++) {
    act(() => {
      keydown(stage(), 'Escape');
    });
    wait(i < 2 ? 300 : 50);
  }
  summaryUp();
  const panel = () => container.querySelector('[data-testid="capsule-summary"]')!;
  // the rhythm goes on into the summary, well past the moment keys arm: every Esc still belongs to it
  for (let ms = 250; ms < 2000; ms += 300) {
    wait(300);
    act(() => {
      keydown(panel(), 'Escape');
    });
  }
  expect(calls).toEqual([]);
  // after the run's pause, one Esc is the way back
  wait(TAP_RUN_MAX_MS);
  act(() => {
    keydown(panel(), 'Escape');
  });
  expect(calls).toEqual(['done']);
});
