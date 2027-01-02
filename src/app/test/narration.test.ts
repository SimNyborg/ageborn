/**
 * The narrator in the app (queue item 39): which on-screen lines are voiced, the tutorial prompt's line (cut by
 * the next prompt, stopped when the prompt goes, by a pause or by leaving), live matches left silent, the
 * once-per-profile moments with their subtitle, Settings › Voices, and the eager stub that loads the
 * director only when a line can be due.
 */
import { signal, type Signal } from '@preact/signals';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AudioService, SaveDoc, SimEvent } from '@/contracts';
import { fakeSaveDoc } from '@/contracts/fakes/saveStore';
import { FakeBufferSource, FakeContext } from '@/audio/test/fakeContext';
import { VOICE_LINES } from '@/audio/voice.gen';
import { i18n } from '@/i18n';
import { unmergedContent } from '@/content/drops';
import { ADAPTIVE_HINTS, MATCH1, MATCH2, type MatchScript, type TutorialPrompt } from '@/tutorial';
import type { BattleHandle } from '../battle';
import type { RunnerState, ShowStep } from '@/capsule';
import type { ShowRecord } from '../capsules/capsuleFlow';
import type { AppRoute } from '../controller';
import { createNarration, mayNarrate } from '../narration';
import * as directorModule from '../narration/director';
import { AFTER_MATCH, captionPlace, FIRST_EVOLVE_DELAY_MS, FIRST_LEGENDARY_DELAY_MS, firstLegendaryEver, momentFlag, NarrationDirector, PROMPT_MAX_DELAY_MS, SEQUENCE_GAP_MS, type CaptionView, type DirectorOptions } from '../narration/director';
import type { SessionStatus } from '../session';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

interface Rig {
  d: NarrationDirector;
  ctx: FakeContext;
  ducks: number[];
  save: Signal<SaveDoc | null>;
  route: Signal<AppRoute>;
  captions: string[];
  fetched: string[];
}

const flush = async (): Promise<void> => {
  for (let k = 0; k < 12; k++) await Promise.resolve();
};

function controllerFor(save: SaveDoc = fakeSaveDoc()) {
  const s = signal<SaveDoc | null>(save);
  const route = signal<AppRoute>({ id: 'title', battle: null });
  return { save: s, route, setSave: (next: SaveDoc) => void (s.value = next) };
}

function captionRecorder(captions: string[]): CaptionView {
  return { show: (text, place) => captions.push(`show:${place}:${text}`), hide: () => captions.push('hide') };
}

/** A page visibility the test flips (`hide`, `show`). */
function pageVisibility() {
  const subs = new Set<(hidden: boolean) => void>();
  return {
    subscribe: (cb: (hidden: boolean) => void) => (subs.add(cb), () => void subs.delete(cb)),
    hide: () => subs.forEach((cb) => cb(true)),
    show: () => subs.forEach((cb) => cb(false)),
  };
}

function rig(save: SaveDoc = fakeSaveDoc(), o: { i18n?: typeof i18n; visibility?: DirectorOptions['visibility']; failing?: (src: string) => boolean; controller?: ReturnType<typeof controllerFor> } = {}): Rig {
  const ctx = new FakeContext();
  ctx.state = 'running';
  const bus = ctx.createGain();
  const ducks: number[] = [];
  const captions: string[] = [];
  const fetched: string[] = [];
  const c = o.controller ?? controllerFor(save);
  const d = new NarrationDirector(directorOptions(c, { ctx, bus, ducks, captions, fetched, ...(o.failing ? { failing: o.failing } : {}) }, o));
  return { d, ctx, ducks, save: c.save, route: c.route, captions, fetched };
}

/** The director's options over a fake audio context (shared by `rig` and the stub tests that load it). */
function directorOptions(
  controller: DirectorOptions['controller'],
  a: { ctx: FakeContext; bus: unknown; ducks: number[]; captions: string[]; fetched: string[]; failing?: (src: string) => boolean },
  o: { i18n?: typeof i18n; visibility?: DirectorOptions['visibility'] } = {},
): DirectorOptions {
  return {
    services: { audio: {} as AudioService, i18n: o.i18n ?? i18n, content },
    controller,
    host: { voiceOut: () => ({ ctx: a.ctx.asAudioContext(), input: a.bus as AudioNode }), duck: (db) => a.ducks.push(db) },
    fetchFile: (src) => {
      a.fetched.push(src);
      return a.failing?.(src) ? Promise.reject(new Error('HTTP 404')) : Promise.resolve(new ArrayBuffer(8));
    },
    caption: captionRecorder(a.captions),
    visibility: o.visibility ?? null,
  };
}

function battle(o: { mode?: string; matchNumber?: number; script?: MatchScript | null; live?: boolean } = {}) {
  const prompt = signal<TutorialPrompt | null>(null);
  const status = signal<SessionStatus>('ready');
  const ticks = new Set<(events: readonly SimEvent[]) => void>();
  const b = {
    live: o.live ? {} : null,
    setup: { mode: o.mode ?? 'tutorial', matchNumber: o.matchNumber ?? 1, script: o.script === undefined ? MATCH1 : o.script },
    prompt,
    session: {
      status,
      mySide: 0,
      onTick: (cb: (events: readonly SimEvent[]) => void) => {
        ticks.add(cb);
        return () => ticks.delete(cb);
      },
    },
  } as unknown as BattleHandle;
  const show = (id: string, textKey: string, varKeys?: Record<string, string>): void => {
    prompt.value = { id, textKey, target: null, hand: null, kind: id.startsWith('hint.') ? 'hint' : 'beat', sinceTick: 0, ...(varKeys ? { varKeys } : {}) };
  };
  return { b, prompt, status, show, tick: (events: readonly SimEvent[]) => [...ticks].forEach((cb) => cb(events)) };
}

