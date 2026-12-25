/**
 * Drop 3's kinds as the tools see them (DESIGN A18.17.18, PLAN-3 6.10): the roles read from content fields, and each
 * kind switched off on a copy of the content, so a scenario or a gate row can pair a kind on and off on the same seeds
 * (drop 2's `<kind>.off.<card>` pattern, `variants.ts`).
 *
 * The kinds and their fields:
 * - `fuse`: `AttackDef.fuse` (the Sticky Bomber);
 * - `dive`: the `dive` ability, shapes `bomb` and `strafe` (the Dive Bomber, the Strafer);
 * - `hardlight`: `cover.hardlight` on the shield and `emp.hardlightOffMs` on the switch (the Barrier Trooper, the EMP
 *   Saboteur); off clears both on the card named, so `hardlight.off.<emp card>` keeps the stun and drops the switch;
 * - `healTags`: `heal.tags` (the Repair Drone, the Tendril Nurse); off: the healer treats every ally, as today;
 * - `pulse`: `timeStop.statuses` (the Sky Hermit); off: the pulse marks nobody (and, with `freezeMs` 0, stuns nobody);
 * - `volleyRow`: `AttackDef.volleyStepLu` (the Star Mortar); off: the shells of the volley land on one point;
 * - `splashStagger`: a `shove` on an attack with a splash projectile (the Assault Gun); off: the shove is dropped.
 *
 * Until F2 closes these variants are reached through {@link drop3Variant} (the drop-3 tools call it); the request
 * `docs/requests/sig3-gates-hooks.md` asks for the check in `variants.ts`'s `isVariantId` and `contentVariant` so every tool reads them.
 */
import type { AbilityDef, AttackDef, CardId, CompiledContent, UnitDef } from '../../src/contracts';

/** Drop 3's kinds that a variant switches off. */
export const DROP3_KINDS = ['fuse', 'dive', 'hardlight', 'healTags', 'pulse', 'volleyRow', 'splashStagger'] as const;
export type Drop3Kind = (typeof DROP3_KINDS)[number];

const ab = <K extends AbilityDef['kind']>(u: UnitDef, kind: K): Extract<AbilityDef, { kind: K }> | undefined =>
  u.abilities.find((a): a is Extract<AbilityDef, { kind: K }> => a.kind === kind);

const isSplash = (a: AttackDef): boolean => (a.splashRadius ?? 0) > 0;

/** A Fuse troop: an attack with `fuse`. */
export const isFuse = (u: UnitDef): boolean => u.attacks.some((a) => a.fuse !== undefined);
/** A diver, of either shape. */
export const isDiver = (u: UnitDef): boolean => ab(u, 'dive') !== undefined;
/** The diver's shape, or null. */
export const diveShape = (u: UnitDef): 'bomb' | 'strafe' | null => ab(u, 'dive')?.shape ?? null;
/** A hardlight Cover troop (the EMP switch turns it off). */
export const isHardlight = (u: UnitDef): boolean => ab(u, 'cover')?.hardlight === true;
/** An EMP troop whose pulse switches hardlight off. */
export const isEmpSwitch = (u: UnitDef): boolean => (ab(u, 'emp')?.hardlightOffMs ?? 0) > 0;
/** A healer with tags, and its tags (empty: every ally). */
export const healTags = (u: UnitDef): readonly string[] => ab(u, 'heal')?.tags ?? [];
export const isTaggedHealer = (u: UnitDef): boolean => healTags(u).length > 0;
/** A pulse that marks instead of stunning. */
export const isPulseStatus = (u: UnitDef): boolean => (ab(u, 'timeStop')?.statuses?.length ?? 0) > 0;
/** A volley whose shells land in a row. */
export const isVolleyRow = (u: UnitDef): boolean => u.attacks.some((a) => (a.volleyStepLu ?? 0) > 0 && (a.volley ?? 1) > 1);
/** A splash attack with a shove (the splash stagger). */
export const isSplashStagger = (u: UnitDef): boolean => u.attacks.some((a) => a.shove !== undefined && isSplash(a));
/** A primed card (its signature cycle waits for enemies to come close). */
export const isPrimed = (u: UnitDef): boolean => u.signature?.primed === true;
/** A Momentum troop that shoots (the Tankette and the Hover Tank: knockback 0, no `charger` role). */
export const isRangedCharger = (u: UnitDef): boolean => {
  const f = ab(u, 'firstHitBonus');
  return f !== undefined && (f.runUpLu ?? 0) > 0 && (u.attacks[0]?.range ?? 0) >= 60;
};
/** A troop with the `mech` tag (the EMP's target; the Repair Drone's patient). */
export const isMech = (u: UnitDef): boolean => u.tags.includes('mech');
/** An air unit. */
export const isAirUnit = (u: UnitDef): boolean => u.tags.includes('air');

