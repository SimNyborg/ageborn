# d3-ui: the War Path's Dive teaching node (dev patch for drop 3's switch-on commit)

From UI-3 (signatures drop 3, PLAN-3 6.8). For the lead, at the switch-on commit. Not applied anywhere: the live War
Path rows stay frozen until then (PLAN-3 section 7, the owners table).

**Superseded (2027-01-01):** the lead ruled that Boomsworth fields the Dive Bomber (AI-3, `d3-ai`). The node is now
drop 3's own meta patch (`drop3Modern.meta.warPathLevels`, with the tip in `warpath.en.json`), not a change to the live
rows; it merges after AI-3. The patch below is kept for the record.

## What it does

PLAN-3 6.8 asks for two teaching nodes: Dive in early Modern, and the EMP switch in the Future's City half. This patch
is the first. The second waits for item 15's region rework (6.8), so it is not here.

- `wp.modern.l02` ("Trench Lines", Level 2 of the Modern region, Sgt. Boomsworth, the Industrial and Modern window)
  gets `teaches: 'dive'`. Boomsworth is the only Modern General besides the Warden whose plan holds the Dive Bomber
  (`generals.ts`, his `modern` loadout), and level 2 is the earliest Modern level he plays.
- The Level preview then shows the tip, and the map draws the node as a story disc (`nodeKind` in
  `src/ui/screens/model/warPath.ts`), like the other teaching levels.
- One string, `warPath.teach.dive`: "The Dive Bomber marks a shadow: move off it, or shoot it down." It names the card
  (as the tip names the boss or the Hold flag elsewhere), says what the player sees (the shadow, as the first-seen
  caption `hint.sig.dive` does) and gives the two answers. It fits one line on the phone's Level preview.

No sim, AI or save change. The level's id, format, General, tier, goals and rewards stay as they are.

## A precondition: Boomsworth never sends the Dive Bomber today

Before this patch can teach anything, the plane has to show up on that level. Today it does not:

- 16 headless matches on drop-3 content (`dropContent(3)`), Boomsworth's own War Plan at the level's tier and bot level
  against the Echo bot on the tools' baseline plan: 8 seeds on `wp.modern.l02` (tier V) and 8 on `wp.modern.l09` (tier VI). Boomsworth reached
  the Modern Age in every match (at 85-110 s) and trained trench raiders, mortar teams, bazooka troopers, tankettes and
  radio operators, but no Dive Bomber in any of them, so no dive.
- Adding `dive_bomber` to his `signatureCards` changed nothing in 6 more matches (the same trains, seed for seed).
- REVIEW-D3V saw the same in a real Quick Battle: the Dive Bomber had to be queued for Boomsworth by hand.

So a tip on this level would promise a plane the player never meets. Two ways out, for the lead to choose:

1. AI-3 (or the AI's owner) makes Boomsworth field the Dive Bomber on that level often enough to teach it, for example
   a level or General bias toward his Epic once he is in Modern. Then apply this patch as it is.
2. If the bots should not change, cut the node: it is item 2 of PLAN-3's cut list, and the first-seen caption and the
   Info preview's dive beat still teach Dive.

UI-3 recommends 1, and checking it with the same headless count (a dive in most matches on `wp.modern.l02`) before the
switch-on. The script is small: `dropContent(3)`, the level's format, tier and bot level from `content.warPath`, the
General's `warPlan`, and a count of `dive` events with `phase: 'telegraph'`.

## How it was checked (patch applied on d3-ui at c591d9b3, then removed)

- Typecheck clean; 1,440 tests pass in `src/content`, `src/i18n`, `src/meta`, `src/ui/screens/warPath` and
  `src/ui/screens/model`.
- The Level preview on `?dev=1&sig=3`, through a scratch screen-gallery variant with Modern level 1 beaten (not part of
  the patch): `docs/signatures/reports/d3-ui/warpath-dive-tip-844.webp` and `warpath-dive-tip-1280.webp`.

## The diff

Applies on d3-ui at c591d9b3 (and on main-ipy06f at e698c8bf) with `git apply`.

```diff
diff --git a/src/content/raw/warPath.ts b/src/content/raw/warPath.ts
index 42c2d492..84927493 100644
--- a/src/content/raw/warPath.ts
+++ b/src/content/raw/warPath.ts
@@ -191,6 +191,8 @@ const TEACHES: Readonly<Record<string, string>> = {
   'wp.bronze.l03': 'troopsII',
   'wp.bronze.l06': 'command',
   'wp.medieval.l04': 'holdFlag',
+  // Signatures drop 3 (PLAN-3 6.8): Boomsworth's Dive Bomber, early in Modern
+  'wp.modern.l02': 'dive',
 };
 
 /** First-clear Amber (A18.7.8): 40, 60 on Hard-marked levels. */
diff --git a/src/i18n/warpath.en.json b/src/i18n/warpath.en.json
index 65aa80f7..226f6bea 100644
--- a/src/i18n/warpath.en.json
+++ b/src/i18n/warpath.en.json
@@ -173,7 +173,8 @@
       "evolve": "Two ages: evolve to the Bronze Age.",
       "troopsII": "Troops research now has rank II.",
       "command": "Try the Command research track.",
-      "holdFlag": "Drag the Hold flag; Fall back when losing."
+      "holdFlag": "Drag the Hold flag; Fall back when losing.",
+      "dive": "The Dive Bomber marks a shadow: move off it, or shoot it down."
     },
     "disclosure": {
       "boss": "Boss base: +50% HP and one extra turret"
```
