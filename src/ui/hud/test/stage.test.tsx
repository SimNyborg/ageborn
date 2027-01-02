/**
 * Item 61 (finding 2): the first matches grow the HUD one piece at a time. The stance from match 1 or 2 is an owner
 * decision behind `STANCE_FROM_MATCH` (2 since 2027-01-02); both values are tested here. The camera buttons come in
 * match 2, the emote button, "Enemy cards seen" and the foe's unseen power rings in match 3. The gold readout is
 * never a button.
 */
import type { MatchConfig } from '@/contracts';
import { content } from '@/content';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { i18n } from '@/i18n';
import { HUD_STAGES, hudStage, MATCH1, MATCH2, scriptForMatch, STAGES, STANCE_FROM_MATCH, stagedTraining } from '@/tutorial';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installDom, type FakeElement } from '../../screens/test/dom';
import type { HudCtx, HudStage } from '../context';
import { FULL_STAGE } from '../context';
import { sampleHudModel } from '../samples';
import { TopBar } from '../TopBar';
import { Minimap } from '../Minimap';

const ids = (s: { beats: readonly { id: string }[] } | null): string[] => (s ? s.beats.map((b) => b.id) : []);

describe('the stance: match 1 or match 2 (owner decision, STANCE_FROM_MATCH)', () => {
  it('the shipped value drives the stages and the cached scripts (a one-line flip, either way)', () => {
    expect([1, 2]).toContain(STANCE_FROM_MATCH);
    expect(STAGES.stanceFromMatch).toBe(STANCE_FROM_MATCH);
    expect(ids(MATCH1).includes('m1.stance')).toBe(STANCE_FROM_MATCH === 1);
    expect(ids(MATCH2).includes('m2.stance')).toBe(STANCE_FROM_MATCH === 2);
    expect(stagedTraining(1)).toEqual(stagedTraining(1, STANCE_FROM_MATCH));
    expect(scriptForMatch(1)).toBe(MATCH1);
    expect(scriptForMatch(2)).toBe(MATCH2);
  });

  it('value 1: match 1 shows and teaches the stance; match 2 does not teach it again', () => {
    expect(stagedTraining(1, 1).stanceEnabled).toEqual([true, true]);
    expect(stagedTraining(2, 1).stanceEnabled).toEqual([true, true]);
    expect(ids(scriptForMatch(1, 1))).toEqual(expect.arrayContaining(['m1.stance', 'm1.charge']));
    expect(ids(scriptForMatch(2, 1))).not.toContain('m2.stance');
    expect(ids(scriptForMatch(2, 1))).not.toContain('m2.charge');
  });

  it('value 2: match 1 has no stance (its slot stays empty) and match 2 teaches it at 0:30', () => {
    expect(stagedTraining(1, 2).stanceEnabled).toEqual([false, true]);
    expect(stagedTraining(2, 2).stanceEnabled).toEqual([true, true]);
    const m1 = ids(scriptForMatch(1, 2));
    expect(m1).not.toContain('m1.stance');
    expect(m1).not.toContain('m1.charge');
    // the rest of match 1 is unchanged, in the same order
    expect(m1).toEqual(ids(MATCH1).filter((id) => id !== 'm1.stance' && id !== 'm1.charge'));
    const m2 = scriptForMatch(2, 2)!;
    const stance = m2.beats.find((b) => b.id === 'm2.stance')!;
    // match 1's voiced line (docs/feedback/item61-p1.md round 2: the narrator reuses its files), ringing the control
    expect(stance.textKey).toBe('tutorial.m1.stance');
    expect(i18n.t(stance.textKey!)).toBe(i18n.t('tutorial.m2.stance'));
    expect(stance.target).toBe('stance');
    expect(ids(m2)).toContain('m2.charge');
    // match 2's own beats come first and stay as they are
    expect(ids(m2).slice(0, ids(MATCH2).length)).toEqual(ids(MATCH2));
  });

  it('match 3 and later have no script either way', () => {
    expect(scriptForMatch(3, 1)).toBeNull();
    expect(scriptForMatch(3, 2)).toBeNull();
  });
});

describe('the HUD stages by match', () => {
  it('match 1: no camera buttons, no emote button, no enemy cards seen, no unseen foe rings', () => {
    expect(hudStage(1)).toEqual({ cameraButtons: false, emotes: false, foeSeen: false, foeRingUnseen: false });
  });
  it('match 2: the camera buttons', () => {
    expect(hudStage(2)).toEqual({ cameraButtons: true, emotes: false, foeSeen: false, foeRingUnseen: false });
  });
  it('match 3 and later: everything', () => {
    expect(hudStage(3)).toEqual(FULL_STAGE);
    expect(hudStage(40)).toEqual(FULL_STAGE);
    expect(HUD_STAGES.cameraButtonsFromMatch).toBeLessThan(HUD_STAGES.emotesFromMatch);
  });
});

