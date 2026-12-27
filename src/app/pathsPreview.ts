/**
 * The service loaders of the upgrade paths preview (`?dev=1&paths=1`, `pathsSwitch.ts`): the content with War
 * Council III and the turret paths on top of whatever the other loaders give (the live content, or a signature
 * drop's), the meta rules bound to it, and a save of the preview's own, started as a copy of the player's.
 *
 * Dev builds and the owner preview only: `buildServices` loads this module behind
 * `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__`, so the live build never reaches `@/content/upgradePaths`.
 */
import type { CardId, CompiledContent, Side, Sim } from '@/contracts';
import type { Content } from '@/content/types';
import { withUpgradePaths } from '@/content/upgradePaths';
import { createMeta } from '@/meta';
import { browserStorage, createBrowserSaveStore, SAVE_KEYS } from '@/save';
import { pathsStorage, seedPathsSave } from './pathsSwitch';
import type { Loaders } from './services';
import { previewStorage, type PreviewLike } from './sigSwitch';

/** `base` with the content, meta and save of the paths preview (on top of a signature drop's when `drop` > 0). */
export function pathsLoaders(base: Loaders, drop: PreviewLike): Loaders {
  // One overlay for the content and the meta, so both see the same object.
  let made: Promise<CompiledContent> | null = null;
  const real = base.content.real;
  const content = (): Promise<CompiledContent> => {
    if (!real) return Promise.reject(new Error('[services] no real content to preview the upgrade paths on'));
    // the real loaders give the full `Content` (`@/content`), which the overlay copies
    made ??= real().then((c) => withUpgradePaths(c as Content));
    return made;
  };
  return {
    ...base,
    content: { ...base.content, real: content },
    meta: { ...base.meta, real: async () => createMeta(await content()) },
    save: {
      ...base.save,
      real: async () => {
        const { storage, available } = browserStorage();
        if (!available) return createBrowserSaveStore({ storage, storageUnavailable: true });
        const under = previewStorage(storage, drop);
        seedPathsSave(under, [SAVE_KEYS.slotA, SAVE_KEYS.slotB]);
        return createBrowserSaveStore({ storage: pathsStorage(under, true) });
      },
    },
  };
}

/**
 * Dev hooks of the preview (`window.__agebornDev.paths`, `?dev=1&paths=1`): set up a battle on screen for a look,
 * the way the e2e tests and screenshots need it. `sim()` is the battle on screen's sim, or null.
 */
export async function pathsDevHooks(sim: () => Sim | null): Promise<Record<string, (...a: never[]) => unknown>> {
  const d = await import('@/sim/debug');
  const on = (f: (s: Sim) => void): boolean => {
    const s = sim();
    if (!s) return false;
    f(s);
    return true;
  };
  return {
    gold: (side: Side, gold: number) => on((s) => d.devSetGold(s, side, gold)),
    grant: (side: Side, pick: string) => on((s) => d.devGrantResearch(s, side, pick)),
    turret: (side: Side, mount: number, card: CardId) => on((s) => d.devPlaceTurret(s, side, mount, card)),
    spawn: (side: Side, card: CardId, p: number, level?: number) =>
      on(
        (s) =>
          void d.devSpawn(s, side, card, {
            p,
            ...(level !== undefined ? { level } : {}),
          }),
      ),
    xp: (side: Side, xp: number) => on((s) => d.devSetXp(s, side, xp)),
    clear: () => on((s) => d.devClearLane(s)),
    /** Jumps a side to age index `i` without an evolve (opens the window's ranks for a look; the tray stays). */
    age: (side: Side, i: number) =>
      on((s) => {
        (s.state.sides[side] as { ageIndex: number }).ageIndex = i;
      }),
  };
}
