import { describe, expect, it } from 'vitest';
import {
  CHECK_CAP_MS,
  clampTop,
  LAND_TOLERANCE,
  needsCorrection,
  QUIET_FRAMES,
  SETTLE_CAP_MS,
  startJump,
  type JumpEnv,
  type JumpResult,
  type JumpScroller,
} from './albumJump';

/** A fake clock: frames run one at a time, timers when time passes them. */
function fakeEnv() {
  let id = 0;
  let now = 0;
  const frames = new Map<number, () => void>();
  const timers = new Map<number, { at: number; cb: () => void }>();
  const env: JumpEnv = {
    raf: (cb) => (frames.set(++id, cb), id),
    caf: (i) => void frames.delete(i),
    setTimeout: (cb, ms) => (timers.set(++id, { at: now + ms, cb }), id),
    clearTimeout: (i) => void timers.delete(i),
  };
  const frame = () => {
    now += 16;
    const due = [...frames.entries()];
    frames.clear();
    for (const [, cb] of due) cb();
    for (const [i, t] of [...timers.entries()]) {
      if (t.at <= now) {
        timers.delete(i);
        t.cb();
      }
    }
  };
  return {
    env,
    frame,
    frames: (n: number) => Array.from({ length: n }, frame),
    pending: () => frames.size + timers.size,
  };
}

type Mode = 'lands' | 'short' | 'still';
/**
 * A fake scroller. A smooth scroll moves 100 px a frame toward its goal; `short` stops it 900 px early (WebKit's
 * failure), `still` never moves it (a smooth scroll that never started). `auto` jumps at once.
 */
function fakeScroller(mode: Mode, o: { scrollEnd?: boolean } = {}) {
  const listeners = new Map<string, Set<(e: Event) => void>>();
  const calls: { top: number; behavior: string }[] = [];
  let goal: number | null = null;
  const s: JumpScroller & { tick(): void; fire(type: string, target?: unknown): void } = {
    scrollTop: 0,
    scrollHeight: 6000,
    clientHeight: 400,
    scrollTo(x) {
      calls.push(x);
      if (x.behavior === 'auto') {
        s.scrollTop = x.top;
        goal = null;
        return;
      }
      goal = mode === 'still' ? null : mode === 'short' ? x.top - 900 : x.top;
    },
    addEventListener: (t, fn) => void (listeners.get(t) ?? listeners.set(t, new Set()).get(t)!).add(fn),
    removeEventListener: (t, fn) => void listeners.get(t)?.delete(fn),
    tick() {
      if (goal === null) return;
      const step = Math.sign(goal - s.scrollTop) * Math.min(100, Math.abs(goal - s.scrollTop));
      s.scrollTop += step;
      if (s.scrollTop === goal) {
        goal = null;
        if (o.scrollEnd) s.fire('scrollend');
      }
    },
    fire: (t, target = null) => [...(listeners.get(t) ?? [])].forEach((fn) => fn({ type: t, target } as unknown as Event)),
  };
  return {
    s,
    calls,
    listening: () => [...listeners.values()].reduce((n, l) => n + l.size, 0),
  };
}

/** Runs a jump to `target` with the scroller moving each frame; returns how it ended. */
function run(
  mode: Mode,
  opt: {
    scrollEnd?: boolean;
    smooth?: boolean;
    wait?: boolean;
    target?: () => number;
    frames?: number;
  } = {},
) {
  const clock = fakeEnv();
  const sc = fakeScroller(mode, { scrollEnd: opt.scrollEnd });
  let result: JumpResult | null = null;
  let released = 0;
  const stop = startJump({
    scroller: sc.s,
    target: opt.target ?? (() => 2400),
    smooth: opt.smooth ?? true,
    wait: opt.wait ?? false,
    hasScrollEnd: !!opt.scrollEnd,
    env: clock.env,
    release: () => released++,
    onEnd: (r) => (result = r),
  });
  for (let i = 0; i < (opt.frames ?? 120) && result === null; i++) {
    sc.s.tick();
    clock.frame();
  }
  return {
    ...sc,
    clock,
    stop,
    result: result as JumpResult | null,
    released: () => released,
  };
}

