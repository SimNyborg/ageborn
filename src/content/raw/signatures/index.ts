/**
 * The release switch of the signature drops (DESIGN A18.17.13, queue items 51 and 52; docs/signatures/PLAN.md).
 *
 * A drop's rows live here as an overlay, one module per drop (`drop1.ts`): patches of existing unit rows, new
 * unit rows (the Legion), economy patches (`formation.links`) and meta-table patches (General plans, the roster
 * shape, the arena gating), plus the Card Album entries and lore lines the drop adds. The overlay applies only
 * when asked: the live game compiles with {@link LIVE_OVERLAYS} applied (none until drop 1 ships), so the live
 * content, its hash, stored replays, the counter matrix and goldens 01-17 cannot move before the switch. Every
 * drop the live game does not play is reached through `src/content/drops.ts` (`contentFor({ signatures: 1 })`), a
 * separate entry, so the live game's content chunk holds no drop data.
 *
 * At the switch-on (the lead's commit) {@link LIVE_SIGNATURE_DROP} becomes 1 and {@link LIVE_OVERLAYS} `[drop1]`
 * (`signatures.test.ts` checks that the two agree), with `SIM_VERSION` 11.0.0 and the regenerated counter matrix
 * (PLAN section 7).
 *
 * Types and pure functions only: {@link applyOverlays} returns patched copies and never mutates its inputs.
 */
import type { AttackDef, EconomyRules, UnitDef } from '@/contracts/content';
import type { AgeId, CardId } from '@/contracts/ids';
import type { AgeRosterShape, GeneralId, MetaTables, WarPathLevel } from '../../types';
import { cloneData } from '../../util';
import type { RawAgeTables, RawContent } from '../types';

/** The highest signature drop the live game plays (0: none; 1 once drop 1 ships, A18.17.13). */
export const LIVE_SIGNATURE_DROP = 0;

/** A patch of one attack: a shallow merge; a field set to `undefined` is removed (the Woolly Rhino's cleave). */
export type AttackPatch = { readonly [K in keyof AttackDef]?: AttackDef[K] | undefined };

/**
 * A patch of one unit row, by id: a shallow merge over the row (an array field such as `abilities` replaces
 * the whole array; a field set to `undefined` is removed), then `attackPatches` merge into single attacks by
 * index, so a patch names only what the drop changes and every other number stays today's.
 */
export type UnitPatch = { readonly [K in keyof Omit<UnitDef, 'id' | 'kind' | 'age'>]?: UnitDef[K] | undefined } & {
  readonly attackPatches?: Readonly<Record<number, AttackPatch>>;
};

/** A deep patch of a plain-object table: objects merge key by key; arrays and numbers replace; `undefined` removes. */
export type DeepPatch<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { readonly [K in keyof T]?: DeepPatch<T[K]> | undefined }
    : T;

/** One troop swapped in a General's War Plan (A18.17.11: "the Legion in place of the Amazon Rider"). */
export interface PlanSwap {
  readonly general: GeneralId;
  readonly age: AgeId;
  /** The troop that leaves its slot. */
  readonly out: CardId;
  /** The troop that takes the slot. */
  readonly in: CardId;
}

/**
 * One War Path level's drop patch (R2F, PLAN.md 10.9): what its level sheet teaches (a `warPath.teach.<id>` tip, A18.7.5;
 * A18.17.9's teaching node per drop) and the opponent's card level (A6.8), the War Path line's lever (5% a level, A5.1).
 * Fields left out keep the level's own value.
 */
export type WarPathLevelPatch = Readonly<Partial<Pick<WarPathLevel, 'teaches' | 'botLevel'>>>;

/** Patches of the meta tables (`src/content/index.ts` `metaTables`). */
export interface MetaPatch {
  /** Ages whose roster shape the drop changes, replaced whole (Bronze 8 / 6 / 5 / 2 with the Legion). */
  readonly rosterShape?: Readonly<Partial<Record<AgeId, AgeRosterShape>>>;
  /** New content-wave cards and the arena that first drops each (`cardArena.ts`). */
  readonly cardArena?: Readonly<Record<CardId, number>>;
  /** Troops swapped in the Generals' War Plans. */
  readonly planSwaps?: readonly PlanSwap[];
  /** War Path levels the drop patches, by level id (`wp.stone.l02`): see {@link WarPathLevelPatch}. */
  readonly warPathLevels?: Readonly<Record<string, WarPathLevelPatch>>;
}