function ctx(stage: HudStage | undefined, over: Partial<HudCtx> = {}): HudCtx {
  const f = fakeMatchConfig();
  const config: MatchConfig = { ...f, content };
  const base = sampleHudModel(config);
  const m = { ...base, foe: { ...base.foe, scouted: ['footman', 'longbowman'] } };
  return {
    m,
    config,
    side: 0,
    t: (k, p) => i18n.t(k, p),
    act: () => undefined,
    denied: () => false,
    reason: () => null,
    portrait: undefined,
    view: undefined,
    audio: undefined,
    compact: true,
    readOnly: false,
    keys: false,
    ...(stage ? { stage } : {}),
    ...over,
  };
}

let container: FakeElement;
beforeEach(() => {
  vi.useFakeTimers();
  container = installDom().container;
  (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
  const g = globalThis as unknown as Record<string, unknown>;
  g['requestAnimationFrame'] = (cb: (t: number) => void) => setTimeout(() => cb(Date.now()), 16) as unknown as number;
  g['cancelAnimationFrame'] = (id: number) => clearTimeout(id);
});
afterEach(() => {
  act(() => render(null, container as unknown as Element));
  const g = globalThis as unknown as Record<string, unknown>;
  delete g['requestAnimationFrame'];
  delete g['cancelAnimationFrame'];
  delete g['window'];
  vi.useRealTimers();
});

function topBar(c: HudCtx): void {
  act(() => {
    render(
      <div class="hud">
        <TopBar c={c} bubbles={[]} banners={[]} xpRef={() => undefined} controls onPause={() => undefined} onSpeed={() => undefined} hits={[0, 0]} front={null} />
      </div>,
      container as unknown as Element,
    );
  });
}

describe('the staged top band', () => {
  it('match 1: the foe block is plain (not a button), with no count and no emote button', () => {
    topBar(ctx(hudStage(1)));
    expect(container.querySelector('[data-testid="hud-foe-seen"]')).toBeNull();
    expect(container.querySelector('[data-testid="hud-scouted"]')).toBeNull();
    expect(container.querySelector('[data-testid="hud-emote"]')).toBeNull();
    expect(container.querySelector('[data-testid="hud-pause"]')).not.toBeNull();
  });

  it('match 3: the foe block is the button for the enemy cards seen, with the count; the emote button shows', () => {
    topBar(ctx(hudStage(3)));
    const block = container.querySelector('[data-testid="hud-foe-seen"]')!;
    expect(block.tagName.toLowerCase()).toBe('button');
    expect(block.getAttribute('aria-label')).toBe('Enemy cards seen (2)');
    expect(block.getAttribute('aria-expanded')).toBe('false');
    expect(container.querySelector('[data-testid="hud-scouted"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="hud-emote"]')).not.toBeNull();
    act(() => block.click());
    expect(container.querySelector('[data-testid="hud-scouted-list"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="hud-foe-seen"]')!.getAttribute('aria-expanded')).toBe('true');
  });

  it('no stage given (replays, the dev pages) is the full HUD', () => {
    topBar(ctx(undefined));
    expect(container.querySelector('[data-testid="hud-foe-seen"]')).not.toBeNull();
  });
});

describe('the staged minimap', () => {
  it('match 1 keeps the strip but not its base and follow buttons; match 2 has them', () => {
    const draw = (c: HudCtx): void => {
      act(() => {
        render(<Minimap c={c} />, container as unknown as Element);
      });
    };
    const snap = {
      worldLeft: -180,
      worldRight: 2180,
      lane: 2000,
      mySide: 0,
      view: { left: 0, right: 800 },
      following: true,
      autoCamera: true,
      units: [],
      fronts: [null, null],
      bases: [
        { hpBp: 10000, age: 'stone', hitAgoMs: null, evolveAgoMs: null },
        { hpBp: 10000, age: 'stone', hitAgoMs: null, evolveAgoMs: null },
      ],
      cover: [false, false],
      coverLu: 0,
      zones: [],
      badges: [],
      band: { y: 0, h: 1 },
    };
    // any other bridge call the strip makes answers nothing
    const view = new Proxy({ minimap: () => snap } as Record<string, unknown>, { get: (o, k: string) => o[k] ?? (() => undefined) }) as unknown as HudCtx['view'];
    draw(ctx(hudStage(1), { view }));
    expect(container.querySelector('[data-testid="hud-minimap"]')).not.toBeNull();
    expect(container.querySelectorAll('button.hud-mm-btn')).toHaveLength(0);
    // their places stay held, so the strip does not jump when they arrive
    expect(container.querySelectorAll('.hud-mm-btn.is-staged')).toHaveLength(2);
    draw(ctx(hudStage(2), { view }));
    expect(container.querySelectorAll('button.hud-mm-btn').length).toBe(2);
  });
});
