# FIX55-OPPONENTS → UI: the found-player VS fixture carries the levels it plays

**From:** FIX55-OPPONENTS (item 55 P5; review round 2, FIX 2).
**To:** the owner of `src/ui/screens/fixtures/matches.ts` (UI screens).
**Status:** open. A tested diff; one fixture, no product code.

Since design-1, VS shows a found player's true mean card level ("Plan Lv"), read from the spec's per-card levels.
The dev gallery's `#screens/vs-player` fixture keeps the fake side's level map at 1 under `level: 4`, so the gallery
reads "Plan Lv 1.0" next to "1,064 Arena 4", which the game never shows. The diff gives the fixture's cards the spread
the game draws around its level (each card −1, 0 or +1): the gallery then reads "Plan Lv 3.9" (3.875, checked with
`opponentPlanLevel` on the fixture). Checked: eslint clean, applies to `fix55-opponents` after push 3.

```diff
diff --git a/src/ui/screens/fixtures/matches.ts b/src/ui/screens/fixtures/matches.ts
index 2922c5b1..0f5f5a25 100644
--- a/src/ui/screens/fixtures/matches.ts
+++ b/src/ui/screens/fixtures/matches.ts
@@ -53,9 +53,19 @@ export function fixtureOpponent(content: Content, which: OpponentFixture): Oppon
   switch (which) {
     case 'player': {
       const bot = opponent({ generalId: 'commander:kettle:bonker', displayName: FIXTURE_PLAYER.name, tier: 3, level: 4, format: 'short' });
+      // Item 55 design-1: VS reads a found player's per-card levels (its level, each card −1, 0 or +1), so the
+      // fixture carries the spread the game draws around its level 4 (VS reads "Plan Lv 3.9").
+      const spread = [-1, 0, 0, 1, 0, 0, -1];
+      const levels = { ...bot.side.levels };
+      Object.keys(bot.side.loadouts)
+        .sort()
+        .flatMap((age) => [...(bot.side.loadouts[age as 'stone']?.units ?? []), ...(bot.side.loadouts[age as 'stone']?.turrets ?? [])])
+        .forEach((id, i) => {
+          if (id !== null) levels[id] = bot.level + (spread[i % spread.length] ?? 0);
+        });
       return {
         ...bot,
-        side: { ...bot.side, label: FIXTURE_PLAYER.name, online: FIXTURE_PLAYER, look: { baseFlag: 'baseFlag.cogwheel', nationalFlag: 'nationalFlag.jp', baseSkins: {}, decorations: ['decoration.iron_brazier', null, null] } },
+        side: { ...bot.side, levels, label: FIXTURE_PLAYER.name, online: FIXTURE_PLAYER, look: { baseFlag: 'baseFlag.cogwheel', nationalFlag: 'nationalFlag.jp', baseSkins: {}, decorations: ['decoration.iron_brazier', null, null] } },
       };
     }
     case 'general':
```
