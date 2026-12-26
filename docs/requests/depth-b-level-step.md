# Request (DEPTH-B → P5, the owner of `meta/matchmaking.ts` and VS; and the Settings and i18n owners): the level step's call sites

**From:** DEPTH-B (item 58 phase B, change 3 step 6), 2026-12-25.
**To:** P5 (branch fix55-opponents: `src/meta/matchmaking.ts`, `src/ui/screens/vs/VsScreen.tsx`); the owners of
`src/meta/rewards.ts`, `src/meta/warChest.ts` and `src/ui/screens/model/progress.ts` (section 6, on hold),
`src/ui/screens/settings/SettingsScreen.tsx` and `src/i18n/ui.en.json`.
**Status:** sections 1-5 ready to apply; section 6 on hold (Ladder only, depth-b round 4). Every change below is behind `DEPTH_B_LIVE` (`src/core/depthB.ts`, off), so applying it
changes nothing until the switch goes on. The base functions and their tests are on branch `depth-b`:
`src/meta/levelStep.ts`, `src/meta/test/levelStep.test.ts`, the table `src/content/levelStep.ts`
(`LEVEL_STEP_LADDER`) and `tools/test/depthB.test.ts` (the rating model picks what the meta function picks).

## What it does

The owner said yes on 2026-12-25 (item 58 question 3): on the Ladder, matchmaking picks the bot's tier and its card
level together, within ±2 of the arena's level and never above L10, nearest to the player's hidden rating + card edge
− 70 (`pickTierAndLevel`). MMR then moves against the opponent's shown rating (`opponentRating`,
`updateMmrVsRating`): the tier's anchor less the player's card edge over the bot's actual level. VS shows "Cards Lv +1"
or "+2" when the bot's cards are above the arena's level, for a labelled AI and a found player alike, and Settings ›
About gets one line. The measured case is in `docs/reports/cloud-depth-b.md` (step 6, the ranks P0 criterion 3).

With the switch on, the commander's ±1 level roll (`arenas.ladder.levelRollBp`) no longer sets the level, but its
draw stays, so the seeded stream (name, favourite card) is the same as today. The Warden keeps his fixed tier and
level (no step), as do Conquest, the Daily, Skirmish, the War Path and the tutorial.

## 1. `src/meta/matchmaking.ts`

```diff
@@ imports
-import { chanceBp, fnv1a32, pick, pickWeighted, seedSfc32, type Sfc32State } from '@/core';
+import { chanceBp, DEPTH_B_LIVE, fnv1a32, pick, pickWeighted, seedSfc32, type Sfc32State } from '@/core';
-import { commanderName, isReleased, levelChapter, type ArenaDef, type Content, type DailyDifficulty, type GeneralDef, type GeneralId } from '@/content';
+import { commanderName, isReleased, levelChapter, LEVEL_STEP_LADDER, type ArenaDef, type Content, type DailyDifficulty, type GeneralDef, type GeneralId } from '@/content';
+import { levelStepArena, pickTierAndLevel } from './levelStep';
-import { starterLoadout, activePlan } from './warplan';
+import { starterLoadout, activePlan, planAverageLevelCenti } from './warplan';

@@ function ladderGeneral(...)
   const ages = formatAges(t, format);
-  const level = clampLevel(t, arena.botLevel);
+  // Item 58 step 6: the level step's level when the Ladder picked one (`extra.level`), else the arena's.
+  const level = clampLevel(t, extra.level ?? arena.botLevel);

@@ function commander(...)
   const roll = t.arenas.ladder.levelRollBp;
   const delta = [-1, 0, 1][pickWeighted(rng, [roll.minus, roll.zero, roll.plus])] ?? 0;
-  const level = clampLevel(t, arena.botLevel + delta);
+  // Item 58 step 6: the level step replaces the ±1 roll; the roll still draws, so the stream after it is unchanged.
+  const level = clampLevel(t, extra.level ?? arena.botLevel + delta);

@@ function ladderOpponent(...)
   const warmUp = s.lossStreak >= rules.lossProtection.streak;
-  const base = ladderTier(s.mmr, arena, rules);
+  // Item 58 step 6 (behind DEPTH_B_LIVE): tier and card level together, nearest rating + edge − 70, ±2 levels.
+  const step = DEPTH_B_LIVE ? pickTierAndLevel(LEVEL_STEP_LADDER, { mmr: s.mmr, planAvgCenti: planAverageLevelCenti(s, t, format), ...levelStepArena(t, arena) }) : null;
+  const base = step ? step.tier : ladderTier(s.mmr, arena, rules);
   const tier = warmUp ? Math.max(0, base - rules.lossProtection.tierDrop) : base;
@@
-  const extra = { warmUp };
+  const extra = { warmUp, ...(step ? { level: step.level } : {}) };
```

