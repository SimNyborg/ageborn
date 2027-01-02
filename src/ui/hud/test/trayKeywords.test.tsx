/**
 * The tray's long-press tip and the keyword chips (DESIGN A18.17.9; SIG-UI, the orchestrator's approval of the
 * `Tray.tsx` diff, 2026-12-15, and the inline follow-up): on live content the tip has no keywords; on drop-1 content a
 * troop's tip shows its keyword and, for a formation role, its "Forms: ...", as inline labels on the class line.
 */
import type { Loadout, MatchConfig } from '@/contracts';
import { type Content } from '@/content';
import { contentFor } from '@/content/drops';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { i18n } from '@/i18n';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { installDom, text, type FakeElement } from '../../screens/test/dom';
import type { HudCtx } from '../context';
import { CLASS_NAME_KEY } from '../../components/ClassIcon';
import { counterClasses, detailCounterClasses } from '../../screens/model/cards';
import { sampleHudModel } from '../samples';
import { Tray } from '../Tray';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

const STONE: Loadout = { units: ['tuskback', 'hide_shield', 'bonker', 'torch_runner', null, null, null], turrets: [null, null], powers: { home: null, field: null } };

function configOf(c: Content): MatchConfig {
  const f = fakeMatchConfig();
  return { ...f, format: 'full', content: c, sides: [{ ...f.sides[0], loadouts: { stone: STONE } }, { ...f.sides[1], loadouts: { stone: STONE } }] as MatchConfig['sides'] };
}

function ctx(config: MatchConfig): HudCtx {
  return {
    m: sampleHudModel(config),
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
  };
}

let container: FakeElement;
beforeEach(() => {
  container = installDom().container;
  (globalThis as unknown as { window: EventTarget }).window = new EventTarget();
});
afterEach(() => {
  render(null, container as unknown as Element);
  delete (globalThis as { window?: unknown }).window;
});

function tray(c: Content): void {
  act(() => {
    render(<Tray c={ctx(configOf(c))} goldRef={() => undefined} goldBump={false} evolveRearming={false} pulse={null} />, container as unknown as Element);
  });
}

describe("the tray's card tip: keyword chips", () => {
  it('shows no chips on live content', () => {
    tray(content);
    expect(container.querySelectorAll('[data-testid="hud-card-info"]').length).toBe(4);
    expect(container.querySelectorAll('[data-testid="hud-info-kw"]').length).toBe(0);
  });

  it('shows the keyword chip, and "Forms: ..." for a formation role, on drop-1 content', () => {
    tray(contentFor({ signatures: 1 }));
    const rows = container.querySelectorAll('[data-testid="hud-info-kw"]');
    expect(rows.length).toBe(4);
    const [tusk, shield, bonker, torch] = rows.map((r) => text(r));
    expect(tusk).toContain(i18n.t('kw.momentum.name'));
    expect(tusk).toContain(i18n.t('formation.wedge.name'));
    expect(shield).toContain(i18n.t('kw.cover.name'));
    expect(shield).toContain(i18n.t('formation.shieldWall.name'));
    expect(bonker).toContain(i18n.t('kw.shove.name'));
    expect(torch).toBe(i18n.t('kw.raider.name'));
    // still labels: the tip's only button is its own (Cancel one, while a card has a queue)
    for (const r of rows) expect(r.querySelectorAll('button').length).toBe(0);
    // inline on the tip's class line ("INFANTRY [Cover] [Forms: ...]"), so a two-row card still fits at 844 x 340
    expect(container.querySelectorAll('[data-testid="hud-info-class"] [data-testid="hud-info-kw"]').length).toBe(4);
    expect(container.querySelectorAll('.ui-kw-chip').length).toBe(0);
  });
});

describe("the tray's card tip: the card detail's class rows (R2F UI S2-4)", () => {
  const t = (k: string, p?: Record<string, unknown>) => i18n.t(k, p as never);
  const rowNames = (testid: string): string[][] =>
    container.querySelectorAll('[data-testid="hud-card-info"]').map((tip) => {
      const row = tip.querySelector(`[data-testid="${testid}"]`);
      return row ? row.querySelectorAll('.hud-card-info-vs-item').map((x) => text(x)) : [];
    });
  const names = (classes: readonly string[]): string[] => classes.map((k) => i18n.t(CLASS_NAME_KEY[k as keyof typeof CLASS_NAME_KEY]));

  it('builds the rows as the card detail does: the Tuskback is not strong against the Infantry its Weak line names', () => {
    const sig1 = contentFor({ signatures: 1 });
    tray(sig1);
    const strong = rowNames('hud-info-strong');
    const weak = rowNames('hud-info-weak');
    STONE.units.forEach((id, k) => {
      if (!id) return;
      const rows = detailCounterClasses(sig1, sig1.units[id]!, t);
      expect(strong[k], id).toEqual(names(rows.strong));
      expect(weak[k], id).toEqual(names(rows.weak));
    });
    // the review's case: the measured rows say Strong vs Infantry; the Weak line names the Hunting Wolves
    const tusk = sig1.units['tuskback']!;
    expect(counterClasses(sig1, tusk).strong).toContain('infantry');
    expect(strong[0]).not.toContain(i18n.t(CLASS_NAME_KEY.infantry));
  });

  it('keeps the measured rows of every live card', () => {
    tray(content);
    const strong = rowNames('hud-info-strong');
    const weak = rowNames('hud-info-weak');
    STONE.units.forEach((id, k) => {
      if (!id) return;
      const rows = counterClasses(content, content.units[id]!);
      expect(strong[k], id).toEqual(names(rows.strong));
      expect(weak[k], id).toEqual(names(rows.weak));
    });
  });
});