const kinds = (d: NarrationDirector): string[] => d.log().filter((e) => e.kind === 'start' || e.kind === 'end' || e.kind === 'skip').map((e) => `${e.kind}:${e.id.replace(/^en\//, '')}${e.kind === 'end' ? (e.detail?.startsWith('cut') ? ' cut' : '') : ''}`);

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('which lines are voiced', () => {
  it('every line the tutorial shows has a rendered line whose text is the current English string', () => {
    const r = rig();
    const keys = [
      ...MATCH1.beats.flatMap((b) => (b.textKey ? [b.textKey] : [])),
      ...MATCH2.beats.flatMap((b) => (b.textKey ? [b.textKey] : [])),
      ...ADAPTIVE_HINTS.filter((h) => !h.varKeys && h.id !== 'heaviesStopInfantry' && h.id !== 'turretShredsMelee').map((h) => h.textKey),
      'capsule.tapStarter',
      'avatar.ui.make',
      'tutorial.upgrade.title',
      'tutorial.upgrade.gain',
      'tutorial.upgrade.done',
      ...['army', 'ladder', 'ladderCampaign', 'campaign', 'capsules', 'modes', 'customize', 'progress', 'daily'].map((f) => `warPath.ui.unlock.${f}`),
      'narrator.firstEvolve',
      'narrator.firstVictory',
      'narrator.firstLegendary',
    ];
    expect(keys.filter((k) => r.d.lineId(k) === null)).toEqual([]);
    // the Anti-heavy hint names the card in your tray: every released Anti-heavy card has its line
    const antiHeavy = Object.values(content.units).filter((u) => u.group === 'antiArmor' && !u.hidden && u.released !== false);
    expect(antiHeavy.length).toBeGreaterThan(8);
    expect(antiHeavy.filter((u) => r.d.lineId('tutorial.hint.heaviesStopInfantry', { card: u.nameKey }) === null).map((u) => u.id)).toEqual([]);
    // the turret hint names a ranged card of your tray that outranges the turret: every card it can name has its line
    const outrangers = Object.values(content.units).filter(
      (u) =>
        u.tags.includes('ranged') &&
        u.group !== 'support' &&
        u.role !== 'support' &&
        !u.hidden &&
        u.released !== false &&
        Object.values(content.turrets).some((t) => t.age === u.age && t.attack.range < Math.max(0, ...u.attacks.map((a) => a.range))),
    );
    expect(outrangers.length).toBeGreaterThan(20);
    expect(outrangers.filter((u) => r.d.lineId('tutorial.hint.turretShredsMelee', { card: u.nameKey }) === null).map((u) => u.id)).toEqual([]);
  });

  it('every rendered line still says its string (a changed string must be rendered again)', () => {
    const stale = Object.entries(VOICE_LINES['en'] ?? {}).flatMap(([id, f]) => {
      const m = /^([^{]+)(?:\{(.+)\})?$/.exec(id)!;
      const vars = m[2] ? Object.fromEntries(m[2].split(',').map((kv) => kv.split('=') as [string, string])) : undefined;
      const said = i18n.t(m[1]!, vars ? Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, i18n.t(v)])) : undefined);
      return said === f.text ? [] : [`${id}: "${f.text}" but the string reads "${said}"`];
    });
    expect(stale).toEqual([]);
  });

  it('a string that no longer reads the rendered text, an unknown key or another language stays silent', () => {
    const changed = { ...i18n, t: (k: string, p?: Record<string, string | number>) => (k === 'tutorial.m1.evolve' ? 'Evolve now!' : i18n.t(k, p)) } as typeof i18n;
    expect(rig(fakeSaveDoc(), { i18n: changed }).d.lineId('tutorial.m1.evolve')).toBeNull();
    expect(rig().d.lineId('tutorial.m1.evolve')).toBe('en/tutorial.m1.evolve');
    expect(rig().d.lineId('ui.settings.audio')).toBeNull();
    const danish = { ...i18n, locale: 'da' } as typeof i18n;
    expect(rig(fakeSaveDoc(), { i18n: danish }).d.lineId('tutorial.m1.evolve')).toBeNull();
  });
});