`SpecParts.level` already exists, so `extra.level` needs no type change. The Warden's branch passes no `extra` and
keeps his level. Tests to add in `src/meta/test/matchmaking.test.ts` once the switch is on (or with the switch mocked):
a save whose plan averages two levels above the arena's gets a bot within ±2 of the arena's level; the level never
passes `economy.maxLevel`; with the switch off the opponent is byte-identical to today's (the existing goldens).

## 2. `src/meta/rewards.ts`

```diff
@@ imports
-import { updateMmr } from './mmr';
+import { updateMmr } from './mmr';
+import { DEPTH_B_LIVE } from '@/core';
+import { LEVEL_STEP_LADDER } from '@/content';
+import { opponentRating, updateMmrVsRating } from './levelStep';
+import { arenaOf } from './tables';

@@ function ladder(...)
-    mmr: updateMmr(s.mmr, r.opponent.tier, result, rules),
+    // Item 58 step 6: MMR moves against the opponent's shown rating (its anchor less the player's card edge).
+    mmr: DEPTH_B_LIVE
+      ? updateMmrVsRating(s.mmr, opponentRating(LEVEL_STEP_LADDER, r.opponent.tier, r.opponent.level, planAverageLevelCenti(s, t, r.opponent.format), arenaOf(s, t).botLevel), result, rules)
+      : updateMmr(s.mmr, r.opponent.tier, result, rules),
```

`s` is the save before the match, so the plan average and the arena are the ones matchmaking read.

## 3. `src/ui/screens/vs/VsScreen.tsx`

```diff
@@ imports
+import { DEPTH_B_LIVE } from '@/core';
+import { arenaOf } from '../model/progress';

@@ after `const tutorial = request.mode === 'tutorial';`
+  // Item 58 step 6: a Ladder bot whose cards the level step raised above the arena's level says so on VS.
+  const cardsLift = DEPTH_B_LIVE && (request.mode === 'ladder' || online) ? Math.max(0, o.level - arenaOf(s, content).botLevel) : 0;

@@ the found player's card, after the `vs-foe-level` span
             <span class="vs__level" data-testid="vs-foe-level">
               {t('ui.vs.planLevel', { n: formatInt(o.level, locale) })}
             </span>
+            {cardsLift > 0 ? <Pill tone="neutral" testid="vs-cards-lift">{t('ui.vs.cardsLift', { n: cardsLift })}</Pill> : null}

@@ the AI card, after the `vs-ai-level` span (inside `vs__row`)
                 <span class="vs__level" data-testid="vs-ai-level">
                   {t('ui.vs.aiLevel', { n: o.level })}
                 </span>
               )}
+              {cardsLift > 0 ? <Pill tone="neutral" testid="vs-cards-lift">{t('ui.vs.cardsLift', { n: cardsLift })}</Pill> : null}
```

`online` is the screen's own `onlineOf(o)` (the Ranked found player). Check both cards on phone landscape (844×390) and desktop (1280×720): the pill must not push the level or
the flags out of the card.

## 4. `src/ui/screens/settings/SettingsScreen.tsx`

```diff
@@ imports
+import { DEPTH_B_LIVE } from '@/core';

@@ the About list
               <li>{t('ui.ai.adapts')}</li>
+              {DEPTH_B_LIVE ? <li data-testid="about-level-step">{t('ui.ai.levelStep')}</li> : null}
               <li>{t('ui.settings.offline')}</li>
```

## 5. `src/i18n/ui.en.json`

