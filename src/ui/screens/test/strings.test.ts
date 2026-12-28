/**
 * EN strings are complete (DESIGN C2/WP9 DoD): every `ui.*` key the UI source uses exists in
 * `src/i18n/ui.en.json`, every key in that file is used (the `ui.advisor.*` keys are the message
 * keys meta returns in `PlanIssue.messageKey`), and the file only holds `ui.*` keys.
 * UI code writes keys as whole string literals so this check can see them.
 */
import { flattenStrings } from '@/i18n';
import { describe, expect, it } from 'vitest';
import uiStrings from '../../../i18n/ui.en.json';

const sources = import.meta.glob<string>(['/src/ui/**/*.ts', '/src/ui/**/*.tsx', '!/src/ui/hud/**', '!/src/ui/**/test/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const KEY = /['"`](ui\.[A-Za-z0-9_.]+)['"`]/g;

function usedKeys(): Map<string, string> {
  const out = new Map<string, string>();
  for (const [file, src] of Object.entries(sources)) {
    for (const m of src.matchAll(KEY)) out.set(m[1]!, file);
  }
  return out;
}

describe('ui.en.json', () => {
  const table = flattenStrings(uiStrings);
  const used = usedKeys();

  it('scans the WP9 sources', () => {
    expect(Object.keys(sources)).toContain('/src/ui/router.ts');
    expect(Object.keys(sources).some((f) => f.includes('screens/home/'))).toBe(true);
    expect(Object.keys(sources).some((f) => f.includes('/hud/'))).toBe(false);
    expect(used.size).toBeGreaterThan(200);
  });

  it('has every key the UI uses', () => {
    const missing = [...used.keys()].filter((k) => !(k in table)).map((k) => `${k} (${used.get(k)})`);
    expect(missing).toEqual([]);
  });

  it('has no unused keys (advisor keys are for meta)', () => {
    // Keys another package retired that the copy track (P4, the owner of this file) deletes in its next pass
    // (docs/requests/p4-campaign-retired-keys.md).
    const retired = new Set([
      'ui.modesPanel.friendSoon',
      // Item 55 P1 (five tiers): replaced by campaign.notice.tiers.* and campaign.odds.*
      'ui.notice.capsuleLadder.title',
      'ui.notice.capsuleLadder.body',
      'ui.odds.bagLegacy',
      'ui.odds.summitRule',
      // Item 61 P4 (Army, Card detail, Album with fewer buttons): kept for the copy track to delete, as the brief asks
      'ui.army.avg',
      'ui.army.avgShort',
      'ui.army.moreAges',
      'ui.army.moreAgesReason',
      'ui.army.undoNone',
      'ui.armyAge.albumShort',
      'ui.armyAge.lockedNone',
      'ui.armyAge.lockedOwned',
      'ui.card.oddsTitle',
      'ui.card.showOdds',
      // Item 61 P3a: VS and Profile retired these; the orchestrator deletes them once after the last merge
      'ui.profile.editName',
      'ui.profile.watch',
      'ui.vs.planLevel',
      'ui.vs.planLevelNone',
      'ui.vs.ropeRow',
      'ui.vs.ropeTitle',
      // Item 61 P5: retired by the Sundial sentence, the Clay line, the quest title tap and the Game panel; the
      // orchestrator deletes them once after the last item 61 merge (plan: "Do not delete keys").
      'ui.capsules.clayNote',
      'ui.capsules.sundialFull',
      'ui.capsules.sundialNext',
      'ui.capsules.sundialNextDay',
      'ui.capsules.sundialReady',
      'ui.capsules.sundialNone',
      'ui.quest.queueInfo',
      'ui.settings.gameplay',
      // Item 61 P1: the Pause card has one way out per mode (Retreat, or Leave battle in training); Quit Skirmish
      // went. The orchestrator deletes them once after the last item 61 merge.
      'ui.pause.quitSkirmish',
      'ui.pause.quitBody',
      // Item 61 P2: the "Choose a battle" screen, the plate's stepper and the Skirmish speed row went; the orchestrator
      // deletes these once, after the last item 61 merge (docs/reports/cloud-item61-p2.md).
      'ui.hub.difficulty',
      'ui.hub.easier',
      'ui.hub.harder',
      'ui.mode.conquest.open',
      'ui.mode.conquest.rules',
      'ui.mode.conquest.title',
      'ui.mode.daily.bankReady',
      'ui.mode.daily.rules',
      'ui.mode.daily.wonToday',
      'ui.mode.ladder.help',
      'ui.mode.ladder.winPays',
      'ui.mode.quick.help',
      'ui.mode.quick.title',
      'ui.mode.skirmish.help',
      'ui.mode.skirmish.setup',
      'ui.mode.speed',
      'ui.mode.start',
      'ui.mode.title',
      // Item 61 P3b: Watch replay left the Result bar; the orchestrator removes the key after the last merge.
      'ui.result.replay',
    ]);
    const unused = Object.keys(table).filter((k) => !used.has(k) && !k.startsWith('ui.advisor.') && !retired.has(k));
    expect(unused).toEqual([]);
  });

  it('keeps every key under ui.*', () => {
    expect(Object.keys(table).every((k) => k.startsWith('ui.'))).toBe(true);
  });

  it('has no empty strings', () => {
    expect(Object.entries(table).filter(([, v]) => v.trim() === '')).toEqual([]);
  });
});
