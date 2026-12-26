import { describe, expect, it } from 'vitest';
import {
  CHECK_CAP_MS,
  CHECK_MAX_FRAMES,
  clampTop,
  GLIDE_SCREENS,
  glideFrom,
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
function fakeEnv(frameMs = 16) {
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
    now += frameMs;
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
 * failure), `still` never moves it (a smooth scroll that never started). `auto` jumps at once and, as in a browser
 * with `scrollend`, fires its own `scrollend` a frame later (review round 3 FIX 1).
 */
function fakeScroller(mode: Mode, o: { scrollEnd?: boolean; screen?: number } = {}) {
  const listeners = new Map<string, Set<(e: Event) => void>>();
  const calls: { top: number; behavior: string }[] = [];
  let goal: number | null = null;
  let autoEnd = false;
  const s: JumpScroller & { tick(): void; fire(type: string, target?: unknown): void } = {
    scrollTop: 0,
    // a tall screen by default, so a jump to 2400 glides all the way (the glide tests pass a short one)
    scrollHeight: 20000,
    clientHeight: o.screen ?? 4000,
    scrollTo(x) {
      calls.push(x);
      if (x.behavior === 'auto') {
        if (o.scrollEnd && s.scrollTop !== x.top) autoEnd = true;
        s.scrollTop = x.top;
        goal = null;
        return;
      }
      goal = mode === 'still' ? null : mode === 'short' ? x.top - 900 : x.top;
    },
    addEventListener: (t, fn) => void (listeners.get(t) ?? listeners.set(t, new Set()).get(t)!).add(fn),
    removeEventListener: (t, fn) => void listeners.get(t)?.delete(fn),
    tick() {
      if (autoEnd) {
        autoEnd = false;
        s.fire('scrollend');
      }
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
    screen?: number;
  } = {},
) {
  const clock = fakeEnv();
  const sc = fakeScroller(mode, { scrollEnd: opt.scrollEnd, ...(opt.screen ? { screen: opt.screen } : {}) });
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
  it('a glide starts no farther than GLIDE_SCREENS from its target', () => {
    expect(glideFrom(0, 2400, 400)).toBe(2400 - 400 * GLIDE_SCREENS);
    expect(glideFrom(5000, 1000, 400)).toBe(1000 + 400 * GLIDE_SCREENS);
    expect(glideFrom(2200, 2400, 400)).toBe(2200);
    expect(glideFrom(0, 2400, 0)).toBe(2400);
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

  it('a long smooth jump goes instantly to the glide start, then glides in (round 3)', () => {
    const r = run('lands', { scrollEnd: true, screen: 400 });
    // 400 px screen: the glide starts 300 px before 2400
    expect(r.calls).toEqual([
      { top: 2100, behavior: 'auto' },
      { top: 2400, behavior: 'smooth' },
    ]);
    expect(r.result).toEqual({ corrected: false, cancelled: false });
    expect(r.s.scrollTop).toBe(2400);
  });

  it("the instant pre-jump's own scrollend does not end the glide, which really moves (review round 3 FIX 1)", () => {
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true, screen: 400 });
    let result: JumpResult | null = null;
    startJump({ scroller: sc.s, target: () => 2400, smooth: true, wait: false, hasScrollEnd: true, env: clock.env, onEnd: (r) => (result = r) });
    const seen: number[] = [];
    for (let i = 0; i < 60 && result === null; i++) {
      sc.s.tick();
      clock.frame();
      seen.push(sc.s.scrollTop);
    }
    // no instant scroll after the smooth one: the glide is not replaced by a teleport
    expect(sc.calls).toEqual([
      { top: 2100, behavior: 'auto' },
      { top: 2400, behavior: 'smooth' },
    ]);
    expect(result).toEqual({ corrected: false, cancelled: false });
    // at least three distinct positions between the glide start and the target
    expect(new Set(seen.filter((t) => t > 2100 && t < 2400)).size).toBeGreaterThanOrEqual(2);
    expect(new Set(seen.filter((t) => t >= 2100 && t <= 2400)).size).toBeGreaterThanOrEqual(3);
    expect(sc.listening()).toBe(0);
  });

  it('a scrollend away from the target (a cut-short glide) is left to the quiet frames, then corrected', () => {
    const r = run('short', { scrollEnd: true, screen: 400 });
    expect(r.result).toEqual({ corrected: true, cancelled: false });
    expect(r.s.scrollTop).toBe(2400);
    expect(r.calls.at(-1)).toEqual({ top: 2400, behavior: 'auto' });
  });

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

  it('runs `measured` in the frame after the pass, reads the target only then, and releases at the end (round 3)', () => {
    // the target is stale (420 px placeholders) until the measuring frame has passed and the sizes are kept
    let measured = false;
    const log: string[] = [];
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true });
    const reads: number[] = [];
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => {
        const t = measured ? 2400 : 1200;
        reads.push(t);
        return t;
      },
      smooth: true,
      wait: true,
      measured: () => {
        measured = true;
        log.push('measured');
      },
      hasScrollEnd: true,
      env: clock.env,
      release: () => log.push('release'),
      onEnd: (r) => (result = r),
    });
    expect(sc.calls).toEqual([]); // a smooth jump waits for the measuring frame
    clock.frame();
    // the pass is gone before the scroll starts: the scroll runs over lazy sections
    expect(log).toEqual(['measured']);
    expect(sc.calls).toEqual([{ top: 2400, behavior: 'smooth' }]);
    for (let i = 0; i < 120 && result === null; i++) {
      sc.s.tick();
      clock.frame();
    }
    expect(reads).not.toContain(1200);
    expect(result).toEqual({ corrected: false, cancelled: false });
    expect(log).toEqual(['measured', 'release']);
  });

  it('a jump cancelled before its measuring frame never runs `measured`', () => {
    const clock = fakeEnv();
    const sc = fakeScroller('lands');
    let measured = 0;
    let released = 0;
    const stop = startJump({
      scroller: sc.s,
      target: () => 2400,
      smooth: true,
      wait: true,
      measured: () => measured++,
      hasScrollEnd: false,
      env: clock.env,
      release: () => released++,
    });
    stop();
    clock.frames(10);
    expect([measured, released]).toEqual([0, 1]);
    expect(sc.calls).toEqual([]);
    expect(clock.pending()).toBe(0);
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

  it('follows the target after the scroll settles while lazy sections draw in late, until it stays put (review FIX 1)', () => {
    // once the scroll has landed, two sections above the landing draw in over the next frames and push the target down
    let landed = false;
    let after = 0;
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true });
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => (!landed ? 2400 : after < 2 ? 2400 : after < 4 ? 2988 : 3589),
      smooth: true,
      wait: false,
      hasScrollEnd: true,
      env: clock.env,
      onEnd: (r) => (result = r),
    });
    for (let i = 0; i < 200 && result === null; i++) {
      if (sc.s.scrollTop === 2400) landed = true;
      if (landed) after++;
      sc.s.tick();
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(sc.s.scrollTop).toBe(3589);
    expect(sc.calls.filter((c) => c.behavior === 'auto').map((c) => c.top)).toEqual([2988, 3589]);
    expect(sc.listening()).toBe(0);
    expect(clock.pending()).toBe(0);
  });

  it('the check after the scroll settles ends on its cap if the target never stays put', () => {
    let landed = false;
    let n = 0;
    const clock = fakeEnv();
    const sc = fakeScroller('lands', { scrollEnd: true });
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => (landed ? 2400 + (n++ % 2) * 50 : 2400),
      smooth: true,
      wait: false,
      hasScrollEnd: true,
      env: clock.env,
      onEnd: (r) => (result = r),
    });
    let frames = 0;
    for (; frames < 400 && result === null; frames++) {
      if (sc.s.scrollTop === 2400) landed = true;
      sc.s.tick();
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(clock.pending()).toBe(0);
    // ended by its frame count: 25 frames of scrolling, then CHECK_MAX_FRAMES checks, long before the timer
    expect(frames).toBeLessThanOrEqual(25 + CHECK_MAX_FRAMES + 2);
    expect(frames * 16).toBeLessThan(CHECK_CAP_MS);
  });

  it('on slow frames (250 ms each) the check still waits for sections that draw in a few frames late (round 3)', () => {
    // a 500 ms cap used to end the check after two such frames; the sections drew in on the third
    let landedAt = -1;
    let i = 0;
    const clock = fakeEnv(250);
    const sc = fakeScroller('lands', { scrollEnd: true });
    let result: JumpResult | null = null;
    startJump({
      scroller: sc.s,
      target: () => (landedAt >= 0 && i - landedAt >= 3 ? 3589 : 2400),
      smooth: true,
      wait: false,
      hasScrollEnd: true,
      env: clock.env,
      onEnd: (r) => (result = r),
    });
    for (; i < 200 && result === null; i++) {
      if (landedAt < 0 && sc.s.scrollTop === 2400) landedAt = i;
      sc.s.tick();
      clock.frame();
    }
    expect(result).toEqual({ corrected: true, cancelled: false });
    expect(sc.s.scrollTop).toBe(3589);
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
