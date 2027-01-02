/**
 * The `upgradePaths` switch (queue item 12 prototype; `docs/design-history/item12-upgrade-paths.md` addendum A.2):
 * `import { withUpgradePaths } from '@/content/upgradePaths'`.
 *
 * A content overlay, like a signature drop: it replaces the War Council with War Council III and adds the turret path
 * table. It is **off in the live game** (`LIVE_UPGRADE_PATHS`): `src/content/index.ts` neither imports nor re-exports
 * this module, so the live content, its hash, stored replays and goldens do not change. Tools (`--upgrades 1`), tests
 * and the dev preview (`?dev=1&paths=1`) turn it on. Every sim rule it needs acts only when the content carries its
 * field, so content without the overlay plays exactly as before.
 *
 * The overlaid content gets its own 8-hex hash (of the base hash and the overlay's tables), so a replay on one never
 * plays on the other, and the overlay validates like any content.
 */
import type { FormatDef } from '@/contracts/content';
import type { FormatKind } from '@/contracts/ids';
import { hashCanonical } from '@/core/hash';
import { councilThree, turretPaths, UPGRADE_BOT_OPTIONS, type UpgradeBotOption } from './raw/upgradePaths';
import type { Content } from './types';
import { cloneData, deepFreeze } from './util';

export type { UpgradeBotOption } from './raw/upgradePaths';

/** The live game plays without upgrade paths until the switch-on commit (addendum A.2). */
export const LIVE_UPGRADE_PATHS = false;

/** The gate 2 bot options (addendum A.7), by name. */
export const UPGRADE_BOT_OPTION_IDS = Object.keys(UPGRADE_BOT_OPTIONS) as UpgradeBotOption[];

/**
 * A pace step of the overlay (ECON-MEASURE, item 12 gate 3): a change to the war clock of every format of one kind,
 * applied only on the overlay. `shiftMs` moves Overdrive, Siege and each Siege rope step by that much (negative:
 * earlier); the Final Bell stays where it is.
 */
export interface UpgradePaceStep {
  kinds: Partial<Record<FormatKind, { shiftMs: number }>>;
}

/**
 * The pace steps, by name. The default overlay plays {@link DEFAULT_UPGRADE_PACE}; a run can ask for another or for
 * none (`withUpgradePaths(c, null, null)`, the tools' `--upgrades-pace none`), which is the overlay as it was before
 * the ruling, kept for measuring.
 *
 * `fullWar`: Overdrive and Siege 30 s earlier in Full War (Overdrive 11:30, Siege 14:00, the rope's second step 15:00;
 * the Final Bell stays at 17:30). With the paths on, Full War runs 32 s longer than today [+24, +39] with nearly twice
 * the Final Bells (gate 3); with the step it is +1 s [-7, +9] with slightly fewer Bells (SIM 10.1.0, 3,000 tier V
 * mirrors per arm, `docs/reports/cloud-paths-pace.md`).
 */
export const UPGRADE_PACE_STEPS = {
  fullWar: { kinds: { full: { shiftMs: -30_000 } } },
} as const satisfies Record<string, UpgradePaceStep>;

export type UpgradePace = keyof typeof UPGRADE_PACE_STEPS;

/** The default overlay's pace step (PATHS-PACE ruling 1, `docs/feedback/paths-pace.md`). */
export const DEFAULT_UPGRADE_PACE: UpgradePace = 'fullWar';

/** The pace steps (ECON-MEASURE), by name. */
export const UPGRADE_PACE_IDS = Object.keys(UPGRADE_PACE_STEPS) as UpgradePace[];

/** `f` with its war clock shifted by `shiftMs` (Overdrive, Siege and the rope steps; never below 0; the Bell stays). */
function shiftClock(f: FormatDef, shiftMs: number): FormatDef {
  const at = (ms: number | null): number | null => (ms === null ? null : Math.max(0, ms + shiftMs));
  return {
    ...f,
    overdriveMs: at(f.overdriveMs),
    siegeMs: at(f.siegeMs),
    ...(f.escalation ? { escalation: f.escalation.map((e) => ({ ...e, atMs: Math.max(0, e.atMs + shiftMs) })) } : {}),
  };
}

/** The formats with a pace step applied (a fresh table; formats of other kinds are shared). */
function pacedFormats(formats: Content['formats'], step: UpgradePaceStep): Content['formats'] {
  const out: Record<string, FormatDef> = {};
  for (const [id, f] of Object.entries(formats) as [string, FormatDef][]) {
    const k = f.kind !== undefined ? step.kinds[f.kind] : undefined;
    out[id] = k ? shiftClock(f, k.shiftMs) : f;
  }
  return out as Content['formats'];
}

const cache = new WeakMap<Content, Map<string, Content>>();

/** Is this content the `upgradePaths` overlay (it carries the turret path table)? */
export function hasUpgradePaths(c: { turretPaths?: unknown }): boolean {
  return c.turretPaths !== undefined;
}

/**
 * `base` with War Council III and the turret paths (compiled once per base content and bot option, then frozen).
 * Works on any compiled content (the live content or a signature drop's); applying it to an overlaid content returns
 * that content. `bot` adds one of the gate 2 bot options (A.7) to the turret path table, which only the AI reads; the
 * option is part of the hash, so a replay recorded with one never plays with another. `pace` is the pace step
 * ({@link UPGRADE_PACE_STEPS}; default {@link DEFAULT_UPGRADE_PACE}, `null` for none); it is part of the hash too, and
 * with `null` the overlay is exactly the one before the ruling (same hash).
 */
export function withUpgradePaths(base: Content, bot: UpgradeBotOption | null = null, pace: UpgradePace | null = DEFAULT_UPGRADE_PACE): Content {
  if (hasUpgradePaths(base)) return base;
  const key = `${bot ?? ''}|${pace ?? ''}`;
  let byBot = cache.get(base);
  const hit = byBot?.get(key);
  if (hit) return hit;
  const research = cloneData(councilThree);
  const paths = bot === null ? cloneData(turretPaths) : { ...cloneData(turretPaths), bot: cloneData(UPGRADE_BOT_OPTIONS[bot]) };
  const step = pace === null ? null : UPGRADE_PACE_STEPS[pace];
  // Without a pace step the hash input is the pre-ruling overlay's (a step adds its own field).
  const hash = hashCanonical({ base: base.hash, overlay: 'upgradePaths', research, turretPaths: paths, ...(step ? { pace: { id: pace, step } } : {}) });
  const formats = step ? pacedFormats(base.formats, step) : base.formats;
  const c = deepFreeze({ ...base, hash, research, turretPaths: paths, formats }) as Content;
  if (!byBot) {
    byBot = new Map();
    cache.set(base, byBot);
  }
  byBot.set(key, c);
  return c;
}
