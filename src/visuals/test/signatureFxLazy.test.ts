/**
 * Drop 3's effect players load with their drop (the R5 review's follow-up, POLISH-PERF): `signatureRecipes3.ts` is a
 * dynamic import the app makes only for content with drop 3. The drop's recipes stay in `signatureRecipes.ts` (ids,
 * durations, loops), so `FX_RECIPES` and the manifest are the same with or without it; before it loads a drop-3 recipe
 * plays nothing. The setup file loads it for the other tests, so a fresh module graph is used here.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { signatureFxVariants, type CustomFxContext, type FxRecipe } from '../effects/recipes';
import { SIGNATURE_FX_IDS_3 } from '../effects/signatureRecipes';

beforeEach(() => {
  vi.resetModules();
});

async function fresh() {
  const sig = await import('../effects/signatureRecipes');
  const recipes = await import('../effects/recipes');
  const manifest = await import('../manifest');
  return { sig, recipes, manifest };
}

const head = (r: FxRecipe): unknown => [r.id, r.durationMs, r.maxInstances ?? null, r.loops ?? false, typeof r.custom];
// a context no player gets far with: the test only needs to know whether one ran
const ctx = { o: {}, play: () => undefined } as unknown as CustomFxContext;

describe("drop 3's effect players load with their drop", () => {
  it('leave the recipes, their order and the manifest as they are before the load', async () => {
    const { sig, recipes, manifest } = await fresh();
    expect(sig.drop3FxLoaded()).toBe(false);
    const drop3 = recipes.FX_RECIPES.filter((r) => (SIGNATURE_FX_IDS_3 as readonly string[]).includes(r.id));
    expect(drop3.map((r) => r.id).sort()).toEqual([...SIGNATURE_FX_IDS_3].sort());
    const entries = (m: Record<string, unknown>): string => JSON.stringify(SIGNATURE_FX_IDS_3.map((id) => m[id]));
    const before = { heads: drop3.map(head), manifest: entries(manifest.MANIFEST), ids: recipes.FX_RECIPES.map((r) => r.id) };

    // the players, as the setup loaded them, declare the same heads in the same order
    const lazy = await import('../effects/signatureRecipes3');
    const cache = new Map<string, FxRecipe>();
    const cached = (key: string, make: () => FxRecipe): FxRecipe => cache.get(key) ?? (cache.set(key, make()), cache.get(key)!);
    const k = {} as Parameters<typeof lazy.drop3FxRecipes>[0];
    expect(lazy.drop3FxRecipes(k, cached).map(head)).toEqual(before.heads);

    await sig.loadDrop3Fx();
    expect(sig.drop3FxLoaded()).toBe(true);
    expect(recipes.FX_RECIPES.filter((r) => (SIGNATURE_FX_IDS_3 as readonly string[]).includes(r.id)).map(head)).toEqual(before.heads);
    expect(recipes.FX_RECIPES.map((r) => r.id)).toEqual(before.ids);
    expect(entries(manifest.MANIFEST)).toBe(before.manifest);
  });

  it('play nothing before the load and the drop\'s player after it', async () => {
    const { sig, recipes } = await fresh();
    const blast = recipes.FX_RECIPE_BY_ID.get('fx.fuse_blast')!;
    const played: string[] = [];
    const c = { ...ctx, play: (r: FxRecipe) => played.push(r.id) } as unknown as CustomFxContext;
    // a dev build says once per id that the effect drew nothing (R5 review, nit 3)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const none = blast.custom!(c);
    blast.custom!(c);
    expect([none.done, played]).toEqual([true, []]);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('fx.fuse_blast');
    warn.mockRestore();
    await sig.loadDrop3Fx();
    const fx = blast.custom!(c);
    // the blast plays its ground ring and its fire as plain recipes, then is done
    expect(fx.done).toBe(true);
    expect(played).toHaveLength(2);
  });

  it("hand the colour-rule test the drop's variants once loaded", async () => {
    const { sig, recipes } = await fresh();
    const before = recipes.signatureFxVariants().map((r) => r.id);
    await sig.loadDrop3Fx();
    const after = recipes.signatureFxVariants().map((r) => r.id);
    // the same list as the setup's module graph (the drop loaded up front) hands out
    expect(after).toEqual(signatureFxVariants().map((r) => r.id));
    expect(after.slice(0, before.length)).toEqual(before);
    // 28 per motion setting (four Overrun kicks, two heals, hand and two glances, 3 sizes x fire and dud, 3 ground rings, 2 bomb sizes x bomb and spoil,
    // 2 wall heights x off and on, the screen's off and on), times lite x reduce
    expect(after.length - before.length).toBe(132);
  });
});
