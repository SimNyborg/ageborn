/**
 * Test content for the signature tells (queue items 51 and 52, drop 1): the live content with the drop-1 fields put on a
 * few cards by hand, as CONTENT's overlay will (A18.17.7's rows, starting numbers). Only tests read it; the live game
 * never sees these fields until drop 1's switch-on (A18.17.13).
 */
import type { AbilityDef, CompiledContent, UnitDef } from '@/contracts';

/** The live content with the drop-1 fields on the cards these tests use (A18.17.7's rows, starting numbers). */
export function withDrop1(c: CompiledContent): CompiledContent {
  const units: Record<string, UnitDef> = { ...c.units };
  const put = (id: string, f: (u: UnitDef) => UnitDef): void => {
    const u = units[id];
    if (u) units[id] = f(u);
  };
  const sig = (family: NonNullable<UnitDef['signature']>['family']): UnitDef['signature'] => ({ family, strongKey: 's', weakKey: 'w', counters: [] });
  const cover: AbilityDef = { kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] };
  put('hide_shield', (u) => ({ ...u, abilities: [cover], formation: 'cover', signature: sig('cover') }));
  put('shield_bearer', (u) => ({ ...u, abilities: [cover], formation: 'cover', signature: sig('cover') }));
  put('woolly_rhino', (u) => ({ ...u, abilities: [{ kind: 'hardened', perHit: 5 }], signature: sig('hardened') }));
  put('boulder_hurler', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shatter: true } : a)), signature: sig('shatter') }));
  put('bonker', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 3, knockback: 20 } } : a)), formation: 'shove', signature: sig('shove') }));
  put('belly_bowman', (u) => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, windupPct: 70, aim: true } : a)), signature: sig('aimedShot') }));
  put('elk_chieftain', (u) => ({
    ...u,
    abilities: [{ kind: 'periodicShieldAura', everyMs: 12000, radius: 200, maxTargets: 8, shield: 0, durationMs: 4000, statuses: [{ kind: 'speedBuff', magnitudeBp: 2000, durationMs: 4000 }, { kind: 'damageBuff', magnitudeBp: 1500, durationMs: 4000 }] }],
    signature: sig('warCry'),
  }));
  put('torch_runner', (u) => ({ ...u, abilities: [{ kind: 'raider' }], signature: sig('raider') }));
  put('tuskback', (u) => ({ ...u, abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }], formation: 'charger', signature: sig('momentum') }));
  put('hoplite', (u) => ({
    ...u,
    abilities: [{ kind: 'testudo', bp: 7000, stops: ['blunt', 'pierce', 'slash'], maxSplashLu: 35, paceBp: 5000, linkLu: 40, openLu: 50, closeMs: 400, openMs: 300, quietMs: 1500, relockMs: 2000 }],
  }));
  return { ...c, units, economy: { ...c.economy, formation: { ...c.economy.formation, links: { linkLu: 48, shieldWall: { min: 2, behindLu: 100, bp: 3500 } } } } as CompiledContent['economy'] };
}