describe('the tutorial prompt', () => {
  it('fetches the first two lines when the match is attached, and the next two as each prompt shows', async () => {
    const r = rig();
    const t = battle();
    r.d.attach(t.b);
    await flush();
    const src = (k: string): string => VOICE_LINES['en']![k]!.src;
    // the first two prompts' lines, and the first match's two moments (its first evolve, its first win)
    expect(r.fetched).toEqual([src('tutorial.m1.sendBonker'), src('tutorial.m1.killsEarnGold'), src('narrator.firstEvolve'), src('narrator.firstVictory')]);
    // the next two after it: "Kills earn gold" (in already) and the Pebbler's line
    t.show('m1.sendBonker', 'tutorial.m1.sendBonker');
    await flush();
    expect(r.fetched.slice(4)).toEqual([src('tutorial.m1.pebbler')]);
    t.show('m1.killsEarnGold', 'tutorial.m1.killsEarnGold');
    await flush();
    expect(r.fetched.slice(4)).toEqual([src('tutorial.m1.pebbler'), src('tutorial.m1.buildTurret')]);
  });

  it('plays the prompt’s line; the next prompt cuts it; a prompt that goes stops it; each prompt speaks once a match', async () => {
    const r = rig();
    const t = battle();
    r.d.attach(t.b);
    t.show('m1.sendBonker', 'tutorial.m1.sendBonker');
    await flush();
    expect(r.d.narrator.current).toBe('en/tutorial.m1.sendBonker');
    expect(r.ducks.length).toBeGreaterThan(0);
    t.prompt.value = null;
    expect(r.d.narrator.current).toBeNull();
    t.show('m1.killsEarnGold', 'tutorial.m1.killsEarnGold');
    await flush();
    t.show('m1.pebbler', 'tutorial.m1.pebbler');
    await flush();
    expect(r.d.narrator.current).toBe('en/tutorial.m1.pebbler');
    // the stall guard re-arms: its bubble shows again, its line does not
    t.show('m1.charge', 'tutorial.m1.charge');
    await flush();
    t.prompt.value = null;
    t.show('m1.charge', 'tutorial.m1.charge');
    await flush();
    expect(r.d.narrator.current).toBeNull();
    expect(kinds(r.d)).toEqual([
      'start:tutorial.m1.sendBonker',
      'end:tutorial.m1.sendBonker cut',
      'start:tutorial.m1.killsEarnGold',
      'end:tutorial.m1.killsEarnGold cut',
      'start:tutorial.m1.pebbler',
      'end:tutorial.m1.pebbler cut',
      'start:tutorial.m1.charge',
      'end:tutorial.m1.charge cut',
    ]);
  });

  it('a pause, the end and leaving the battle stop the line', async () => {
    const r = rig();
    const t = battle();
    r.d.attach(t.b);
    t.show('m1.sendBonker', 'tutorial.m1.sendBonker');
    await flush();
    t.status.value = 'paused';
    expect(r.d.narrator.current).toBeNull();
    t.status.value = 'running';
    t.show('m1.killsEarnGold', 'tutorial.m1.killsEarnGold');
    await flush();
    r.d.detach(t.b);
    expect(r.d.narrator.current).toBeNull();
    // detached: later prompts are not heard
    t.show('m1.pebbler', 'tutorial.m1.pebbler');
    await flush();
    expect(r.d.narrator.current).toBeNull();
  });

  it('leaving the battle lets go of the lines fetched ahead for it (nothing decoded stays behind)', async () => {
    const r = rig();
    const t = battle();
    r.d.attach(t.b);
    await flush();
    t.show('m1.sendBonker', 'tutorial.m1.sendBonker');
    await flush();
    // the line playing and the ones decoded ahead (the next prompts, the first win)
    expect(r.d.narrator.held.length).toBeGreaterThan(1);
    r.d.detach(t.b);
    expect(r.d.narrator.current).toBeNull();
    expect(r.d.narrator.held).toEqual([]);
  });

  it('voices a hint with its card (one line per Anti-heavy card)', async () => {
    const r = rig();
    const t = battle({ mode: 'ladder', matchNumber: 3, script: null });
    r.d.attach(t.b);
    t.show('hint.heaviesStopInfantry', 'tutorial.hint.heaviesStopInfantry', { card: 'card.pikeman.name' });
    await flush();
    expect(r.d.narrator.current).toBe('en/tutorial.hint.heaviesStopInfantry{card=card.pikeman.name}');
  });

  it('never narrates a live (online) match', async () => {
    const r = rig();
    const t = battle({ mode: 'ladder', matchNumber: 3, script: null, live: true });
    r.d.attach(t.b);
    t.show('hint.powerReady', 'tutorial.hint.powerReady');
    await flush();
    expect(r.d.narrator.current).toBeNull();
    expect(r.fetched).toEqual([]);
    expect(mayNarrate(t.b)).toBe(false);
  });

  it('a line that loads later than its prompt allows stays silent', async () => {
    const r = rig();
    let release: () => void = () => undefined;
    (r.d.narrator as unknown as { fetchFile: (s: string) => Promise<ArrayBuffer> }).fetchFile = () => new Promise((res) => (release = () => res(new ArrayBuffer(8))));
    const t = battle();
    r.d.attach(t.b);
    t.show('m1.evolve', 'tutorial.m1.evolve');
    vi.advanceTimersByTime(PROMPT_MAX_DELAY_MS + 100);
    release();
    await flush();
    expect(r.d.narrator.current).toBeNull();
  });
});