/** One signature drop's overlay (A18.17.13). */
export interface SignatureOverlay {
  /** The drop number (1, 2, 3): drop n applies on top of drops 1..n-1. */
  readonly drop: number;
  /**
   * True when the patches are deltas over item 15's merged Future rows (drop 3's, PLAN-3 7a): the tables must be merged
   * (no Cosmic table left), by `applyMerge15` or because the merge is live. On others {@link applyOverlay} throws.
   */
  readonly mergedRows?: true;
  /** Patches of existing unit rows by id (see {@link UnitPatch}). */
  readonly units: Readonly<Record<CardId, UnitPatch>>;
  /** New unit rows, appended to their age's table in this order. */
  readonly newUnits: readonly UnitDef[];
  /** Economy patch (`formation.links`, A18.17.5). */
  readonly economy?: DeepPatch<EconomyRules>;
  /** Meta-table patches. */
  readonly meta?: MetaPatch;
  /** Cards appended to the Card Album, in this order (`album.ts`: each gets the next free number). */
  readonly album?: readonly CardId[];
  /** Ages whose flavour line the drop replaces, with the new string key (the Bronze lore line, A18.17.6). */
  readonly ageFlavourKeys?: Readonly<Partial<Record<AgeId, string>>>;
}

/**
 * The overlays the live game plays, drops 1..{@link LIVE_SIGNATURE_DROP} in order: none until drop 1 ships. They are
 * the only drop data the live content chunk holds; the switch-on imports `drop1` here and lists it. Every defined
 * drop is listed in `src/content/drops.ts` (`SIGNATURE_DROPS`).
 */
export const LIVE_OVERLAYS: readonly SignatureOverlay[] = [];

/**
 * The overlays that make up drop `drop` out of `overlays`, the list of drops 1..n in order (drops 1..drop). Throws on
 * a drop the list does not define.
 */
export function overlaysUpTo(drop: number, overlays: readonly SignatureOverlay[]): SignatureOverlay[] {
  if (!Number.isInteger(drop) || drop < 0 || drop > overlays.length) {
    throw new Error(`Unknown signature drop ${drop} (defined: 0-${overlays.length})`);
  }
  overlays.forEach((o, i) => {
    if (o.drop !== i + 1) throw new Error(`Signature overlay ${i + 1} says it is drop ${o.drop}`);
  });
  return overlays.slice(0, drop);
}

const isPlain = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A shallow merge that removes the keys the patch sets to `undefined`. */
function shallowMerge<T extends object>(base: T, patch: object): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) delete out[k];
    else out[k] = v;
  }
  return out as T;
}

/** A deep merge (see {@link DeepPatch}); returns fresh objects along the patched paths. */
function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlain(patch) || !isPlain(base)) return patch as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) delete out[k];
    else out[k] = k in out ? deepMerge(out[k], v) : v;
  }
  return out as T;
}

/** One unit row with its patch applied (a fresh copy; the row and the patch are not touched). */
export function patchUnit(u: UnitDef, patch: UnitPatch): UnitDef {
  const { attackPatches, ...fields } = patch;
  const merged = shallowMerge(u, fields);
  if (attackPatches) {
    for (const k of Object.keys(attackPatches)) {
      const i = Number(k);
      const a = merged.attacks[i];
      if (!Number.isInteger(i) || a === undefined) throw new Error(`Signature patch of "${u.id}": no attack ${k}`);
    }
    merged.attacks = merged.attacks.map((a, i) => {
      const p = attackPatches[i];
      return p ? shallowMerge(a, p) : a;
    });
  }
  return cloneData(merged);
}