/** Whether `u` carries `kind`'s field (the card a `<kind>.off.<card>` variant changes). */
export function hasKind(u: UnitDef, kind: Drop3Kind): boolean {
  switch (kind) {
    case 'fuse':
      return isFuse(u);
    case 'dive':
      return isDiver(u);
    case 'hardlight':
      return isHardlight(u) || isEmpSwitch(u);
    case 'healTags':
      return isTaggedHealer(u);
    case 'pulse':
      return isPulseStatus(u);
    case 'volleyRow':
      return isVolleyRow(u);
    case 'splashStagger':
      return isSplashStagger(u);
  }
}

/** `u` with `kind`'s field taken away (unchanged when it has none). */
export function kindOff3(u: UnitDef, kind: Drop3Kind): UnitDef {
  switch (kind) {
    case 'fuse':
      return { ...u, attacks: u.attacks.map(({ fuse: _f, ...a }) => a) };
    case 'dive':
      return { ...u, abilities: u.abilities.filter((a) => a.kind !== 'dive'), signature: u.signature ? { ...u.signature, primed: undefined } : undefined };
    case 'hardlight':
      return {
        ...u,
        abilities: u.abilities.map((a) => {
          if (a.kind === 'cover' && a.hardlight === true) {
            const { hardlight: _h, ...rest } = a;
            return rest;
          }
          if (a.kind === 'emp' && a.hardlightOffMs !== undefined) {
            const { hardlightOffMs: _o, ...rest } = a;
            return rest;
          }
          return a;
        }),
      };
    case 'healTags':
      return {
        ...u,
        abilities: u.abilities.map((a) => {
          if (a.kind !== 'heal' || a.tags === undefined) return a;
          const { tags: _t, ...rest } = a;
          return rest;
        }),
      };
    case 'pulse':
      return {
        ...u,
        abilities: u.abilities.map((a) => {
          if (a.kind !== 'timeStop' || a.statuses === undefined) return a;
          const { statuses: _s, ...rest } = a;
          return rest;
        }),
      };
    case 'volleyRow':
      return { ...u, attacks: u.attacks.map(({ volleyStepLu: _v, ...a }) => a) };
    case 'splashStagger':
      return { ...u, attacks: u.attacks.map((a) => (a.shove !== undefined && isSplash(a) ? (({ shove: _s, ...rest }) => rest)(a) : a)) };
  }
}

/** The variant id that switches `kind` off on `card`. */
export const offId3 = (kind: Drop3Kind, card: CardId): string => `${kind}.off.${card}`;

/** Every unit of `content` that carries `kind`, in table order. */
export function kindCards(content: CompiledContent, kind: Drop3Kind): UnitDef[] {
  return Object.values(content.units).filter((u) => hasKind(u, kind));
}

const variants = new WeakMap<CompiledContent, Map<string, CompiledContent>>();

/**
 * A drop-3 variant of `base` by id: `<kind>.off.<card>` (that card with `kind` off) or `<kind>.off` (every card with
 * it), or null when `id` is no drop-3 variant (the caller then asks `contentVariant`). Cached per base and id; the
 * copy's hash is `<base hash>~<id>` (the variants' rule), so no report passes it for the base.
 */
export function drop3Variant(base: CompiledContent, id: string): CompiledContent | null {
  const m = /^([A-Za-z]+)\.off(?:\.([a-z0-9_]+))?$/.exec(id);
  if (!m || !(DROP3_KINDS as readonly string[]).includes(m[1] as string)) return null;
  const kind = m[1] as Drop3Kind;
  const card = m[2];
  let byId = variants.get(base);
  if (!byId) {
    byId = new Map();
    variants.set(base, byId);
  }
  const hit = byId.get(id);
  if (hit) return hit;
  if (card !== undefined && !base.units[card]) throw new Error(`drop3Variant: ${id}: no unit ${card}`);
  const units: Record<CardId, UnitDef> = { ...base.units };
  for (const u of Object.values(base.units)) if ((card === undefined || u.id === card) && hasKind(u, kind)) units[u.id] = kindOff3(u, kind);
  const out = Object.freeze({ ...base, units, hash: `${base.hash}~${id}` }) as CompiledContent;
  byId.set(id, out);
  return out;
}
