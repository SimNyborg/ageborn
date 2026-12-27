/**
 * The simplified summary (owner item 61, 2026-12-27: "not so many buttons in this menu, it is too complicated"):
 * the tiles carry no buttons or action pills (no Equip now, no Equipped, no UPGRADE READY), a full copies bar says
 * "this card can level up" with its colour and a small up arrow, a card's tile is itself the way to its card detail
 * when the app offers it, and the row under the grid holds exactly one primary and at most one quiet button.
 */
import type { ArtProvider } from '@/contracts';
import { i18n } from '@/i18n';
import { render, type ComponentChildren } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeEvent, installDom, keydown, text, type FakeElement } from '../../ui/screens/test/dom';
import {
  barFull,
  noteTapSpot,
  pressInRun,
  SUMMARY_ARM_MS,
  summaryBack,
  SummaryPanel,
  TAP_RUN_AIM_MS,
  TAP_RUN_CEILING_MS,
  TAP_RUN_MASH_MS,
  TAP_RUN_MAX_MS,
  TAP_RUN_MIN_MS,
  TAP_RUN_SPOT_PX,
  tapRunDistance,
  tapRunOf,
  tileArmMs,
  type SummaryActions,
  type TapRun,
  type TapSpot,
} from '../summary';
import { buildSummary, revealCards } from '../summaryModel';
import type { CardProgress } from '../types';
import { reveal, stack, testCatalog } from './fixtures';

const catalog = testCatalog();
const art = { portrait: () => Promise.resolve('') } as unknown as ArtProvider;

/** A capsule with a NEW card whose bar is full, an owned card half way, and a bonus skin (its target is Bonker). */
function model() {
  const r = reveal({
    tier: 'silver',
    id: 'c1',
    stacks: [stack('tuskback', 'common', { copies: 4, isNew: true }), stack('pebbler', 'common', { copies: 2 })],
    skin: 'pumpkin_head',
  });
  const progress = (card: string): CardProgress | null =>
    card === 'tuskback' ? { level: 1, before: 0, after: 4, need: 2 } : card === 'pebbler' ? { level: 2, before: 1, after: 3, need: 6 } : null;
  return buildSummary([r], revealCards([r], catalog), progress);
}

let container: FakeElement;
beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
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
const panel = (actions: SummaryActions, tapRun?: TapRun | null) => (
  <SummaryPanel model={model()} art={art} i18n={i18n} catalog={catalog} title="Silver Capsule" actions={actions} tapRun={tapRun} />
);
const tile = (card: string) => container.querySelector(`[data-testid="capsule-summary-item"][data-card="${card}"]`)!;
const actionButtons = () => container.querySelectorAll('button').filter((b) => b.getAttribute('data-testid') !== 'capsule-summary-item');

