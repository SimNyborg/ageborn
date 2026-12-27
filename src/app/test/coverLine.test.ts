import { describe, expect, it } from 'vitest';
import { COVER_LINE_DELAY_MS, keepCoverLine, type CoverQuery } from '../coverLine';

class FakeQuery implements CoverQuery {
  private cbs = new Set<() => void>();
  constructor(public matches: boolean) {}
  addEventListener(_type: 'change', cb: () => void): void {
    this.cbs.add(cb);
  }
  removeEventListener(_type: 'change', cb: () => void): void {
    this.cbs.delete(cb);
  }
  set(m: boolean): void {
    this.matches = m;
    for (const cb of this.cbs) cb();
  }
  get listeners(): number {
    return this.cbs.size;
  }
}

function setup(upright: boolean) {
  const attrs: Record<string, string> = {};
  const line = { textContent: 'stale' as string | null, setAttribute: (n: string, v: string) => (attrs[n] = v) };
  const query = new FakeQuery(upright);
  const timers: { fn: () => void; ms: number; live: boolean }[] = [];
  const later = (fn: () => void, ms: number) => {
    const tmr = { fn, ms, live: true };
    timers.push(tmr);
    return () => (tmr.live = false);
  };
  const flush = () => {
    for (const tmr of timers.splice(0)) if (tmr.live) tmr.fn();
  };
  let words = 'Turn your screen sideways';
  const locale = new Set<() => void>();
  const stop = keepCoverLine({
    line,
    query,
    text: () => words,
    onLocale: (cb) => {
      locale.add(cb);
      return () => locale.delete(cb);
    },
    later,
  });
  const setWords = (w: string) => {
    words = w;
    for (const cb of locale) cb();
  };
  return { attrs, line, query, timers, flush, setWords, stop, locale };
}

describe('the upright cover line (item 60, R5 review R5)', () => {
  it('is an alert, empty while sideways', () => {
    const c = setup(false);
    expect(c.attrs['role']).toBe('alert');
    expect(c.line.textContent).toBe('');
    c.flush();
    expect(c.line.textContent).toBe('');
  });

  it('is written a moment after the cover shows, so each turn upright is announced', () => {
    const c = setup(false);
    c.query.set(true);
    expect(c.line.textContent, 'the region shows empty first').toBe('');
    expect(c.timers.at(-1)?.ms).toBe(COVER_LINE_DELAY_MS);
    c.flush();
    expect(c.line.textContent).toBe('Turn your screen sideways');
    c.query.set(false);
    expect(c.line.textContent, 'sideways again, it empties').toBe('');
    c.query.set(true);
    expect(c.line.textContent).toBe('');
    c.flush();
    expect(c.line.textContent, 'and the next turn upright writes it again').toBe('Turn your screen sideways');
  });

  it('booting upright writes it after the delay', () => {
    const c = setup(true);
    expect(c.line.textContent).toBe('');
    c.flush();
    expect(c.line.textContent).toBe('Turn your screen sideways');
  });

  it('a quick turn back before the delay leaves it empty', () => {
    const c = setup(false);
    c.query.set(true);
    c.query.set(false);
    c.flush();
    expect(c.line.textContent).toBe('');
  });

  it('follows the language while it shows, and stays empty sideways', () => {
    const c = setup(true);
    c.flush();
    c.setWords('Vend skærmen på langs');
    expect(c.line.textContent).toBe('Vend skærmen på langs');
    c.query.set(false);
    c.setWords('Turn your screen sideways');
    expect(c.line.textContent).toBe('');
  });

  it('stops listening when stopped', () => {
    const c = setup(true);
    c.stop();
    expect(c.query.listeners).toBe(0);
    expect(c.locale.size).toBe(0);
    c.flush();
    expect(c.line.textContent, 'a pending write is cancelled').toBe('');
  });
});
