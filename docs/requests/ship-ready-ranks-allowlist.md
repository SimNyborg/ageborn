# Request: drop the "Lieutenant" allow-list from the rank-name clash test (SHIP-READY to the content tests' owner)

**From:** SHIP-READY (`ship-ready`), design 6.9's copy pass on the rank names. **To:** the owner of
`src/content/test/ranks.test.ts` (WP1/WP12), or the orchestrator. **Status:** proposed, with the exact diff below.

## Why

The copy pass renames rank 17 (`lieutenant`) from "Lieutenant" to "Adjutant", so no rank name equals War Path's role
label "Lieutenant" any more. The test still filters that one clash out; the filter now matches nothing, and it would
quietly let the overlap come back. With the copy pass applied the test passes without it (checked).

## The diff

```diff
--- a/src/content/test/ranks.test.ts
+++ b/src/content/test/ranks.test.ts
@@ it('no rank name equals any other name in the game (cards, Generals, titles, frames, banners, arenas ...)', () => {
     walk(strings, '');
     for (const [file, json] of Object.entries(uiStrings)) if (!file.endsWith('/content.en.json')) walk(json, `${file}:`);
-    // A War Path level's role label ("Lieutenant": a mini-boss level) is a word, not a name; noted for the copy pass
-    expect(clash.filter((c) => !c.endsWith('.warPath.role.lieutenant: Lieutenant'))).toEqual([]);
+    expect(clash).toEqual([]);
   });
```