/**
 * One overlay on top of the given tables, as patched copies (the inputs are never mutated). `applyOverlays` chains it;
 * `src/content/drops.ts` also calls it to apply the drops that come after item 15's merge (PLAN-3 7a).
 */
export function applyOverlay(raw: RawContent, meta: MetaTables, o: SignatureOverlay): { raw: RawContent; meta: MetaTables } {
  if (o.mergedRows === true && raw.ages.some((t) => t.age === 'cosmic')) {
    throw new Error(`drop ${o.drop}'s Future patches need merged rows: build it with item 15's merge (\`contentFor\`)`);
  }
  const seen = new Set<CardId>();
  const ages: RawAgeTables[] = raw.ages.map((t) => {
    const units = t.units.map((u) => {
      const p = o.units[u.id];
      if (!p) return u;
      seen.add(u.id);
      return patchUnit(u, p);
    });
    for (const n of o.newUnits) if (n.age === t.age) units.push(cloneData(n));
    return { ...t, units };
  });
  for (const id of Object.keys(o.units)) {
    if (!seen.has(id)) throw new Error(`Signature drop ${o.drop} patches unknown unit "${id}"`);
  }
  for (const n of o.newUnits) {
    if (!raw.ages.some((t) => t.age === n.age)) throw new Error(`Signature drop ${o.drop}: no ${n.age} table for "${n.id}"`);
    if (raw.ages.some((t) => t.units.some((u) => u.id === n.id))) throw new Error(`Signature drop ${o.drop}: unit "${n.id}" exists already`);
  }
  const economy = o.economy ? deepMerge(raw.economy, o.economy) : raw.economy;
  const outRaw: RawContent = { ...raw, ages, economy: cloneData(economy) };

  const m = o.meta;
  if (!m) return { raw: outRaw, meta };
  const outMeta: MetaTables = { ...meta };
  if (m.rosterShape) outMeta.rosterShape = { ...meta.rosterShape, ...cloneData(m.rosterShape) };
  if (m.cardArena) outMeta.cardArena = { ...meta.cardArena, ...m.cardArena };
  if (m.planSwaps && m.planSwaps.length > 0) {
    const generals = cloneData(meta.generals);
    for (const s of m.planSwaps) {
      const l = generals.list[s.general]?.warPlan?.[s.age];
      if (!l || !l.units.includes(s.out)) throw new Error(`Signature drop ${o.drop}: "${s.out}" is not in ${s.general}'s ${s.age} plan`);
      l.units = l.units.map((x) => (x === s.out ? s.in : x));
    }
    outMeta.generals = generals;
  }
  if (m.warPathLevels) {
    const levels = { ...meta.warPath.levels };
    for (const [id, patch] of Object.entries(m.warPathLevels)) {
      const was = levels[id];
      if (!was) throw new Error(`Signature drop ${o.drop}: no War Path level "${id}"`);
      if (patch.botLevel !== undefined && (!Number.isInteger(patch.botLevel) || patch.botLevel < 1)) {
        throw new Error(`Signature drop ${o.drop}: ${id}'s bot level ${patch.botLevel} is not a card level`);
      }
      const level: WarPathLevel = cloneData(was);
      if (patch.teaches !== undefined) level.teaches = patch.teaches;
      if (patch.botLevel !== undefined) level.botLevel = patch.botLevel;
      levels[id] = level;
    }
    outMeta.warPath = { ...meta.warPath, levels };
  }
  return { raw: outRaw, meta: outMeta };
}

/**
 * The raw tables and meta tables with signature drops 1..`drop` of `overlays` applied, as patched copies (the inputs
 * are never mutated; unpatched rows are shared). Drop 0 returns the inputs themselves. `src/content/drops.ts` binds
 * it to every defined drop (`applySignatures`).
 */
export function applyOverlays(
  raw: RawContent,
  meta: MetaTables,
  drop: number,
  overlays: readonly SignatureOverlay[],
): { raw: RawContent; meta: MetaTables } {
  let out = { raw, meta };
  for (const o of overlaysUpTo(drop, overlays)) out = applyOverlay(out.raw, out.meta, o);
  return out;
}
