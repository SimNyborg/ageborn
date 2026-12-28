/**
 * The announcer's hooks (P7, docs/requests/p7-announcer-hooks.md): the countdown says "three, two, one, fight" as each
 * number appears, but only where the audio service says the announcer is on (`announcerOn`: the release switch
 * `ANNOUNCER_LIVE` and the English-only guard). The result's line (`stingerLine`) and the capsule's "Legendary!" have
 * their own tests (`render/test`, `capsule/test/plan.test.ts`, `audio/test/service.test.ts`).
 */
import { describe, expect, it, vi } from 'vitest';
import { FixedClock } from '@/contracts/fakes/clock';
import { BATTLE_LINES } from '@/audio/announcer';
import { stingerLine } from '@/render/eventMapper';
import { AppController, COUNTDOWN_FIGHT_MS, COUNTDOWN_STEP_MS } from '../controller';
import { tutorialMatch1 } from '../matchSetup';
import { buildServices, DEFAULT_CHOICE } from '../services';
import { settle } from './helpers';

const NO_META = { ...DEFAULT_CHOICE, save: 'memory', meta: 'none' } as const;

/** Services whose audio carries a spy announcer that is on (or off) for every line. */
async function withAnnouncer(on: boolean, locale = 'en') {
  const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
  services.i18n.setLocale(locale as 'en');
  const said: string[] = [];
  const warmed: [string | undefined, readonly string[] | undefined][] = [];
  const held = new Map<string, number>();
  Object.assign(services.audio, {
    announcerOn: (line: string) => on && !held.has(line) && ['three', 'two', 'one', 'fight', 'victory', 'defeat', 'legendary'].includes(line),
    announce: (line: string) => (said.push(line), true),
    warmAnnouncer: (l?: string, lines?: readonly string[]) => warmed.push([l, lines]),
    holdAnnouncer: (line: string) => {
      held.set(line, (held.get(line) ?? 0) + 1);
      return () => {
        const n = (held.get(line) ?? 1) - 1;
        if (n > 0) held.set(line, n);
        else held.delete(line);
      };
    },
  });
  return { services, said, warmed, held };
}

/** Runs a Quick Battle's countdown to its end on timers (no view: the session is driven by hand). */
async function countdown(on: boolean, locale = 'en') {
  const { services, said, warmed } = await withAnnouncer(on, locale);
  const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined });
  const b = c.quickBattle('short');
  await settle();
  const seen: { cd: number; said: string[] }[] = [{ cd: b.countdown.value, said: [...said] }];
  for (const ms of [COUNTDOWN_STEP_MS, COUNTDOWN_STEP_MS, COUNTDOWN_STEP_MS, COUNTDOWN_FIGHT_MS]) {
    await vi.advanceTimersByTimeAsync(ms);
    seen.push({ cd: b.countdown.value, said: [...said] });
  }
  return { c, b, said, warmed, seen };
}

describe('the announcer at the countdown (P7)', () => {
  it('says each number as it appears, and "Fight!" as the battle starts, when the announcer is on', async () => {
    vi.useFakeTimers();
    try {
      const { c, b, warmed, seen } = await countdown(true);
      // the battle's lines were warmed in the game's language when it started; "legendary" is the capsule show's
      expect(warmed).toEqual([['en', BATTLE_LINES]]);
      expect(BATTLE_LINES).not.toContain('legendary');
      expect(seen).toEqual([
        { cd: 3, said: ['three'] },
        { cd: 2, said: ['three', 'two'] },
        { cd: 1, said: ['three', 'two', 'one'] },
        { cd: 0, said: ['three', 'two', 'one', 'fight'] },
        { cd: -1, said: ['three', 'two', 'one', 'fight'] },
      ]);
      expect(b.session.status.value).toBe('running');
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('never calls announce when the announcer is off (the release switch, or a language without lines)', async () => {
    vi.useFakeTimers();
    try {
      const { c, b, said } = await countdown(false);
      expect(said).toEqual([]);
      // the countdown itself runs as before
      expect(b.countdown.value).toBe(-1);
      expect(b.session.status.value).toBe('running');
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('a skipped countdown (pause, fast-forward) says no more lines', async () => {
    vi.useFakeTimers();
    try {
      const { services, said } = await withAnnouncer(true);
      const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined });
      c.quickBattle('short');
      await settle();
      expect(said).toEqual(['three']);
      c.skipCountdown();
      await vi.advanceTimersByTimeAsync(4 * COUNTDOWN_STEP_MS);
      expect(said).toEqual(['three']);
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('works with an audio service that has no announcer (the fake): nothing is said and nothing breaks', async () => {
    vi.useFakeTimers();
    try {
      const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
      const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined });
      const b = c.quickBattle('short');
      await settle();
      await vi.advanceTimersByTimeAsync(3 * COUNTDOWN_STEP_MS + COUNTDOWN_FIGHT_MS);
      expect(b.session.status.value).toBe('running');
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('the announcer in a tutorial battle (review r1 ruling 10)', () => {
  it('stays silent: a tutorial battle warms nothing and holds its lines until the next battle starts', async () => {
    vi.useFakeTimers();
    try {
      const { services, warmed, held } = await withAnnouncer(true);
      const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined });
      c.startSetup(tutorialMatch1(null, services.content, 'Old Grogg'));
      await settle();
      expect(warmed).toEqual([]);
      expect([...held.keys()].sort()).toEqual([...BATTLE_LINES].sort());
      expect(held.has('legendary')).toBe(false);
      // the next (non-tutorial) battle lets go and warms its lines
      c.quickBattle('short');
      await settle();
      expect(held.size).toBe(0);
      expect(warmed).toEqual([['en', BATTLE_LINES]]);
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('the announcer at the result (P7)', () => {
  it('says "Victory!" with the victory stinger and "Defeat." with the defeat stinger; any other cue says nothing', () => {
    expect(stingerLine('stinger.victory')).toBe('victory');
    expect(stingerLine('stinger.defeat')).toBe('defeat');
    expect(stingerLine('music.stone')).toBeNull();
    expect(stingerLine('music.menu')).toBeNull();
  });
});