describe('moments', () => {
  it('the first evolve: after the age changes in the first match, once, with its subtitle over the battle', async () => {
    const r = rig();
    r.route.value = { id: 'battle', battle: null as unknown as BattleHandle };
    const t = battle();
    t.status.value = 'running';
    r.d.attach(t.b);
    t.tick([{ e: 'ageUp', side: 1, age: 'medieval' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
    await flush();
    expect(r.d.narrator.current).toBeNull();
    t.tick([{ e: 'ageUp', side: 0, age: 'medieval' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS - 10);
    await flush();
    expect(r.d.narrator.current).toBeNull();
    vi.advanceTimersByTime(20);
    await flush();
    expect(r.d.narrator.current).toBe('en/narrator.firstEvolve');
    expect(r.save.value!.flags[momentFlag('firstEvolve')]).toBe(true);
    expect(r.captions).toEqual(['show:battle:New age! The old spears go to the museum.']);
    r.ctx.advance(1.1);
    expect(r.captions).toEqual(['show:battle:New age! The old spears go to the museum.', 'hide']);
    t.tick([{ e: 'ageUp', side: 0, age: 'gunpowder' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
    await flush();
    expect(r.d.narrator.current).toBeNull();
  });

  it('the first evolve waits for a running battle, and is never said again on a profile that has it', async () => {
    const paused = rig();
    const t = battle();
    t.status.value = 'paused';
    paused.d.attach(t.b);
    t.tick([{ e: 'ageUp', side: 0, age: 'medieval' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
    await flush();
    expect(paused.d.narrator.current).toBeNull();
    const said = rig({ ...fakeSaveDoc(), flags: { [momentFlag('firstEvolve')]: true } });
    const t2 = battle();
    t2.status.value = 'running';
    said.d.attach(t2.b);
    t2.tick([{ e: 'ageUp', side: 0, age: 'medieval' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
    await flush();
    expect(said.d.narrator.current).toBeNull();
    // a later training match (matches played) has no first evolve either
    const veteran = rig({ ...fakeSaveDoc(), matchesPlayed: 4 });
    const t3 = battle();
    t3.status.value = 'running';
    veteran.d.attach(t3.b);
    t3.tick([{ e: 'ageUp', side: 0, age: 'medieval' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
    await flush();
    expect(veteran.d.narrator.current).toBeNull();
  });

  it('a pause or the end stops the first evolve’s line and its subtitle; nothing plays over the pause menu', async () => {
    for (const s of ['paused', 'ended'] as const) {
      const r = rig();
      const t = battle();
      t.status.value = 'running';
      r.route.value = { id: 'battle', battle: t.b };
      r.d.attach(t.b);
      t.tick([{ e: 'ageUp', side: 0, age: 'medieval' } as SimEvent]);
      vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
      await flush();
      expect(r.d.narrator.current).toBe('en/narrator.firstEvolve');
      t.status.value = s;
      expect(r.d.narrator.current, s).toBeNull();
      expect(r.captions, s).toEqual(['show:battle:New age! The old spears go to the museum.', 'hide']);
      // it does not come back with the battle
      t.status.value = 'running';
      vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS + 10);
      await flush();
      expect(r.d.narrator.current, s).toBeNull();
    }
    // a pause before its time cancels it
    const early = rig();
    const t = battle();
    t.status.value = 'running';
    early.d.attach(t.b);
    t.tick([{ e: 'ageUp', side: 0, age: 'medieval' } as SimEvent]);
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS / 2);
    t.status.value = 'paused';
    t.status.value = 'running';
    vi.advanceTimersByTime(FIRST_EVOLVE_DELAY_MS);
    await flush();
    expect(early.d.narrator.current).toBeNull();
    expect(early.captions).toEqual([]);
  });

  it('a subtitle goes above the tray in battle, into the action bar on a Result, bottom centre elsewhere', () => {
    expect(captionPlace('battle')).toBe('battle');
    expect(captionPlace('result')).toBe('result');
    expect(captionPlace('title')).toBe('screen');
  });

  it('a moment cancelled before its time, or switched off, says nothing and keeps its flag unset', async () => {
    const r = rig();
    const stop = r.d.moment('firstLegendary', 600);
    stop();
    vi.advanceTimersByTime(700);
    await flush();
    expect(r.d.narrator.current).toBeNull();
    expect(r.save.value!.flags[momentFlag('firstLegendary')]).toBeUndefined();
    const off = rig({ ...fakeSaveDoc(), settings: { ...fakeSaveDoc().settings, narrator: false } });
    off.d.moment('firstLegendary', 0);
    vi.advanceTimersByTime(10);
    await flush();
    expect(off.d.narrator.current).toBeNull();
    expect(off.save.value!.flags[momentFlag('firstLegendary')]).toBeUndefined();
  });
});

describe('screens and settings', () => {
  it('voice plays a screen’s line and its stop ends it; voiceAll plays lines in a row', async () => {
    const r = rig();
    const stop = r.d.voice('avatar.ui.make');
    await flush();
    expect(r.d.narrator.current).toBe('en/avatar.ui.make');
    stop();
    expect(r.d.narrator.current).toBeNull();
    const stopAll = r.d.voiceAll(['tutorial.upgrade.title', 'tutorial.upgrade.gain']);
    await flush();
    expect(r.d.narrator.current).toBe('en/tutorial.upgrade.title');
    r.ctx.advance(1.1);
    vi.advanceTimersByTime(300);
    await flush();
    expect(r.d.narrator.current).toBe('en/tutorial.upgrade.gain');
    stopAll();
    expect(r.d.narrator.current).toBeNull();
    expect(r.d.voice('ui.settings.audio')()).toBeUndefined();
  });

  it('voiceAll: a line that cannot play (its file failed) does not hold up the next one; a cut ends the row', async () => {
    const r = rig(fakeSaveDoc(), { failing: (src) => src.includes('tutorial.upgrade.title') });
    r.d.voiceAll(['tutorial.upgrade.title', 'tutorial.upgrade.gain']);
    await flush();
    vi.advanceTimersByTime(SEQUENCE_GAP_MS + 10);
    await flush();
    // the title was skipped: "+5% HP and damage" is still read
    expect(r.d.narrator.current).toBe('en/tutorial.upgrade.gain');
    expect(kinds(r.d)).toEqual(['skip:tutorial.upgrade.title', 'start:tutorial.upgrade.gain']);
    // cut (a hidden page, another line): the row is over, its next line never comes
    const c = rig();
    c.d.voiceAll(['tutorial.upgrade.title', 'tutorial.upgrade.gain']);
    await flush();
    c.d.narrator.stop();
    c.ctx.advance(3);
    vi.advanceTimersByTime(SEQUENCE_GAP_MS + 10);
    await flush();
    expect(c.d.narrator.current).toBeNull();
    expect(kinds(c.d)).toEqual(['start:tutorial.upgrade.title', 'end:tutorial.upgrade.title cut']);
  });

  it('a hidden page stops the line at once (no fade), and it does not play on when the page comes back', async () => {
    const page = pageVisibility();
    const r = rig(fakeSaveDoc(), { visibility: page });
    r.d.voice('warPath.ui.unlock.army');
    await flush();
    expect(r.d.narrator.current).toBe('en/warPath.ui.unlock.army');
    r.ctx.advance(0.4);
    page.hide();
    expect(r.d.narrator.current).toBeNull();
    expect(r.d.log().at(-2)).toMatchObject({ kind: 'stop', id: 'en/warPath.ui.unlock.army', detail: 'hidden' });
    const src = r.ctx.of(FakeBufferSource).find((s) => s.startedAt !== null && s.buffer && s.buffer.length > 1);
    expect(src?.stoppedAt).toBeCloseTo(r.ctx.currentTime, 6);
    page.show();
    await flush();
    expect(r.d.narrator.current).toBeNull();
    // a line still loading when the page hides never starts
    r.d.voice('avatar.ui.make');
    page.hide();
    await flush();
    expect(r.d.narrator.current).toBeNull();
    r.d.dispose();
  });

  it('Settings › Voices off stops the line at once and silences the rest', async () => {
    const r = rig();
    r.d.voice('avatar.ui.make');
    await flush();
    r.save.value = { ...r.save.value!, settings: { ...r.save.value!.settings, narrator: false } };
    expect(r.d.narrator.current).toBeNull();
    r.d.voice('avatar.ui.make');
    await flush();
    expect(r.d.narrator.current).toBeNull();
    r.save.value = { ...r.save.value!, settings: { ...r.save.value!.settings, narrator: true } };
    r.d.voice('avatar.ui.make');
    await flush();
    expect(r.d.narrator.current).toBe('en/avatar.ui.make');
  });

  it('after each onboarding match it fetches the lines of the steps that follow', async () => {
    const r = rig();
    r.d.afterMatch(1);
    await flush();
    expect(r.fetched).toEqual(AFTER_MATCH[1]!.map((k) => VOICE_LINES['en']![k]!.src));
  });
});

describe('the eager stub', () => {
  function stub(save: SaveDoc = fakeSaveDoc()) {
    const c = controllerFor(save);
    let loads = 0;
    const n = createNarration({
      services: { audio: {} as AudioService, i18n, content },
      controller: c,
      load: () => {
        loads += 1;
        return Promise.resolve(directorModule);
      },
    });
    return { n, c, loads: () => loads };
  }

  it('loads nothing on Home or in a battle no line can come in', async () => {
    const s = stub();
    s.c.route.value = { id: 'title', battle: null };
    const late = battle({ mode: 'ladder', matchNumber: 9, script: null });
    s.c.route.value = { id: 'battle', battle: late.b };
    await flush();
    expect(s.loads()).toBe(0);
    expect(s.n.log()).toBeNull();
    s.n.dispose();
  });

  it('loads the director for the onboarding match and attaches it', async () => {
    const s = stub();
    const t = battle();
    s.c.route.value = { id: 'battle', battle: t.b };
    await flush();
    expect(s.loads()).toBe(1);
    t.show('m1.sendBonker', 'tutorial.m1.sendBonker');
    expect(s.n.log()?.some((e) => e.kind === 'prompt' && e.id === 'm1.sendBonker')).toBe(true);
    s.n.dispose();
  });

  it('plays the first-victory moment on the Result of the first win only', async () => {
    const won = { ...fakeSaveDoc(), stats: { ...fakeSaveDoc().stats, wins: 1 } };
    const s = stub(won);
    const result = (n: number) =>
      ({ id: 'result', result: { setup: { mode: 'tutorial', matchNumber: n }, input: { outcome: { winner: 0 }, mySide: 0 } } }) as unknown as AppRoute;
    s.c.route.value = result(1);
    await flush();
    expect(s.n.log()?.some((e) => e.kind === 'moment' && e.id === 'firstVictory')).toBe(true);
    const veteran = stub({ ...fakeSaveDoc(), stats: { ...fakeSaveDoc().stats, wins: 7 } });
    veteran.c.route.value = result(3);
    await flush();
    expect(veteran.n.log()?.some((e) => e.kind === 'moment') ?? false).toBe(false);
    s.n.dispose();
    veteran.n.dispose();
  });

  /** The stub over a director that can play (a fake audio context), and that director once it loaded. */
  function playingStub(save: SaveDoc) {
    const c = controllerFor(save);
    const a = { ctx: new FakeContext(), bus: null as unknown, ducks: [] as number[], captions: [] as string[], fetched: [] as string[] };
    a.ctx.state = 'running';
    a.bus = a.ctx.createGain();
    let director: NarrationDirector | null = null;
    const n = createNarration({
      services: { audio: {} as AudioService, i18n, content },
      controller: c,
      load: () => Promise.resolve({ ...directorModule, createDirector: (o: DirectorOptions) => (director = directorModule.createDirector({ ...o, ...directorOptions(c, a) })) }),
    });
    return { n, c, captions: a.captions, current: () => director?.narrator.current ?? null };
  }
  const resultRoute = (n: number) => ({ id: 'result', result: { setup: { mode: 'tutorial', matchNumber: n }, input: { outcome: { winner: 0 }, mySide: 0 } } }) as unknown as AppRoute;
  const firstWin = (): SaveDoc => ({ ...fakeSaveDoc(), stats: { ...fakeSaveDoc().stats, wins: 1 } });

  it('the first win’s moment belongs to its Result: leaving it stops the line, or cancels it before it starts', async () => {
    const s = playingStub(firstWin());
    const won = resultRoute(1);
    s.c.route.value = won;
    await flush();
    vi.advanceTimersByTime(710);
    await flush();
    expect(s.current()).toBe('en/narrator.firstVictory');
    expect(s.captions).toEqual(['show:result:Victory! Somebody tell their General.']);
    // the same Result shown again (a new route object) does not stop it
    s.c.route.value = { ...(won as Extract<AppRoute, { id: 'result' }>) };
    expect(s.current()).toBe('en/narrator.firstVictory');
    // Next: the capsule show opens over Home, and the line stops with its subtitle
    s.c.route.value = { id: 'title', battle: null };
    expect(s.current()).toBeNull();
    expect(s.captions).toEqual(['show:result:Victory! Somebody tell their General.', 'hide']);
    s.n.dispose();
    // left before its time (Next at once): it never starts, and stays due (its flag unset)
    const quick = playingStub(firstWin());
    quick.c.route.value = resultRoute(1);
    await flush();
    vi.advanceTimersByTime(100);
    quick.c.route.value = { id: 'title', battle: null };
    vi.advanceTimersByTime(700);
    await flush();
    expect(quick.current()).toBeNull();
    expect(quick.captions).toEqual([]);
    expect(quick.c.save.value!.flags[momentFlag('firstVictory')]).toBeUndefined();
    quick.n.dispose();
  });

  /** Node's collector, switched on from here (this file runs in Node; the app's tsconfig has no Node types). */
  async function collector(): Promise<() => void> {
    const builtin = (name: string): Promise<unknown> => import(/* @vite-ignore */ `node:${name}`);
    const v8 = (await builtin('v8')) as { setFlagsFromString(flags: string): void };
    const vm = (await builtin('vm')) as { runInNewContext(code: string): unknown };
    v8.setFlagsFromString('--expose-gc');
    return vm.runInNewContext('gc') as () => void;
  }

  it('keeps no Result once the player has left it, so its finished battle can be collected', async () => {
    vi.useRealTimers();
    const gc = await collector();
    const s = stub(firstWin());
    // made in a function, so nothing here keeps it
    const ref = ((): WeakRef<object> => {
      const route = resultRoute(1);
      s.c.route.value = route;
      return new WeakRef((route as Extract<AppRoute, { id: 'result' }>).result);
    })();
    await new Promise((res) => setTimeout(res, 0));
    s.c.route.value = { id: 'title', battle: null };
    for (let k = 0; k < 3 && ref.deref(); k++) {
      await new Promise((res) => setTimeout(res, 0));
      gc();
    }
    expect(ref.deref()).toBeUndefined();
    s.n.dispose();
  });

  it('with the voices off a screen’s line loads nothing', async () => {
    const s = stub({ ...fakeSaveDoc(), settings: { ...fakeSaveDoc().settings, narrator: false } });
    s.n.voice('avatar.ui.make')();
    const t = battle();
    s.c.route.value = { id: 'battle', battle: t.b };
    await flush();
    expect(s.loads()).toBe(0);
    s.n.dispose();
  });

  it('the voices switched on in the middle of a battle: its next prompts are read', async () => {
    const save = fakeSaveDoc();
    const s = playingStub({ ...save, settings: { ...save.settings, narrator: false } });
    const t = battle();
    const set = (narrator: boolean): void => void (s.c.save.value = { ...s.c.save.value!, settings: { ...s.c.save.value!.settings, narrator } });
    s.c.route.value = { id: 'battle', battle: t.b };
    await flush();
    t.show('m1.sendBonker', 'tutorial.m1.sendBonker');
    await flush();
    expect(s.current()).toBeNull();
    set(true);
    await flush();
    t.show('m1.pebbler', 'tutorial.m1.pebbler');
    await flush();
    expect(s.current()).toBe('en/tutorial.m1.pebbler');
    // off again cuts it; on once more, the battle is not attached a second time (each prompt is logged once)
    set(false);
    expect(s.current()).toBeNull();
    set(true);
    await flush();
    t.show('m1.killsEarnGold', 'tutorial.m1.killsEarnGold');
    await flush();
    expect(s.n.log()?.filter((e) => e.kind === 'prompt' && e.id === 'm1.killsEarnGold')).toHaveLength(1);
    s.n.dispose();
  });
});

describe('the first Legendary', () => {
  const legendaries = Object.values(content.units).filter((u) => u.rarity === 'legendary').map((u) => u.id);
  const record = (cards: { card: string; isNew: boolean }[]) =>
    ({ kind: 'capsules', reveals: [{ capsule: { contents: { stacks: cards.map((c) => ({ ...c, rarity: 'legendary', copies: 1, foil: 'none', dust: 0 })) } } }] }) as unknown as ShowRecord;
  const owning = (ids: string[]): SaveDoc => ({ ...fakeSaveDoc(), collection: Object.fromEntries(ids.map((id) => [id, { level: 1, copies: 1, isNew: false, foil: 'none' as const }])) });

  it('is a player’s first when the show’s NEW Legendary is the only one owned', () => {
    const [a, b] = legendaries as [string, string];
    expect(firstLegendaryEver(owning(['bonker', a]), content, record([{ card: a, isNew: true }]))).toBe(true);
    // another Legendary was owned before: not the first
    expect(firstLegendaryEver(owning([a, b]), content, record([{ card: a, isNew: true }]))).toBe(false);
    // a copy of one already owned is not the first either
    expect(firstLegendaryEver(owning([a]), content, record([{ card: a, isNew: false }]))).toBe(false);
    expect(firstLegendaryEver(owning([a]), content, { kind: 'wardrobe' } as unknown as ShowRecord)).toBe(false);
  });

  it('a show says its first Legendary after the walkout’s drop, and its end cancels a line still to come', async () => {
    const [a] = legendaries as [string];
    const r = rig(owning([a]));
    const walkout = { kind: 'walkout', first: true } as unknown as ShowStep;
    const show = r.d.capsule(record([{ card: a, isNew: true }]), owning([a]));
    await flush();
    expect(r.fetched).toContain(VOICE_LINES['en']!['narrator.firstLegendary']!.src);
    show.cue({ atMs: 700, sound: 'rarity_legendary' }, walkout);
    show.cue({ atMs: 4000, sound: 'walkout_bass' }, walkout);
    vi.advanceTimersByTime(FIRST_LEGENDARY_DELAY_MS + 10);
    await flush();
    expect(r.d.narrator.current).toBe('en/narrator.firstLegendary');
    expect(r.captions).toEqual(['show:screen:A Legendary! Try not to look too smug.']);
    show.end();
    expect(r.d.narrator.current).toBeNull();
    // a second show: the flag is set, nothing more
    const again = r.d.capsule(record([{ card: a, isNew: true }]), owning([a]));
    again.cue({ atMs: 4000, sound: 'walkout_bass' }, walkout);
    vi.advanceTimersByTime(FIRST_LEGENDARY_DELAY_MS + 10);
    await flush();
    expect(r.d.narrator.current).toBeNull();
    // ended before the line's time: nothing plays
    const fresh = rig(owning([a]));
    const early = fresh.d.capsule(record([{ card: a, isNew: true }]), owning([a]));
    early.cue({ atMs: 4000, sound: 'walkout_bass' }, walkout);
    early.end();
    vi.advanceTimersByTime(FIRST_LEGENDARY_DELAY_MS + 10);
    await flush();
    expect(fresh.d.narrator.current).toBeNull();
  });

  it('a Starter Capsule says "Tap to crack it open" while it asks for the tap, once; the tap stops it', async () => {
    const r = rig();
    const scripted = { kind: 'capsules', reveals: [{ capsule: { scriptIndex: 1, contents: { stacks: [] } } }] } as unknown as ShowRecord;
    const show = r.d.capsule(scripted, fakeSaveDoc());
    const st = (prompt: 'tap' | null) => ({ index: 1, kind: 'strike', phase: 'run', prompt, canSkip: false, canFastForward: false, holding: false, opened: false }) as RunnerState;
    show.state(st(null));
    show.state(st('tap'));
    await flush();
    expect(r.d.narrator.current).toBe('en/capsule.tapStarter');
    show.state(st(null));
    expect(r.d.narrator.current).toBeNull();
    show.state(st('tap'));
    await flush();
    expect(r.d.narrator.current).toBeNull();
    // a capsule that is not a Starter Capsule asks "Tap on the beat", which has no line
    const plain = r.d.capsule({ kind: 'capsules', reveals: [{ capsule: { scriptIndex: null, contents: { stacks: [] } } }] } as unknown as ShowRecord, fakeSaveDoc());
    plain.state(st('tap'));
    await flush();
    expect(r.d.narrator.current).toBeNull();
  });
});

describe('the stub and a capsule show', () => {
  it('passes on the latest show state once the director is in (a tap prompt already up is heard)', async () => {
    const c = controllerFor();
    let release: (m: typeof directorModule) => void = () => undefined;
    const n = createNarration({ services: { audio: {} as AudioService, i18n, content }, controller: c, load: () => new Promise((res) => (release = res)) });
    const scripted = { kind: 'capsules', reveals: [{ capsule: { scriptIndex: 1, contents: { stacks: [] } } }] } as unknown as ShowRecord;
    const show = n.capsule(scripted, fakeSaveDoc());
    show.state({ index: 1, kind: 'strike', phase: 'run', prompt: 'tap', canSkip: false, canFastForward: false, holding: false, opened: false } as RunnerState);
    expect(n.log()).toBeNull();
    release(directorModule);
    await flush();
    expect(n.log()?.some((e) => e.kind === 'voice' && e.id === 'capsule.tapStarter')).toBe(true);
    show.end();
    n.dispose();
  });
});

describe('one voice names a moment: the announcer stands down for the narrator (P7, review r1 ruling 8)', () => {
  /** An audio service with only the announcer's stand-down, counting the holds per line. */
  function holdingAudio() {
    const held = new Map<string, number>();
    const audio = {
      holdAnnouncer: (line: string) => {
        held.set(line, (held.get(line) ?? 0) + 1);
        let on = true;
        return () => {
          if (!on) return;
          on = false;
          const n = (held.get(line) ?? 1) - 1;
          if (n > 0) held.set(line, n);
          else held.delete(line);
        };
      },
    } as unknown as AudioService;
    return { audio, held };
  }
  const legendaries = Object.values(content.units).filter((u) => u.rarity === 'legendary').map((u) => u.id);
  const record = (cards: { card: string; isNew: boolean }[]) =>
    ({ kind: 'capsules', reveals: [{ capsule: { scriptIndex: null, contents: { stacks: cards.map((c) => ({ ...c, rarity: 'legendary', copies: 1, foil: 'none', dust: 0 })) } } }] }) as unknown as ShowRecord;
  const owning = (ids: string[], o: Partial<SaveDoc> = {}): SaveDoc => ({ ...fakeSaveDoc(), collection: Object.fromEntries(ids.map((id) => [id, { level: 1, copies: 1, isNew: false, foil: 'none' as const }])), ...o });

  it('holds "victory" through the battle and Result that may be the first win, and lets go after', async () => {
    const { audio, held } = holdingAudio();
    const c = controllerFor(fakeSaveDoc());
    expect(fakeSaveDoc().stats.wins).toBe(0);
    const n = createNarration({ services: { audio, i18n, content }, controller: c, load: () => Promise.resolve(directorModule) });
    const late = battle({ mode: 'ladder', matchNumber: 9, script: null });
    c.route.value = { id: 'battle', battle: late.b };
    expect(held.get('victory')).toBe(1);
    c.route.value = { id: 'result', result: { setup: { mode: 'ladder', matchNumber: 9 }, input: { outcome: { winner: 1 }, mySide: 0 } } } as unknown as AppRoute;
    expect(held.get('victory')).toBe(1);
    c.route.value = { id: 'title', battle: null };
    expect(held.size).toBe(0);
    // a battle straight after another lets go of the first one's hold (one holder at a time)
    c.route.value = { id: 'battle', battle: battle({ mode: 'ladder', script: null }).b };
    c.route.value = { id: 'battle', battle: battle({ mode: 'ladder', script: null }).b };
    expect(held.get('victory')).toBe(1);
    n.dispose();
    expect(held.size).toBe(0);
  });

  it('does not hold "victory" once the first win is behind the player', () => {
    for (const save of [{ ...fakeSaveDoc(), stats: { ...fakeSaveDoc().stats, wins: 1 } }, { ...fakeSaveDoc(), flags: { [momentFlag('firstVictory')]: true } }]) {
      const { audio, held } = holdingAudio();
      const c = controllerFor(save);
      const n = createNarration({ services: { audio, i18n, content }, controller: c, load: () => Promise.resolve(directorModule) });
      c.route.value = { id: 'battle', battle: battle({ mode: 'ladder', script: null }).b };
      expect(held.size).toBe(0);
      n.dispose();
    }
  });

  it('holds "victory" over a first win with the voices off too: switched on mid-battle, the narrator alone names it', async () => {
    const { audio, held } = holdingAudio();
    const c = controllerFor({ ...fakeSaveDoc(), settings: { ...fakeSaveDoc().settings, narrator: false } });
    const n = createNarration({ services: { audio, i18n, content }, controller: c, load: () => Promise.resolve(directorModule) });
    c.route.value = { id: 'battle', battle: battle({ mode: 'ladder', matchNumber: 9, script: null }).b };
    expect(held.get('victory')).toBe(1);
    c.save.value = { ...c.save.value!, settings: { ...c.save.value!.settings, narrator: true } };
    expect(held.get('victory')).toBe(1);
    c.route.value = { id: 'title', battle: null };
    expect(held.size).toBe(0);
    n.dispose();
  });

  it('holds "legendary" through a show whose NEW Legendary is the player\'s first, until the show ends', () => {
    const [a, b] = legendaries as [string, string];
    const { audio, held } = holdingAudio();
    const c = controllerFor(owning([a]));
    const n = createNarration({ services: { audio, i18n, content }, controller: c, load: () => Promise.resolve(directorModule) });
    const show = n.capsule(record([{ card: a, isNew: true }]), owning([a]));
    expect(held.get('legendary')).toBe(1);
    show.end();
    expect(held.size).toBe(0);
    // not the first Legendary, said already, or a copy: the announcer says it. With the voices off nobody does, and
    // nothing is held: the show does not bring the narrator in (Settings cannot be opened during it)
    for (const [rec, save] of [
      [record([{ card: a, isNew: true }]), owning([a, b])],
      [record([{ card: a, isNew: true }]), owning([a], { flags: { [momentFlag('firstLegendary')]: true } })],
      [record([{ card: a, isNew: false }]), owning([a])],
      [record([{ card: a, isNew: true }]), owning([a], { settings: { ...fakeSaveDoc().settings, narrator: false } })],
    ] as const) {
      const other = n.capsule(rec, save);
      expect(held.size).toBe(0);
      other.end();
    }
    n.dispose();
  });
});
