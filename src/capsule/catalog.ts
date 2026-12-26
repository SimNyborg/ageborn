/**
 * Presentation catalog for the capsule show. Built by the app from `CompiledContent` (a contract
 * type, so this package never imports `content`, DESIGN B2) and injected into the screens.
 * Unknown ids fall back to the A14.1 naming conventions, so a missing entry never breaks a reveal.
 */
import type { CardId, CompiledContent, SkinId } from '@/contracts';
import { isLegendaryUnit, unitClass } from '@/core/cardClass';
import type { CapsuleCatalog, CapsuleKind, CardInfo, SkinInfo } from './types';

/** Kinds shown with a climb when content says nothing (A6.4 "Other capsule types"; WP1 decision). */
const CLIMB_KINDS: ReadonlySet<CapsuleKind> = new Set<CapsuleKind>(['win', 'daily', 'meter', 'script']);

export function fallbackCardInfo(id: CardId): CardInfo {
  return { age: null, visualId: `unit.${id}`, nameKey: `card.${id}.name`, view: 'unit', group: null };
}

export function fallbackSkinInfo(id: SkinId): SkinInfo {
  return { rarity: 'rare', target: id, visualId: id, nameKey: `skin.${id}.name` };
}

/** Reads `content.capsules.kinds[kind].climbFrom` when the (typed-as-unknown) table has it. */
function climbTable(content: CompiledContent | undefined): Partial<Record<CapsuleKind, boolean>> {
  const out: Partial<Record<CapsuleKind, boolean>> = {};
  const caps = content?.capsules;
  if (caps === null || typeof caps !== 'object' || !('kinds' in caps)) return out;
  const kinds = (caps as { kinds: unknown }).kinds;
  if (kinds === null || typeof kinds !== 'object') return out;
  for (const [kind, def] of Object.entries(kinds as Record<string, unknown>)) {
    if (def !== null && typeof def === 'object' && 'climbFrom' in def) {
      out[kind as CapsuleKind] = (def as { climbFrom: unknown }).climbFrom !== null;
    }
  }
  return out;
}

export function createCatalog(content?: CompiledContent): CapsuleCatalog {
  const climbs = climbTable(content);
  const ages = content ? Object.values(content.ages).sort((a, b) => a.index - b.index).map((a) => a.id) : undefined;
  return {
    ...(ages && ages.length > 0 ? { ages } : {}),
    card(id) {
      const unit = content?.units[id];
      if (unit) return { age: unit.age, visualId: unit.visualId, nameKey: unit.nameKey, view: 'unit', group: unit.group, cls: unitClass(unit), legendary: isLegendaryUnit(unit) };
      const turret = content?.turrets[id];
      if (turret) return { age: turret.age, visualId: turret.visualId, nameKey: turret.nameKey, view: 'turret', group: null, cls: 'turret' };
      // Powers never come from capsules (A5); they only need a name and an icon here.
      const power = content?.powers[id];
      if (power) return { age: power.age, visualId: power.visualId, nameKey: power.nameKey, view: 'unit', group: null, cls: 'power' };
      return fallbackCardInfo(id);
    },
    skin(id) {
      const def = content?.skins[id];
      if (!def) return fallbackSkinInfo(id);
      return { rarity: def.rarity, target: def.target, visualId: def.visualId, nameKey: def.nameKey };
    },
    hasClimb(kind) {
      return climbs[kind] ?? CLIMB_KINDS.has(kind);
    },
  };
}