describe('the capsule summary, simplified (item 61)', () => {
  it('puts no buttons or action pills on the tiles: no Equip now, no Equipped, no UPGRADE READY', () => {
    show(panel({ onDone: () => undefined, pendingCount: 2, onOpenNext: () => undefined }));
    const grid = container.querySelector('[data-testid="capsule-summary"]')!;
    expect(text(grid)).not.toContain('Equip now');
    expect(text(grid)).not.toContain('Equipped');
    expect(text(grid)).not.toContain(i18n.t('capsule.upgradeReady'));
    expect(container.querySelectorAll('[data-testid="capsule-equip"]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-testid="capsule-equipped"]')).toHaveLength(0);
    // what the reveal is about stays: NEW, the count and the copies bar
    expect(text(tile('tuskback'))).toContain(i18n.t('capsule.new'));
    expect(text(tile('tuskback'))).toContain('×4');
    expect(text(tile('tuskback'))).toContain('2/2');
    expect(text(tile('pebbler'))).toContain('3/6');
  });

  it('says a card can level up with its bar alone: full, in the ready colour, with an up arrow once upgrades are taught', () => {
    show(panel({ onDone: () => undefined }));
    const ready = tile('tuskback').querySelector('[data-testid="capsule-ready"]');
    expect(ready).not.toBeNull();
    expect(ready!.getAttribute('role')).toBe('img');
    expect(ready!.getAttribute('aria-label')).toBe(i18n.t('ui.card.upgradeReady'));
    expect(tile('pebbler').querySelector('[data-testid="capsule-ready"]')).toBeNull();
    // before the onboarding's forced upgrade has taught upgrades (2.6): the bar is full, but no arrow yet
    show(panel({ onDone: () => undefined, upgradesTaught: false }));
    expect(container.querySelectorAll('[data-testid="capsule-ready"]')).toHaveLength(0);
  });

  it('knows a full bar: copies enough for the next level, never at max level', () => {
    expect(barFull({ progress: { level: 1, before: 0, after: 4, need: 2 }, upgradeReady: true })).toBe(true);
    expect(barFull({ progress: { level: 1, before: 0, after: 2, need: 2 }, upgradeReady: false })).toBe(true);
    expect(barFull({ progress: { level: 2, before: 1, after: 3, need: 6 }, upgradeReady: false })).toBe(false);
    expect(barFull({ progress: { level: 10, before: 0, after: 0, need: null }, upgradeReady: false })).toBe(false);
    expect(barFull({ progress: null, upgradeReady: false })).toBe(false);
  });

  it('makes a card tile the way to its card detail when the app offers it; a skin tile stays a picture', () => {
    const opened: string[] = [];
    show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }));
    expect(tile('tuskback').tagName.toLowerCase()).toBe('button');
    expect(tile('tuskback').getAttribute('type')).toBe('button');
    // a screen reader hears what the tile is and that it opens the card, not a run-on of its tags
    expect(tile('tuskback').getAttribute('aria-label')).toBe('Tuskback, new, copies 2 of 2, upgrade ready. Open card');
    expect(tile('pebbler').getAttribute('aria-label')).toBe('Pebbler, copies 3 of 6. Open card');
    act(() => {
      vi.advanceTimersByTime(tileArmMs(2));
    });
    act(() => tile('pebbler').click()); // a keyboard click: no press to check
    expect(opened).toEqual(['pebbler']);
    const skin = container.querySelectorAll('[data-testid="capsule-summary-item"]').find((el) => text(el).includes(i18n.t('capsule.skinStamp')));
    expect(skin).toBeDefined();
    expect(skin!.tagName.toLowerCase()).toBe('div');
    // without the app's way to a card (onboarding, tests) every tile is a picture
    show(panel({ onDone: () => undefined }));
    expect(tile('tuskback').tagName.toLowerCase()).toBe('div');
  });

  it('ignores the tap that hurried the show: a tile opens its card only once it has landed (review F1)', () => {
    const opened: string[] = [];
    show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }));
    const click = (el: FakeElement, detail: number): void => {
      act(() => {
        el.dispatchEvent(Object.assign(new FakeEvent('click'), { detail }));
      });
    };
    const press = (el: FakeElement): void => {
      act(() => {
        el.dispatchEvent(new FakeEvent('pointerdown'));
      });
    };
    // a tile's place in the grid sets when it lands (rarest first: the skin, then Tuskback, then Pebbler)
    const at = (card: string): number => tileArmMs(container.querySelectorAll('[data-testid="capsule-summary-item"]').indexOf(tile(card)));
    expect(at('pebbler')).toBeGreaterThan(at('tuskback'));
    // right after mount: still flying in, so the tile lets taps through and a click does nothing
    expect(tile('tuskback').getAttribute('data-armed')).toBe('false');
    expect(tile('tuskback').getAttribute('class')).toContain('itemWait');
    press(tile('tuskback'));
    click(tile('tuskback'), 1);
    act(() => tile('tuskback').click());
    act(() => {
      vi.advanceTimersByTime(at('tuskback') - 1);
    });
    click(tile('tuskback'), 1);
    expect(opened).toEqual([]);
    expect(tile('pebbler').getAttribute('data-armed')).toBe('false');
    // landed: armed, but a click whose press began before (on the panel, while the tile was inert) still does nothing
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(tile('tuskback').getAttribute('data-armed')).toBe('true');
    expect(tile('tuskback').getAttribute('class')).not.toContain('itemWait');
    click(tile('tuskback'), 1);
    expect(opened).toEqual([]);
    // a fresh tap on the landed tile opens it; so does the keyboard (a click with no press)
    press(tile('tuskback'));
    click(tile('tuskback'), 1);
    expect(opened).toEqual(['tuskback']);
    act(() => {
      vi.advanceTimersByTime(at('pebbler') - at('tuskback'));
    });
    act(() => tile('pebbler').click());
    expect(opened).toEqual(['tuskback', 'pebbler']);
  });

  it('reads the run of taps the summary comes up in at the player\'s own pace (review F1)', () => {
    const A = { x: 150, y: 230 };
    const B = { x: 650, y: 230 };
    // a mash: taps 200 ms apart, the last 100 ms ago, where they landed (two thumbs taking turns: both places)
    expect(tapRunOf([1000, 1200, 1400, 1600], 1700, [B, A, B])).toEqual({ agoMs: 100, windowMs: TAP_RUN_MIN_MS, spots: [B, A, B] });
    // one tap per card, 600 ms apart: the run lasts until a pause of half a beat more (keys: no places)
    expect(tapRunOf([0, 600, 1200, 1800], 1900)).toEqual({ agoMs: 100, windowMs: 900, spots: [] });
    // slow taps 900 ms apart: as patient as it gets, no more
    expect(tapRunOf([0, 900, 1800, 2700], 2750)).toEqual({ agoMs: 50, windowMs: TAP_RUN_MAX_MS, spots: [] });
    // one press only: the plain window
    expect(tapRunOf([5000], 5100)).toEqual({ agoMs: 100, windowMs: TAP_RUN_MIN_MS, spots: [] });
    // a pause before the summary, never pressed, or a long gap: no run
    expect(tapRunOf([1000, 1200, 1400], 1400 + TAP_RUN_MIN_MS)).toBeNull();
    expect(tapRunOf([], 100)).toBeNull();
    expect(tapRunOf([0, 3000], 3100)).toEqual({ agoMs: 100, windowMs: TAP_RUN_MIN_MS, spots: [] });
  });

  it('knows where the run\'s last taps landed: up to three, keys add none, a pause cuts off what came before (review F4)', () => {
    const A = { x: 150, y: 230 };
    const B = { x: 650, y: 230 };
    const C = { x: 400, y: 330 };
    // the places line up with the presses from the newest back; only the last three count
    expect(tapRunOf([0, 200, 400, 600], 650, [A, B, A, B])!.spots).toEqual([B, A, B]);
    // a key in the run adds no place
    expect(tapRunOf([0, 200, 400, 600], 650, [A, null, B])!.spots).toEqual([A, B]);
    expect(tapRunOf([0, 200, 400, 600], 650, [null, null, null])!.spots).toEqual([]);
    // presses before a pause longer than a run allows are not the run's, nor are their places
    expect(tapRunOf([0, 2000, 2200], 2250, [A, B, C])!.spots).toEqual([B, C]);
    expect(tapRunOf([0, 1000, 3000], 3050, [A, B, C])!.spots).toEqual([C]);
    // the distance of a press is to the nearest of them; a key, or a run of keys, has none
    expect(tapRunDistance([A, B], 640, 230)).toBe(10);
    expect(tapRunDistance([A, B], 160, 230)).toBe(10);
    expect(tapRunDistance([A, B], 400, 230)).toBe(250);
    expect(tapRunDistance([A, B], null, null)).toBeNull();
    expect(tapRunDistance([], 400, 230)).toBeNull();
  });

  it('keeps where the stage\'s last three presses landed, one per thumb, a key as none (review F4)', () => {
    const L = { x: 150, y: 230 };
    const R = { x: 650, y: 230 };
    /** What the stage keeps after these presses (`noteTapSpot` is its bookkeeping): a place per tap, null per key. */
    const noted = (...presses: (TapSpot | null)[]) => presses.reduce<(TapSpot | null)[]>((spots, at) => noteTapSpot(spots, at), []);
    // two thumbs taking turns: the last three, so both thumbs count
    expect(noted(L)).toEqual([L]);
    expect(noted(L, R, L, R)).toEqual([R, L, R]);
    // a key keeps its own slot, in step with the presses
    expect(noted(L, null, R)).toEqual([L, null, R]);
    expect(noted(L, R, null)).toEqual([L, R, null]);
    // the record it was given is left as it was
    const before = [L, R];
    noteTapSpot(before, L);
    expect(before).toEqual([L, R]);
    // fed to the summary's run: both thumbs are its places
    expect(tapRunOf([0, 150, 300, 450], 500, noted(L, R, L, R))!.spots).toEqual([R, L, R]);
    // and a key matches its own press: after a pause only the right thumb's tap and the key are the run's
    expect(tapRunOf([0, 2000, 2150], 2200, noted(L, R, null))!.spots).toEqual([R]);
  });

  it('tells a press of the run from the player\'s own: aimed, after the ceiling, but never a mash (review F2, F4)', () => {
    const at = (sinceMs: number, gapMs: number, movedPx: number | null) => pressInRun({ sinceMs, gapMs, movedPx });
    // the first moment: always the run, even far from the show's spots
    expect(at(TAP_RUN_AIM_MS - 1, 900, 200)).toBe(true);
    // a mash stays the run wherever it lands (two thumbs taking turns land far apart), however long it goes on
    expect(at(TAP_RUN_AIM_MS, TAP_RUN_MASH_MS - 1, 500)).toBe(true);
    expect(at(10_000, TAP_RUN_MASH_MS - 1, 500)).toBe(true);
    // aimed: away from every place the show's taps landed, at any pace slower than a mash
    expect(at(TAP_RUN_AIM_MS, TAP_RUN_MASH_MS, TAP_RUN_SPOT_PX + 1)).toBe(false);
    expect(at(TAP_RUN_AIM_MS, 900, TAP_RUN_SPOT_PX + 1)).toBe(false);
    // on one of those places: a mash stays the run however long; a slower pace until the ceiling
    expect(at(10_000, TAP_RUN_MASH_MS - 1, 0)).toBe(true);
    expect(at(TAP_RUN_CEILING_MS - 1, 900, TAP_RUN_SPOT_PX)).toBe(true);
    expect(at(TAP_RUN_CEILING_MS, 900, TAP_RUN_SPOT_PX)).toBe(false);
    // a key (no place): the same by its pace
    expect(at(1000, 600, null)).toBe(true);
    expect(at(TAP_RUN_CEILING_MS, 600, null)).toBe(false);
    expect(at(TAP_RUN_CEILING_MS * 3, 250, null)).toBe(true);
  });

  describe('the run of taps that hurried the show (review F1, F2)', () => {
    const SPOT = { x: 400, y: 200 };
    const wait = (ms: number): void => {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    };
    const wrap = () => container.querySelector('[data-testid="capsule-summary"]')!;
    /** A tap: the press at `at` (the show's spot unless aimed), then the click, as a finger makes them. */
    const tapOn = (el: () => FakeElement, at: { x: number; y: number } = SPOT): void => {
      act(() => {
        el().dispatchEvent(Object.assign(new FakeEvent('pointerdown'), { clientX: at.x, clientY: at.y }));
      });
      act(() => {
        el().dispatchEvent(Object.assign(new FakeEvent('click'), { detail: 1 }));
      });
    };
    const grid = () => container.querySelector('[data-testid="capsule-summary"] [role="dialog"]')!;
    /** The summary, up 50 ms after the last of the show's taps at SPOT, `pace` ms apart. */
    const up = (opened: string[], pace: number): void => {
      show(null);
      opened.length = 0;
      show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }, tapRunOf([0, pace, pace * 2, pace * 3], pace * 3 + 50, [SPOT, SPOT, SPOT])));
    };

    it('after a 900 ms run, a tile tapped every second opens: at once when aimed, by the ceiling on the show\'s own spot', () => {
      const opened: string[] = [];
      const other = { x: SPOT.x + 120, y: SPOT.y };
      // aimed: the first tap on the tile, 0.94 s after the last show tap, opens it
      up(opened, 900);
      expect(wrap().getAttribute('data-calm')).toBe('false');
      wait(890);
      tapOn(() => tile('tuskback'), other);
      expect(opened).toEqual(['tuskback']);
      // the show's own spot (the tile lay under the taps that hurried the show): its first tap after the ceiling opens it
      up(opened, 900);
      let taps = 0;
      wait(890);
      for (let t = 890; opened.length === 0 && t < 10_000; t += 1000) {
        tapOn(() => tile('tuskback'));
        taps++;
        if (opened.length === 0) wait(1000);
      }
      expect(opened).toEqual(['tuskback']);
      // the taps before the ceiling kept the run's rhythm on its spot; the first one past it opened the card
      expect(890 + (taps - 1) * 1000).toBeGreaterThanOrEqual(TAP_RUN_CEILING_MS);
      expect(890 + (taps - 1) * 1000).toBeLessThan(TAP_RUN_CEILING_MS + 1000);
    });

    it('keeps the tiles asleep through a mash however long it goes on, and through the run\'s rhythm until the ceiling', () => {
      const opened: string[] = [];
      // a mash on the show's spot, well past every landing and the ceiling: the tiles sleep, a tap does nothing
      up(opened, 200);
      for (let ms = 0; ms < 4000; ms += 200) {
        tapOn(() => tile('tuskback'));
        wait(200);
      }
      expect(wrap().getAttribute('data-calm')).toBe('false');
      expect(tile('tuskback').getAttribute('data-armed')).toBe('false');
      expect(opened).toEqual([]);
      // the mash pauses: the tiles wake (a press on the panel's empty space wakes nothing by itself)
      wait(TAP_RUN_MIN_MS - 200);
      expect(wrap().getAttribute('data-calm')).toBe('true');
      expect(tile('tuskback').getAttribute('data-armed')).toBe('true');
      tapOn(() => tile('tuskback'));
      expect(opened).toEqual(['tuskback']);

      // the show's rhythm (600 ms) on its spot, on the panel: the run until the ceiling, then the next press wakes the tiles
      up(opened, 600);
      let t = 0;
      for (; t < TAP_RUN_CEILING_MS; t += 600) {
        tapOn(grid);
        wait(600);
      }
      expect(wrap().getAttribute('data-calm')).toBe('false');
      tapOn(grid);
      expect(wrap().getAttribute('data-calm')).toBe('true');
      expect(opened).toEqual([]);

      // a tap aimed at a tile in the first moment is still the run (it hurried the show onto a tile in flight)
      up(opened, 900);
      wait(TAP_RUN_AIM_MS - 100);
      tapOn(() => tile('tuskback'), { x: SPOT.x + 200, y: SPOT.y });
      expect(opened).toEqual([]);
      expect(wrap().getAttribute('data-calm')).toBe('false');
      // no run (a Skip, a pause first): the tiles wake as they land
      show(null);
      show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }, null));
      expect(wrap().getAttribute('data-calm')).toBe('true');
    });

    // Two thumbs taking turns, about 500 px apart (review F4): the show's last taps landed under both.
    const L = { x: 150, y: 230 };
    const R = { x: 650, y: 230 };
    /** The summary, up 50 ms after a show tapped by two thumbs taking turns every `pace` ms (left, right, left, right). */
    const upTwo = (opened: string[], pace: number, calls: string[] = []): void => {
      show(null);
      opened.length = 0;
      calls.length = 0;
      show(
        panel(
          { onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next'), onOpenCard: (c) => opened.push(c) },
          tapRunOf([0, pace, pace * 2, pace * 3], pace * 3 + 50, [R, L, R]),
        ),
      );
    };
    /** The thumbs go on taking turns every `pace` ms for `forMs`, on the tiles under them; the left thumb is next. */
    const thumbs = (pace: number, fromMs: number, forMs: number): void => {
      wait(fromMs);
      for (let t = 0, i = 0; t < forMs; t += pace, i++) {
        tapOn(() => tile(i % 2 === 0 ? 'tuskback' : 'pebbler'), i % 2 === 0 ? L : R);
        wait(pace);
      }
    };

    it('keeps two thumbs mashing asleep however far apart they land; a pause or an aimed tap then opens a card (review F4)', () => {
      const opened: string[] = [];
      // every 150 ms, through the show and 2 s into the summary, on the tiles: no card
      upTwo(opened, 150);
      thumbs(150, 100, 2000);
      expect(tile('tuskback').getAttribute('data-armed')).toBe('false');
      expect(wrap().getAttribute('data-calm')).toBe('false');
      expect(opened).toEqual([]);
      // the thumbs pause: the tiles wake, and the next tap opens the card under it
      wait(TAP_RUN_MIN_MS);
      expect(wrap().getAttribute('data-calm')).toBe('true');
      tapOn(() => tile('pebbler'), R);
      expect(opened).toEqual(['pebbler']);
      // or, before the run's pause has run out, a tap aimed away from both thumbs opens its card at once
      upTwo(opened, 150);
      thumbs(150, 100, 2000);
      wait(TAP_RUN_MASH_MS + 10 - 150);
      expect(wrap().getAttribute('data-calm')).toBe('false');
      tapOn(() => tile('tuskback'), { x: 400, y: 330 });
      expect(opened).toEqual(['tuskback']);
      // the pace decides before the place: even when the show's last taps all came from the right thumb, the left one's
      // taps at mash pace, far from every place the run knows, stay the run
      show(null);
      opened.length = 0;
      show(panel({ onDone: () => undefined, onOpenCard: (c) => opened.push(c) }, tapRunOf([0, 150, 300, 450], 500, [R, R, R])));
      thumbs(150, 100, 2000);
      expect(wrap().getAttribute('data-calm')).toBe('false');
      expect(opened).toEqual([]);
    });

    it('keeps a press under either thumb the run until the ceiling when they take turns slower than a mash (review F4)', () => {
      const opened: string[] = [];
      // each thumb once a second, so a press every 500 ms: the run's window is 750 ms, and each press is 500 ms after
      // the last, under the other thumb (far from the last tap's place, on the one before)
      upTwo(opened, 500);
      let t = 450;
      wait(t);
      for (let i = 0; t < TAP_RUN_CEILING_MS; i++, t += 500) {
        tapOn(() => tile(i % 2 === 0 ? 'tuskback' : 'pebbler'), i % 2 === 0 ? L : R);
        expect(opened).toEqual([]);
        wait(500);
      }
      expect(wrap().getAttribute('data-calm')).toBe('false');
      // past the ceiling the next press under a thumb is the player's own
      tapOn(() => tile('pebbler'), R);
      expect(opened).toEqual(['pebbler']);
    });

    it('gives the buttons the same gate: a carry-over tap never presses Open next or Done (review P1)', () => {
      const opened: string[] = [];
      const calls: string[] = [];
      const next = () => container.querySelector('[data-testid="capsule-open-next"]')!;
      const done = () => container.querySelector('[data-testid="capsule-done"]')!;
      // a mash on the place where Open next sits (one thumb, every 150 ms), 2 s into the summary: nothing pressed
      show(null);
      show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }, tapRunOf([0, 150, 300, 450], 500, [SPOT, SPOT, SPOT])));
      wait(100);
      for (let ms = 0; ms < 2000; ms += 150) {
        tapOn(next);
        wait(150);
      }
      expect(calls).toEqual([]);
      // the taps pause: the next tap on Open next presses it
      wait(TAP_RUN_MIN_MS);
      tapOn(next);
      expect(calls).toEqual(['next']);

      // two thumbs mashing on the buttons' places (Done under the left one, Open next under the right): nothing pressed
      upTwo(opened, 150, calls);
      wait(100);
      for (let t = 0, i = 0; t < 2000; t += 150, i++) {
        tapOn(i % 2 === 0 ? done : next, i % 2 === 0 ? L : R);
        wait(150);
      }
      expect(calls).toEqual([]);
      // a click whose press began elsewhere (on the panel, in the run) does nothing either
      act(() => {
        wrap().dispatchEvent(Object.assign(new FakeEvent('pointerdown'), { clientX: L.x, clientY: L.y }));
      });
      act(() => {
        done().dispatchEvent(Object.assign(new FakeEvent('click'), { detail: 1 }));
      });
      expect(calls).toEqual([]);
      // nor a click from the keyboard while the run goes on (the panel's Enter has the same gate)
      act(() => done().click());
      expect(calls).toEqual([]);
      // once the run has paused, the keyboard's click presses the button
      wait(TAP_RUN_MIN_MS);
      act(() => done().click());
      expect(calls).toEqual(['done']);

      // from a Result: a mash on Home (the quiet button) presses nothing, nor a keyboard click on it in the run; one tap
      // after the pause presses Home once
      const alt = () => container.querySelector('[data-testid="capsule-alt"]')!;
      show(null);
      calls.length = 0;
      show(panel({ onDone: () => calls.push('path'), doneLabel: 'Next battle', altLabel: 'Home', onAlt: () => calls.push('home') }, tapRunOf([0, 150, 300, 450], 500, [SPOT, SPOT, SPOT])));
      expect(text(alt())).toBe('Home');
      wait(100);
      for (let ms = 0; ms < 2000; ms += 150) {
        tapOn(alt);
        wait(150);
      }
      act(() => alt().click());
      expect(calls).toEqual([]);
      wait(TAP_RUN_MIN_MS);
      tapOn(alt);
      expect(calls).toEqual(['home']);
    });

    it('presses a button the player looked for at once: aimed away from the show\'s taps, it is never slowed (review P1)', () => {
      const calls: string[] = [];
      const done = () => container.querySelector('[data-testid="capsule-done"]')!;
      const far = { x: SPOT.x + 300, y: SPOT.y + 120 };
      const slowRun = () => {
        show(null);
        calls.length = 0;
        // the show tapped once a card (900 ms): its run lasts until a 1.2 s pause
        show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }, tapRunOf([0, 900, 1800, 2700], 2750, [SPOT, SPOT, SPOT])));
      };
      slowRun();
      // in the summary's first moment even an aimed press is still the run (the tap that hurried the show)
      wait(TAP_RUN_AIM_MS - 100);
      tapOn(done, far);
      expect(calls).toEqual([]);
      // aimed, half a second in, while the run is still going: Done at once
      slowRun();
      wait(500);
      expect(wrap().getAttribute('data-calm')).toBe('false');
      tapOn(done, far);
      expect(calls).toEqual(['done']);
      // the same press on the show's own place is the run until the ceiling
      slowRun();
      wait(500);
      tapOn(done);
      expect(calls).toEqual([]);
    });

    it('does not read a busy page as a pause: taps it held back still belong to the run (review P1)', () => {
      const calls: string[] = [];
      const next = () => container.querySelector('[data-testid="capsule-open-next"]')!;
      show(null);
      show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }, tapRunOf([0, 150, 300, 450], 500, [SPOT, SPOT, SPOT])));
      // the page is busy for 600 ms right after the summary came up (a slow phone building it): no timer runs, and the
      // next tap of the mash reaches it only then, longer after the last than the run's 500 ms pause
      const t0 = performance.now();
      const now = vi.spyOn(performance, 'now').mockReturnValue(t0 + 600);
      try {
        tapOn(next);
      } finally {
        now.mockRestore();
      }
      expect(calls).toEqual([]);
      expect(wrap().getAttribute('data-calm')).toBe('false');
    });
  });

  it('takes the keyboard: Esc is Done and Enter the primary, but not on the key that skipped the show', () => {
    const calls: string[] = [];
    show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }));
    const wrap = container.querySelector('[data-testid="capsule-summary"]')!;
    // the focus moves into the panel (not onto the primary, which a key held from the show would press)
    expect(wrap.getAttribute('tabindex')).toBe('-1');
    expect((globalThis as unknown as { document: { activeElement: unknown } }).document.activeElement).toBe(wrap);
    const esc = keydown(wrap, 'Escape');
    expect(esc.propagationStopped).toBe(true);
    keydown(wrap, 'Enter');
    expect(calls).toEqual([]);
    act(() => {
      vi.advanceTimersByTime(SUMMARY_ARM_MS);
    });
    // Enter on a control is that control's own; on the panel it presses the primary
    const onButton = keydown(actionButtons()[0]!, 'Enter');
    expect(onButton.defaultPrevented).toBe(false);
    expect(calls).toEqual([]);
    act(() => {
      keydown(wrap, 'Enter');
    });
    expect(calls).toEqual(['next']);
    act(() => {
      keydown(actionButtons()[1]!, 'Escape');
    });
    expect(calls).toEqual(['next', 'done']);
  });

  it('takes the keyboard\'s focus as it first shows, before a key in that frame can reach the stage (review FIX-2)', () => {
    const doc = (globalThis as unknown as { document: { activeElement: unknown } }).document;
    // rendered outside act, so nothing that waits for the next paint has run: the focus is already in the panel, where
    // the run's gate hears the next Enter (an effect after the paint left that key to the stage)
    render(panel({ onDone: () => undefined }, tapRunOf([0, 600, 1200, 1800], 1850)), container as unknown as HTMLElement);
    expect(doc.activeElement).toBe(container.querySelector('[data-testid="capsule-summary"]'));
    act(() => {
      vi.advanceTimersByTime(200);
    });
  });

  it('makes Esc the way back from a Result: Home, never the Result\'s way on (review F3)', () => {
    const calls: string[] = [];
    const fromResult = (back: SummaryActions['back']) => {
      show(null);
      calls.length = 0;
      show(panel({ onDone: () => calls.push('path'), doneLabel: 'Next battle', altLabel: 'Home', onAlt: () => calls.push('home'), ...(back ? { back } : {}) }));
      act(() => {
        vi.advanceTimersByTime(SUMMARY_ARM_MS);
      });
      act(() => {
        keydown(container.querySelector('[data-testid="capsule-summary"]')!, 'Escape');
      });
      return [...calls];
    };
    // Home is the quiet button: Esc presses it, not "Next battle"
    expect(fromResult('alt')).toEqual(['home']);
    // while a Home unlock waits the app makes the primary Home: Esc presses that
    expect(fromResult('done')).toEqual(['path']);
    // the app did not say which is Home: Esc does nothing rather than start a battle
    expect(fromResult(undefined)).toEqual([]);
    expect(summaryBack({ back: undefined, fromResult: false, secondary: null })).toBe('done');
    expect(summaryBack({ back: 'alt', fromResult: true, secondary: 'alt' })).toBe('alt');
    expect(summaryBack({ back: 'alt', fromResult: true, secondary: null })).toBeNull();
    expect(summaryBack({ back: undefined, fromResult: true, secondary: 'alt' })).toBeNull();
  });

  it('gives Enter the tiles\' run gate: a rhythm of Enter from the show does not leave the summary (review N5)', () => {
    const calls: string[] = [];
    const key = (k: string): void => {
      act(() => {
        keydown(container.querySelector('[data-testid="capsule-summary"]')!, k);
      });
    };
    const wait = (ms: number): void => {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    };
    // Enter mashed (250 ms) from the show, 3 s into the summary: still the run
    show(panel({ onDone: () => calls.push('done') }, tapRunOf([0, 250, 500, 750], 800)));
    for (let ms = 0; ms < 3000; ms += 250) {
      key('Enter');
      wait(250);
    }
    expect(calls).toEqual([]);
    // the mash pauses: the next Enter presses the primary
    wait(TAP_RUN_MIN_MS);
    key('Enter');
    expect(calls).toEqual(['done']);
    // a slower rhythm (600 ms) holds until the ceiling, then Enter is the player's own
    show(null);
    calls.length = 0;
    show(panel({ onDone: () => calls.push('done') }, tapRunOf([0, 600, 1200, 1800], 1850)));
    let t = 0;
    for (; t < TAP_RUN_CEILING_MS; t += 600) {
      key('Enter');
      wait(600);
    }
    expect(calls).toEqual([]);
    key('Enter');
    expect(calls).toEqual(['done']);
  });

  it('has one primary and one quiet Done while capsules wait; Done alone for the last one', () => {
    const calls: string[] = [];
    show(panel({ onDone: () => calls.push('done'), pendingCount: 2, onOpenNext: () => calls.push('next') }));
    let btns = actionButtons();
    expect(btns.map((b) => b.getAttribute('data-testid'))).toEqual(['capsule-done', 'capsule-open-next']);
    expect(btns.filter((b) => b.getAttribute('data-primary') !== null).map((b) => text(b))).toEqual([i18n.t('capsule.summary.openNext', { n: 2 })]);
    expect(btns[0]!.getAttribute('data-primary')).toBeNull();
    expect(btns[0]!.getAttribute('class')).not.toBe(btns[1]!.getAttribute('class'));
    act(() => btns[1]!.click());
    act(() => btns[0]!.click());
    expect(calls).toEqual(['next', 'done']);
    expect(container.querySelectorAll('[data-testid="capsule-upgrade"], [data-testid="capsule-open-all"]')).toHaveLength(0);

    show(panel({ onDone: () => undefined, pendingCount: 0, onOpenNext: () => undefined }));
    btns = actionButtons();
    expect(btns.map((b) => b.getAttribute('data-testid'))).toEqual(['capsule-done']);
    expect(btns[0]!.getAttribute('data-primary')).not.toBeNull();
    expect(text(btns[0]!)).toBe(i18n.t('capsule.summary.done'));
  });

  it('opened from the Result: the Result\'s path is the primary and Home the one quiet button', () => {
    show(panel({ onDone: () => undefined, doneLabel: 'Next battle', altLabel: 'Home', onAlt: () => undefined, pendingCount: 0 }));
    const btns = actionButtons();
    expect(btns.map((b) => text(b))).toEqual(['Home', 'Next battle']);
    expect(btns[1]!.getAttribute('data-primary')).not.toBeNull();
    expect(btns[0]!.getAttribute('data-primary')).toBeNull();
  });
});
