/**
 * The Info preview makes room for a keyword beat (F1, PLAN 10.3 item 1): while the signature move plays, the stage is
 * `is-sig` (on a short stage the card shrinks to its corner badge and the level and copies step aside, cardDetail.css)
 * and the live stage follows the card's edge; the controls hold still. Never during the upgrade ceremony, never for
 * another move.
 */
import type { Content } from '@/content';
import type { ShowcaseHandle, ShowcaseMount, ShowcaseRequest, ShowcaseState } from '@/contracts';
import { contentFor } from '@/content/drops';
import { MOTION_DUR } from '@/core/motion';
import { render, type ComponentChildren } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultKit, UiKitContext } from '../../../components/kit';
import { ShowcaseContext } from '../../../components/showcase';
import { fixtureSave } from '../../fixtures/saves';
import { cardDef, cardGlyph, cardTile } from '../../model/cards';
import { installDom, type FakeElement } from '../../test/dom';
import { EN } from '../../test/harness';
import { CardStage } from '../CardStage';

const sig1 = contentFor({ signatures: 1 });

interface Fake extends ShowcaseHandle {
  updates: Partial<ShowcaseRequest>[];
  go(): void;
}

function fakeMount(stages: Fake[]): ShowcaseMount {
  return () => {
    let resolve: (ok: boolean) => void = () => {};
    const ready = new Promise<boolean>((r) => (resolve = r));
    const subs = new Set<(s: ShowcaseState) => void>();
    let s: ShowcaseState = { live: false, move: 'idle', index: 0, of: 0, ability: null, auto: true, moves: ['idle', 'attack', 'signature'] };
    const emit = (): void => subs.forEach((fn) => fn(s));
    const st: Fake = {
      updates: [],
      ready,
      state: () => s,
      play: (m) => {
        s = { ...s, move: m ?? 'attack', index: 1, of: 1 };
        emit();
      },
      setAuto: () => {},
      update: (patch) => st.updates.push(patch),
      celebrate: () => {},
      setVisible: () => {},
      subscribe: (fn) => {
        subs.add(fn);
        return () => subs.delete(fn);
      },
      destroy: () => {},
      go: () => {
        s = { ...s, live: true };
        resolve(true);
      },
    };
    stages.push(st);
    return st;
  };
}

function Stage(p: { card: string; content: Content; mount: ShowcaseMount; ceremony?: { phase: 'charge' | 'impact'; n: number } | null }): ComponentChildren {
  const def = cardDef(p.content, p.card)!;
  const tile = cardTile(fixtureSave(p.content, 'mid'), p.content, p.card, EN)!;
  return (
    <UiKitContext.Provider value={defaultKit}>
      <ShowcaseContext.Provider value={p.mount}>
        <CardStage tile={tile} kind={def.kind} glyph={cardGlyph(def)} owned copies={null} ceremony={p.ceremony ?? null} armed={false} content={p.content} teamPreset="default" lite={false} />
      </ShowcaseContext.Provider>
    </UiKitContext.Provider>
  );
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
const stageEl = (): FakeElement => container.querySelector('[data-testid="card-stage"]')!;

async function live(stages: Fake[]): Promise<Fake> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(MOTION_DUR.medium + 80);
  });
  const st = stages[0]!;
  await act(async () => {
    st.go();
    await Promise.resolve();
  });
  return st;
}

describe('the Info preview makes room for a keyword beat (F1)', () => {
  it('is-sig while the signature move plays, with the frame measured again; back after it', async () => {
    const stages: Fake[] = [];
    const mount = fakeMount(stages);
    show(<Stage card="torch_runner" content={sig1} mount={mount} />);
    const st = await live(stages);
    expect(stageEl().className).toContain('is-live');
    expect(stageEl().className).not.toContain('is-sig');
    const frames = st.updates.filter((u) => u.frame !== undefined).length;
    act(() => st.play('signature'));
    expect(stageEl().className).toContain('is-sig');
    expect(st.updates.filter((u) => u.frame !== undefined).length).toBeGreaterThan(frames);
    act(() => st.play('attack'));
    expect(stageEl().className).not.toContain('is-sig');
  });

  it('never during the upgrade ceremony, and never for another move', async () => {
    const stages: Fake[] = [];
    const mount = fakeMount(stages);
    show(<Stage card="torch_runner" content={sig1} mount={mount} />);
    const st = await live(stages);
    act(() => st.play('attack'));
    expect(stageEl().className).not.toContain('is-sig');
    act(() => st.play('signature'));
    show(<Stage card="torch_runner" content={sig1} mount={mount} ceremony={{ phase: 'charge', n: 1 }} />);
    expect(stageEl().className).not.toContain('is-sig');
  });
});
