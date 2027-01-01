/**
 * R6 leftovers (docs/feedback/r6-leftovers.md, items 6-8), match 2's tutorial.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { i18n } from '@/i18n';
import { AdaptiveHints } from '../hints';
import { Harness, config } from './helpers';

/** Three melee losses to a turret in one window: the pattern of the turret hint. */
function turretLosses(h: Harness) {
  return [h.died('bonker', 'turret', 'rock_tosser'), h.died('bonker', 'turret', 'rock_tosser'), h.died('tuskback', 'turret', 'rock_tosser')];
}

describe('item 8: the turret hint names a role and points at a ranged card in the tray (R7 flows review, finding 3)', () => {
  it('says "ranged troops", not a card the tray may not hold', () => {
    const line = i18n.t('tutorial.hint.turretShredsMelee');
    expect(line).toMatch(/ranged troops/);
    expect(line).not.toMatch(/Pebbler/);
  });

  it("points at the first ranged card of this age's tray, wherever it sits", () => {
    const cfg = config();
    const ranged = Object.keys(content.units).find((c) => content.units[c]!.tags.includes('ranged') && content.units[c]!.age === 'stone')!;
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'tuskback', 'bonker', ranged, null] };
    const h = new Harness(cfg);
    h.advance();
    expect(new AdaptiveHints().update(h.input(turretLosses(h)))).toMatchObject({ id: 'turretShredsMelee', target: 'card3' });
  });

  it('stays quiet when this age has no ranged card to point at', () => {
    const cfg = config();
    cfg.sides[0].loadouts.stone = { ...cfg.sides[0].loadouts.stone!, units: ['bonker', 'tuskback', null, null, null] };
    const h = new Harness(cfg);
    h.advance();
    expect(new AdaptiveHints().update(h.input(turretLosses(h)))).toBeNull();
  });
});