```diff
@@ "ai": { ... }
       "adapts": "Opponent difficulty adapts to your recent results.",
+      "levelStep": "Opponents' card levels can differ from your arena's to keep matches even.",
@@ "vs": { ... }
       "aiLevel": "Lv {n}",
+      "cardsLift": "Cards Lv +{n}",
```

Both strings follow `docs/copy-guide.md` (plain, no hype; the About line is the design's wording, item 58 3.3 step 6).
Danish comes with v1.1.

## 6. The skill tier reads the same anchors (`src/meta/warChest.ts`, `src/ui/screens/model/progress.ts`)

**On hold, do not apply (orchestrator, depth-b round 4, O2):** phase B is for the Ladder only for now, and the skill
tier serves only the War Path, Conquest and the Daily, so it keeps A6.8's formula with the switch on. The diff below
stays here for when those modes move to phase B; `skillTierFromAnchors` and its test stay in `src/meta/levelStep.ts`.

Item 58 change 3 step 5: "the skill tier (A15.9) reads the same anchors". The skill tier decides counting wins (a War
Path or Conquest win counts when the General's tier is at least skill tier − 2) and the Daily's default difficulty.
Today both functions use A6.8's formula, `round((MMR − 870) / 100)`; with the switch on, matchmaking reads the
anchors, so the skill tier must too, or an MMR of 900 reads tier 0 here while matchmaking sees tier III (998).
`skillTierFromAnchors(table, mmr)` in `src/meta/levelStep.ts` is the tier whose anchor is nearest MMR − 70 (ties to
the lower tier); on A6.8's even anchors it equals today's formula except at exact half steps (MMR 920, 1,020, ...,
1,820), where it takes the lower tier (a test checks both).

`src/meta/warChest.ts`:

```diff
-import { roundDiv } from '@/core';
+import { DEPTH_B_LIVE, roundDiv } from '@/core';
+import { LEVEL_STEP_LADDER } from '@/content';
+import { skillTierFromAnchors } from './levelStep';
 ...
 export function skillTier(mmr: number, t: Content): number {
+  if (DEPTH_B_LIVE) return skillTierFromAnchors(LEVEL_STEP_LADDER, mmr);
   const m = t.arenas.ladder.mmr;
   return Math.max(0, Math.min(10, roundDiv(Math.trunc(mmr) - m.tierOffset, m.tierDivisor)));
 }
```

`src/ui/screens/model/progress.ts` (the UI may not import `meta`, so the loop is repeated; the test below keeps the
two equal):

```diff
+import { DEPTH_B_LIVE } from '@/core';
+import { LEVEL_STEP_LADDER } from '@/content';
 ...
 export function skillTier(save: SaveDoc, content: Content): number {
+  if (DEPTH_B_LIVE) {
+    // As `skillTierFromAnchors` in `src/meta/levelStep.ts` (item 58 phase B): the nearest anchor to MMR − aim.
+    const { anchors, aim } = LEVEL_STEP_LADDER;
+    const target = Math.trunc(save.mmr) - aim;
+    let best = 0;
+    for (let t = 1; t < anchors.length; t += 1) {
+      if (Math.abs((anchors[t] as number) - target) < Math.abs((anchors[best] as number) - target)) best = t;
+    }
+    return best;
+  }
   const m = content.arenas.ladder.mmr;
```

A test in `src/ui/screens/test/a15.test.tsx` (tests may import `@/meta`):

```ts
it('reads the same skill tier as meta', () => {
  for (let mmr = 0; mmr <= 2500; mmr += 7) {
    expect(skillTier({ ...save, mmr }, content)).toBe(metaSkillTier(mmr, content));
  }
});
```

With the switch off it passes today (both use A6.8's formula), and with it on it keeps the two copies in step.

## How to check it once applied

`npx vitest run src/meta/test/levelStep.test.ts tools/test/depthB.test.ts src/meta/test/matchmaking.test.ts
src/meta/test/rewards.test.ts src/meta/test/supplyWarChest.test.ts src/ui/screens/test/a15.test.tsx`, the goldens, and VS screenshots with the switch on in a local build.