describe('albumJump helpers', () => {
  it('clamps a target to what the scroller can reach', () => {
    const s = { scrollHeight: 1000, clientHeight: 400 };
    expect(clampTop(s, -20)).toBe(0);
    expect(clampTop(s, 300.4)).toBe(300);
    expect(clampTop(s, 900)).toBe(600);
  });
  it('corrects only past the tolerance', () => {
    expect(needsCorrection(100, 100 + LAND_TOLERANCE)).toBe(false);
    expect(needsCorrection(100, 101 + LAND_TOLERANCE)).toBe(true);
    expect(needsCorrection(911, 0)).toBe(true);
  });
});

describe('startJump', () => {
  for (const scrollEnd of [true, false]) {
    const how = scrollEnd ? 'with scrollend' : 'without scrollend';
    it(`a smooth scroll that lands needs no correction (${how})`, () => {
      const r = run('lands', { scrollEnd });
      expect(r.result).toEqual({ corrected: false, cancelled: false });
      expect(r.s.scrollTop).toBe(2400);
      expect(r.calls).toEqual([{ top: 2400, behavior: 'smooth' }]);
      expect(r.released()).toBe(1);
      expect(r.listening()).toBe(0);
      expect(r.clock.pending()).toBe(0);
    });
    it(`a smooth scroll that stops 900 px short is corrected once, instantly (${how})`, () => {
      const r = run('short', { scrollEnd });
      expect(r.result).toEqual({ corrected: true, cancelled: false });
      expect(r.s.scrollTop).toBe(2400);
      expect(r.calls).toEqual([
        { top: 2400, behavior: 'smooth' },
        { top: 2400, behavior: 'auto' },
      ]);
      expect(r.listening()).toBe(0);
    });
    it(`a smooth scroll that never starts still settles and is corrected (${how})`, () => {
      const r = run('still', { scrollEnd, frames: 200 });
      expect(r.result).toEqual({ corrected: true, cancelled: false });
      expect(r.s.scrollTop).toBe(2400);
    });
  }

  it('settles on the quiet frames when there is no scrollend', () => {
    // 'still' settles after QUIET_FRAMES unchanged frames plus the checking frame, long before the cap
    const clock = fakeEnv();
    const sc = fakeScroller('still');
    let ended = -1;
    let n = 0;
    startJump({
      scroller: sc.s,
      target: () => 500,
      smooth: true,
      wait: false,
      hasScrollEnd: false,
      env: clock.env,
      onEnd: () => (ended = n),
    });
    for (; n < 60 && ended < 0; n++) clock.frame();
    expect(ended).toBeGreaterThanOrEqual(QUIET_FRAMES);
    expect(ended * 16).toBeLessThan(SETTLE_CAP_MS);
  });

  it('reads the target after the measuring frame, and again after the release', () => {
    // the target is stale (420 px placeholders) until a frame has passed, and moves again once the pass lets go
    let frame = 0;
    let released = false;
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true });
    const reads: number[] = [];
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => {
        const t = frame === 0 ? 1200 : released ? 2420 : 2400;
        reads.push(t);
        return t;
      },
      smooth: true,
      wait: true,
      hasScrollEnd: true,
      env: clock.env,
      release: () => (released = true),
      onEnd: (r) => (result = r),
    });
    expect(sc.calls).toEqual([]); // a smooth jump waits for the measuring frame
    for (; frame < 120 && result === null;) {
      frame++;
      sc.s.tick();
      clock.frame();
    }
    expect(sc.calls[0]).toEqual({ top: 2400, behavior: 'smooth' });
    expect(reads).not.toContain(1200);
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(sc.s.scrollTop).toBe(2420);
  });

  it('an instant jump goes at once, then again with the measured target', () => {
    let measured = false;
    const clock = fakeEnv();
    const sc = fakeScroller('lands');
    startJump({
      scroller: sc.s,
      target: () => (measured ? 2400 : 1200),
      smooth: false,
      wait: true,
      hasScrollEnd: false,
      env: clock.env,
    });
    expect(sc.calls).toEqual([{ top: 1200, behavior: 'auto' }]);
    measured = true;
    clock.frame();
    expect(sc.calls[1]).toEqual({ top: 2400, behavior: 'auto' });
    clock.frames(20);
    expect(sc.calls).toHaveLength(2);
    expect(sc.s.scrollTop).toBe(2400);
  });

  it('an instant jump whose target did not move after the measuring frame scrolls only once', () => {
    const clock = fakeEnv();
    const sc = fakeScroller('lands');
    let result: JumpResult | null = null;
    startJump({ scroller: sc.s, target: () => 2400, smooth: false, wait: true, hasScrollEnd: false, env: clock.env, onEnd: (r) => (result = r) });
    for (let i = 0; i < 40 && result === null; i++) clock.frame();
    expect(sc.calls).toEqual([{ top: 2400, behavior: 'auto' }]);
    expect(result).toEqual({ corrected: false, cancelled: false });
  });

  it('follows the target after the release while lazy sections draw in late, until it stays put (review FIX 1)', () => {
    // after the pass goes, two sections above the landing draw in over the next frames and push the target down
    let released = false;
    let after = 0;
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true });
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => (!released ? 2400 : after < 2 ? 2400 : after < 4 ? 2988 : 3589),
      smooth: true,
      wait: false,
      hasScrollEnd: true,
      env: clock.env,
      release: () => (released = true),
      onEnd: (r) => (result = r),
    });
    for (let i = 0; i < 200 && result === null; i++) {
      if (released) after++;
      sc.s.tick();
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(sc.s.scrollTop).toBe(3589);
    expect(sc.calls.filter((c) => c.behavior === 'auto').map((c) => c.top)).toEqual([2988, 3589]);
    expect(sc.listening()).toBe(0);
    expect(clock.pending()).toBe(0);
  });

  it('the check after the release ends on its cap if the target never stays put', () => {
    let released = false;
    let n = 0;
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true });
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => (released ? 2400 + (n++ % 2) * 50 : 2400),
      smooth: true,
      wait: false,
      hasScrollEnd: true,
      env: clock.env,
      release: () => (released = true),
      onEnd: (r) => (result = r),
    });
    let frames = 0;
    for (; frames < 400 && result === null; frames++) {
      sc.s.tick();
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(clock.pending()).toBe(0);
    expect(frames * 16).toBeLessThan(SETTLE_CAP_MS + CHECK_CAP_MS);
  });

  it('a touch the jump is told to ignore (the chip strip) does not cancel it', () => {
    const clock = fakeEnv();
    const sc = fakeScroller('short');
    let result: JumpResult | null = null;
    const strip = { strip: true };
    startJump({
      scroller: sc.s,
      target: () => 2400,
      smooth: true,
      wait: false,
      hasScrollEnd: false,
      env: clock.env,
      ignoreHand: (e) => (e.target as unknown) === strip,
      onEnd: (r) => (result = r),
    });
    sc.s.tick();
    clock.frame();
    sc.s.fire('touchstart', strip);
    expect(result).toBeNull();
    for (let i = 0; i < 200 && result === null; i++) {
      sc.s.tick();
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(sc.s.scrollTop).toBe(2400);
  });

  it('a wheel or touch cancels the correction and lets the measuring pass go', () => {
    for (const hand of ['wheel', 'touchstart']) {
      const clock = fakeEnv();
      const sc = fakeScroller('short');
      let result: JumpResult | null = null;
      let released = 0;
      startJump({
        scroller: sc.s,
        target: () => 2400,
        smooth: true,
        wait: false,
        hasScrollEnd: false,
        env: clock.env,
        release: () => released++,
        onEnd: (r) => (result = r),
      });
      sc.s.tick();
      clock.frame();
      sc.s.fire(hand);
      expect(result).toEqual({ corrected: false, cancelled: true });
      expect(released).toBe(1);
      clock.frames(200);
      expect(sc.calls).toHaveLength(1);
      expect(sc.listening()).toBe(0);
      expect(clock.pending()).toBe(0);
    }
  });

  it('cancelling (a new jump, an unmount) stops everything, once', () => {
    const r = run('lands', { frames: 2 });
    expect(r.result).toBeNull();
    r.stop();
    r.stop();
    expect(r.released()).toBe(1);
    expect(r.listening()).toBe(0);
    expect(r.clock.pending()).toBe(0);
  });

  it('a scroll that never settles still ends on the timer cap', () => {
    const clock = fakeEnv();
    const sc = fakeScroller('short');
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => 2400,
      smooth: true,
      wait: false,
      hasScrollEnd: true,
      env: clock.env,
      onEnd: (r) => (result = r),
    });
    // the position jitters every frame and no scrollend comes: the cap ends it
    for (let i = 0; i < 200 && result === null; i++) {
      sc.s.scrollTop += i % 2 ? 1 : -1;
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
  });
});
