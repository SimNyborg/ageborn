# FIX55-OPPONENTS → AI, content schema and HUD: Ada & Ivo take turns

**From:** FIX55-OPPONENTS (item 55 P5, design-4; `docs/design-history/item55-audit-2.md` section 5.5, audit D2-04).
**To:** the AI track (`src/ai/personalities.ts`, `src/ai/controller.ts`; after upgrades-12 merges), the content
schema and types owner (`src/content/schema.ts`, `src/content/types.ts`), and the HUD (`src/ui/hud/EmoteWheel.tsx`).
**Status:** open. Part 1 is a tested diff; part 2 is a description for the HUD owner, who checks it with screenshots.

The brief said `src/ai/personalities.ts` is busy until upgrades-12 merges, and to write the exact diff here if it had not
merged by the time I got there. It had not (checked on `origin/main-ipy06f` at `b02b03f6`).

## 1. The weight swap at every evolve

Ada & Ivo get a weight set per age: Ada (Stone, Medieval, Industrial, Future) builds and holds, Ivo (Bronze,
Gunpowder, Modern, Cosmic) pushes. The bot plays the set of the age it has reached and swaps at every evolve. Content
carries the sets (`GeneralDef.ageWeights`, data in `generals.ts`); the AI reads them in `readGeneral` and the controller
swaps `BrainConfig.weights` when the observed age changes. The brain reads `cfg.weights` at every decision, so nothing
else changes. No sim change, no contract change, no hash outside the Twins' own matches.

- **Tested** on `fix55-opponents` after push 3 (this diff applied on top): `npm run typecheck`, eslint on the touched
  files, `vitest run src/ai src/content src/meta src/app` green, with the new `src/ai/test/twinsWeights.test.ts` and
  one AI-identity pin re-recorded by its rule (`signatures3.identity.test.ts`, `w1.future twins VIII vs boomsworth VI`:
  the higher tier, the Twins, now wins). The other Twins pins do not move with these weights.
- **Why mild weights.** A strong contrast (Ada 35/85/60/55/75/50/80, Ivo 85/25/40/60/30/50/10, in the order aggr,
  turret, economy, greed, patience, legendary, hold) made the Twins' Cosmic levels 18-24 points easier, because Ivo's
  push loses there. The mild sets below keep the contrast a player can read (turrets and Hold in Ada's ages, pressure
  in Ivo's) and move the War Path little.
- **Gate rows** (`docs/reports/fix55-opponents/warpath.ts`, 80 seeds a level, the Twins' plan from push 3; player win %):

  | Level (window) | live | push 3 plan | + strong swap | + mild swap (this diff) |
  |---|---|---|---|---|
  | Gunpowder L5 (Bronze-Gunpowder) | 36.2 | 35.0 | 35.0 | 38.8 |
  | Gunpowder L8 (Medieval-Gunpowder) | 46.2 | 34.4 | 27.5 | 35.0 |
  | Industrial L10, boss (Bronze-Industrial) | 40.0 | 43.1 | 43.8 | 40.6 |
  | Modern L1 (Modern) | 58.1 | 61.9 | 60.0 | 60.0 |
  | Modern L7 (Industrial-Modern) | 57.5 | 43.8 | 61.9 | 42.5 |
  | Future L2 (Modern-Future) | 55.0 | 45.6 | 37.5 | 49.4 |
  | Future L7 (Modern-Future) | 54.4 | 56.2 | 53.1 | 57.5 |
  | Cosmic L3 (Future-Cosmic) | 42.5 | 45.6 | 66.9 | 36.9 |
  | Cosmic L8 (Future-Cosmic) | 58.1 | 55.6 | 76.2 | 54.4 |
  | All nine | 49.8 | 46.8 | 51.3 | 46.1 |

  A level's 95% interval is about ±11 points at 80 seeds. Modern L7 and Gunpowder L8 are the two to watch.
- **What the player learns:** strike in an Ada age before her turrets are up; hold through an Ivo age. The VS line and
  epithet that say so are P4's (ui-14).

```diff
diff --git a/src/ai/controller.ts b/src/ai/controller.ts
index 55fa1696..c2fbdfd5 100644
--- a/src/ai/controller.ts
+++ b/src/ai/controller.ts
@@ -7,16 +7,16 @@
  * controller's clock is `obs.tick + snapshotDelayTicks`, and a command returned now runs one tick later
  * (the session stamps `sim.tick + 1`).
  */
-import type { BotController, BotProfile, Command, CompiledContent, EmoteId, Observation, Side } from '@/contracts';
+import type { AgeId, BotController, BotProfile, Command, CompiledContent, EmoteId, Observation, Side } from '@/contracts';
 import { BP, chanceBp, seedSfc32, type Sfc32State } from '@/core';
 import { describeAction, toCommand, type BotAction } from './actions';
 import { cardBook, type CardBook } from './book';
-import { Brain, type DecisionTrace } from './brain';
+import { Brain, type BrainConfig, type DecisionTrace } from './brain';
 import { EmotePolicy } from './emotes';
 import { LeadDriver } from './lead';
 import { Ledger } from './ledger';
 import { BotMemory } from './memory';
-import { personalityFor, weightsBp, type Personality } from './personalities';
+import { personalityFor, readGeneral, weightsBp, type Personality, type Weights } from './personalities';
 import { counterDepthSpan, tierWithSwitchesOff, type AiRuleId, type HomeTraceEntry, type RuleKit } from './rules';
 import { tierParams, type TierParams } from './tiers';
 import { buildView, type View } from './view';
@@ -68,6 +68,12 @@ export class UtilityController implements AiBotController {
   private readonly kit: RuleKit | null;
   /** `ab-counter`: the counter depth's two rows and the upper row's chance, drawn per decision. */
   private readonly depthSpan: { lo: number; hi: number; hiBp: number } | null;
+  /** The brain's config, kept so an evolve can swap the weights (item 55 design-4, Ada & Ivo). */
+  private readonly brainCfg: BrainConfig;
+  /** The General's weights by age (Ada & Ivo); empty for every other General, whose weights never change. */
+  private readonly ageWeights: Partial<Record<AgeId, Weights>>;
+  /** The age whose weights the brain plays (−1 before the first observation). */
+  private weightsAge = -1;
 
   constructor(
     readonly profile: BotProfile,
@@ -91,18 +97,17 @@ export class UtilityController implements AiBotController {
     this.emotes = new EmotePolicy(botSeed(seed, streams, 'emote'));
     this.leadSeed = botSeed(seed, streams, 'lead');
     const openings = profile.openings.length > 0 ? profile.openings : this.personality.opening;
-    this.brain = new Brain(
-      {
-        book: this.book,
-        tier: this.tier,
-        persona: this.personality,
-        weights: weightsBp(profile.weights),
-        mistakeBonusBp: Math.max(0, Math.trunc(profile.mistakeBonusBp)),
-        openings,
-        ...(this.kit ? { kit: this.kit } : {}),
-      },
-      this.rng,
-    );
+    this.ageWeights = readGeneral(content, profile.generalId)?.ageWeights ?? {};
+    this.brainCfg = {
+      book: this.book,
+      tier: this.tier,
+      persona: this.personality,
+      weights: weightsBp(profile.weights),
+      mistakeBonusBp: Math.max(0, Math.trunc(profile.mistakeBonusBp)),
+      openings,
+      ...(this.kit ? { kit: this.kit } : {}),
+    };
+    this.brain = new Brain(this.brainCfg, this.rng);
   }
 
   /** `trace` rule: the threatened-gate decisions so far (empty without the rule). */
@@ -120,6 +125,7 @@ export class UtilityController implements AiBotController {
 
   onTick(obs: Observation): Command[] {
     if (obs.side !== this.side || obs.phase === 'ended') return [];
+    if (obs.me.ageIndex !== this.weightsAge) this.swapWeights(obs);
     this.memory.observe(obs);
     this.ledger.sync(obs);
     const heard = (obs.foe as { lastEmote?: ObservedEmote | null }).lastEmote;
@@ -154,6 +160,18 @@ export class UtilityController implements AiBotController {
     return cmds;
   }
 
+  /**
+   * Item 55 design-4: a General with weights per age (Ada & Ivo) plays the set of the age it has reached, so the
+   * twin in charge changes at every evolve; an age without a set keeps the profile's weights.
+   */
+  private swapWeights(obs: Observation): void {
+    this.weightsAge = obs.me.ageIndex;
+    if (Object.keys(this.ageWeights).length === 0) return;
+    const age = obs.ages[obs.me.ageIndex];
+    const w = age ? this.ageWeights[age] : undefined;
+    this.brainCfg.weights = weightsBp(w ?? this.profile.weights);
+  }
+
   /** The action cap (A7.3 "Max actions / 10 s") leaves room for `extra` + 1 more commands. */
   private canAct(now: number, extra = 0): boolean {
     return this.ledger.actionsInWindow(now) + extra < this.tier.maxActionsPer10s;
diff --git a/src/ai/personalities.ts b/src/ai/personalities.ts
index b697b401..8854597b 100644
--- a/src/ai/personalities.ts
+++ b/src/ai/personalities.ts
@@ -7,7 +7,7 @@
  * not import `src/content` (DESIGN B2), so it reads the General table through the contract's untyped
  * `CompiledContent.generals` slot with a runtime shape check, and falls back to the Balanced brain.
  */
-import type { BotProfile, CardId, CompiledContent, FortKind, RoleGroup } from '@/contracts';
+import type { AgeId, BotProfile, CardId, CompiledContent, FortKind, RoleGroup } from '@/contracts';
 import { BP } from '@/core';
 import type { SigStyle } from './signatures';
 
@@ -224,6 +224,8 @@ export interface GeneralInfo {
   signatureCards: CardId[];
   neverEvolves: boolean;
   scripted: boolean;
+  /** Item 55 design-4: the weights of the age's twin (Ada & Ivo), by age id; empty for every other General. */
+  ageWeights: Partial<Record<AgeId, Weights>>;
 }
 
 const WEIGHT_KEYS: readonly (keyof Weights)[] = ['aggr', 'turret', 'economy', 'greed', 'patience', 'legendary', 'hold'];
@@ -243,6 +245,17 @@ function readWeights(v: unknown): Weights | null {
   return out;
 }
 
+/** A General's per-age weights (item 55 design-4), skipping any age whose set is not seven numbers. */
+function readAgeWeights(v: unknown): Partial<Record<AgeId, Weights>> {
+  if (!v || typeof v !== 'object') return {};
+  const out: Partial<Record<AgeId, Weights>> = {};
+  for (const [age, w] of Object.entries(v as Record<string, unknown>)) {
+    const read = readWeights(w);
+    if (read) out[age as AgeId] = read;
+  }
+  return out;
+}
+
 /**
  * Reads one General from `content.generals` (typed as `unknown` in the contract). Returns null when
  * the content has no General table (the fakes) or no such General.
@@ -263,6 +276,7 @@ export function readGeneral(content: CompiledContent, id: string): GeneralInfo |
     signatureCards: cards,
     neverEvolves: g.neverEvolves === true,
     scripted: g.scripted === true,
+    ageWeights: readAgeWeights(g.ageWeights),
   };
 }
 
diff --git a/src/ai/test/signatures3.identity.test.ts b/src/ai/test/signatures3.identity.test.ts
index eee3b5d4..b552b412 100644
--- a/src/ai/test/signatures3.identity.test.ts
+++ b/src/ai/test/signatures3.identity.test.ts
@@ -34,7 +34,9 @@ const ROWS: readonly Row[] = [
     k: { name: 'w1.future twins VIII vs boomsworth VI', format: 'w1.future', seed: 306, generals: ['twins', 'boomsworth'], tiers: [8, 6], level: 7, plans: 'general' },
     // Item 55 design-4 (FIX55-OPPONENTS, 2026-12-25): Ada's new Future plan; same winner, at the window's end.
     // Was { ticks: 5797, winner: 1, commands: 124, commandHash: 4187320986, finalHash: 1140641142 }
-    at: { ticks: 7200, winner: 1, commands: 171, commandHash: 120280283, finalHash: 3516225505 },
+    // Ada & Ivo's weight swap (docs/requests/fix55-opponents-personalities.md): Ada's weights in the Future; the higher
+    // tier (the Twins, VIII) now wins. Was { ticks: 7200, winner: 1, commands: 171, commandHash: 120280283, finalHash: 3516225505 }
+    at: { ticks: 7200, winner: 0, commands: 177, commandHash: 3935317855, finalHash: 2720749484 },
   },
   {
     drop: 1,
diff --git a/src/ai/test/twinsWeights.test.ts b/src/ai/test/twinsWeights.test.ts
new file mode 100644
index 00000000..1487aa1e
--- /dev/null
+++ b/src/ai/test/twinsWeights.test.ts
@@ -0,0 +1,42 @@
+/**
+ * Item 55 design-4: Ada & Ivo take turns. The bot plays the weights of the twin in charge of the age it has reached
+ * (Ada builds and holds, Ivo pushes) and swaps them at every evolve; every other General keeps one set.
+ */
+import { describe, expect, it } from 'vitest';
+import { botProfile, createBot } from '@/ai';
+import { readGeneral, weightsBp } from '../personalities';
+import { content, observation } from './helpers';
+
+const cfgOf = (bot: unknown): { weights: Record<string, number> } => (bot as { brainCfg: { weights: Record<string, number> } }).brainCfg;
+
+describe('Ada & Ivo swap weights at every evolve (item 55 design-4)', () => {
+  it('reads Ada in Stone and Ivo in Bronze from content, and nothing for the other Generals', () => {
+    const g = readGeneral(content, 'twins')!;
+    expect(g.ageWeights.stone?.turret).toBeGreaterThan(g.ageWeights.bronze?.turret ?? 0);
+    expect(g.ageWeights.bronze?.aggr).toBeGreaterThan(g.ageWeights.stone?.aggr ?? 100);
+    expect(Object.keys(g.ageWeights).sort()).toEqual(['bronze', 'cosmic', 'future', 'gunpowder', 'industrial', 'medieval', 'modern', 'stone']);
+    for (const id of ['pip', 'kettle', 'moss', 'ledger', 'boomsworth', 'rook', 'tempest', 'warden']) expect(readGeneral(content, id)?.ageWeights, id).toEqual({});
+  });
+
+  it('plays the age it has reached: Ada, then Ivo after the evolve, then Ada again', () => {
+    const g = readGeneral(content, 'twins')!;
+    const bot = createBot(botProfile(content, { generalId: 'twins', tier: 6 }), 1, 7, content);
+    const ages = ['stone', 'bronze', 'medieval'] as const;
+    const at = (ageIndex: number) => ({ ...observation({ side: 1, ageIndex }), ages: [...ages] });
+    bot.onTick(at(0));
+    expect(cfgOf(bot).weights).toEqual(weightsBp(g.ageWeights.stone!));
+    bot.onTick(at(1));
+    expect(cfgOf(bot).weights).toEqual(weightsBp(g.ageWeights.bronze!));
+    bot.onTick(at(2));
+    expect(cfgOf(bot).weights).toEqual(weightsBp(g.ageWeights.medieval!));
+  });
+
+  it('keeps one set for a General without ages (Rook)', () => {
+    const p = botProfile(content, { generalId: 'rook', tier: 6 });
+    const bot = createBot(p, 1, 7, content);
+    for (const ageIndex of [0, 1, 2]) {
+      bot.onTick({ ...observation({ side: 1, ageIndex }), ages: ['stone', 'bronze', 'medieval'] });
+      expect(cfgOf(bot).weights).toEqual(weightsBp(p.weights));
+    }
+  });
+});
diff --git a/src/content/generals.ts b/src/content/generals.ts
index c23ec419..1bd8deb3 100644
--- a/src/content/generals.ts
+++ b/src/content/generals.ts
@@ -57,6 +57,7 @@ interface GeneralInput {
   signatureCards?: CardId[];
   portraits?: number;
   disclosures?: boolean;
+  ageWeights?: Partial<Record<AgeId, GeneralWeights>>;
 }
 
 function general(g: GeneralInput): GeneralDef {
@@ -74,6 +75,7 @@ function general(g: GeneralInput): GeneralDef {
     neverEvolves: g.neverEvolves ?? false,
     signatureCards: g.signatureCards ?? [],
     portraits: g.portraits ?? 1,
+    ...(g.ageWeights ? { ageWeights: g.ageWeights } : {}),
     disclosureKeys: g.disclosures ? [`general.${g.id}.disclosure`] : [],
     nameKey: `general.${g.id}.name`,
     personalityKey: `general.${g.id}.personality`,
@@ -198,6 +200,16 @@ const WARDEN: Plan = {
   cosmic: lo(['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'mothership', 'warp_stalker', 'star_fighter'], ['ion_turret', 'tachyon_lance'], 'warp_strike'),
 };
 
+/**
+ * Ada's and Ivo's weights (item 55 design-4): Ada builds and holds (turrets, patience, the Hold stance), Ivo pushes
+ * (aggression, little patience). The bot plays the set of the twin in charge of its age and swaps at every evolve, the
+ * habit a player can read and punish: strike in an Ada age before her turrets are up, hold through an Ivo age. Mild on
+ * purpose: a stronger contrast (Ada 35/85/60/55/75/50/80, Ivo 85/25/40/60/30/50/10) moved the Twins' Cosmic War Path
+ * levels by 18-24 points.
+ */
+const ADA: GeneralWeights = w(45, 75, 55, 60, 70, 50, 65);
+const IVO: GeneralWeights = w(75, 35, 45, 60, 45, 50, 25);
+
 /** Old Grogg only fights in the Stone Age: Training Dummies, then a Tuskback (A8). */
 const GROGG: Partial<Plan> = {
   stone: lo(['training_dummy', 'tuskback', null, null, null], [null, null], 'stampede'),
@@ -217,7 +229,10 @@ const LIST: GeneralDef[] = [
     id: 'boomsworth', personality: 'artillery', tiers: [4, 7], weights: w(50, 70, 50, 50, 50, 40, 50), warPlan: BOOMSWORTH,
     signatureCards: ['trebuchet', 'bronze_cannon', 'howitzer', 'grenadier', 'scorpion', 'boiler_mortar', 'starfall_battery'],
   }),
-  general({ id: 'twins', personality: 'counters', tiers: [5, 8], weights: w(60, 50, 50, 60, 60, 50, 40), warPlan: TWINS, portraits: 2 }),
+  general({
+    id: 'twins', personality: 'counters', tiers: [5, 8], weights: w(60, 50, 50, 60, 60, 50, 40), warPlan: TWINS, portraits: 2,
+    ageWeights: { stone: ADA, bronze: IVO, medieval: ADA, gunpowder: IVO, industrial: ADA, modern: IVO, future: ADA, cosmic: IVO },
+  }),
   general({
     id: 'rook', personality: 'counterPicker', tiers: [6, 9], weights: w(60, 50, 50, 60, 50, 50, 30), warPlan: ROOK,
     counterWeightBp: 15000,
diff --git a/src/content/schema.ts b/src/content/schema.ts
index 49809c0d..e4101ca1 100644
--- a/src/content/schema.ts
+++ b/src/content/schema.ts
@@ -646,6 +646,10 @@ const LoadoutSchema = v.strictObject({
   powers: v.strictObject({ home: v.nullable(id), field: v.nullable(id) }),
 });
 
+const WeightsSchema = v.strictObject({
+  aggr: pct, turret: pct, economy: pct, greed: pct, patience: pct, legendary: pct, hold: pct,
+});
+
 const GeneralsSchema = v.strictObject({
   order: v.array(GENERAL),
   list: byKeys(
@@ -656,9 +660,9 @@ const GeneralsSchema = v.strictObject({
         'tutorial', 'balanced', 'rusher', 'turtle', 'greedy', 'artillery', 'counters', 'counterPicker', 'powerTiming', 'boss', 'mirror',
       ]),
       tiers: v.nullable(v.tuple([nonNeg, nonNeg])),
-      weights: v.strictObject({
-        aggr: pct, turret: pct, economy: pct, greed: pct, patience: pct, legendary: pct, hold: pct,
-      }),
+      weights: WeightsSchema,
+      // Item 55 design-4: the weights of the twin in charge of each age (Ada & Ivo; absent elsewhere)
+      ageWeights: v.optional(perAge(WeightsSchema)),
       scripted: v.boolean(),
       mirror: v.boolean(),
       warPlan: v.nullable(perAge(LoadoutSchema)),
diff --git a/src/content/types.ts b/src/content/types.ts
index 0d0a5f0c..8e64c3f0 100644
--- a/src/content/types.ts
+++ b/src/content/types.ts
@@ -431,6 +431,11 @@ export interface GeneralDef {
   signatureCards: CardId[];
   /** Two portraits on one bot (Ada & Ivo; A7.4). */
   portraits: number;
+  /**
+   * Item 55 design-4: the weights of whoever is in charge in each age (Ada & Ivo: Ada builds and holds, Ivo pushes).
+   * The bot swaps to an age's set when it reaches that age; an age without one keeps `weights`. Absent elsewhere.
+   */
+  ageWeights?: Partial<Record<AgeId, GeneralWeights>>;
   /** What the VS screen must disclose (A7.1, A7.4), as i18n keys. */
   disclosureKeys: string[];
   nameKey: string;
```

## 2. The foe portrait shows who is in charge (view only)

The HUD draws the opponent's head in `foeSpeaker` (`src/ui/hud/EmoteWheel.tsx`, the emote and quote bubble's speaker):
`generalLook(general, …)` for the AI General. For `general === 'twins'`, use the look of the twin in charge of the
foe's current age: Ada's in Stone, Medieval, Industrial and Future, Ivo's in Bronze, Gunpowder, Modern and Cosmic.
`TwinsPortrait` in `src/ui/components/Avatar.tsx` already draws the two looks (`generalLook('twins', 1)` and
`generalLook('twins_b', 2)`); check which one is Ada before wiring it. The age is the foe's age index (the observation's
`foe.ageIndex`; add it to the HUD model if it does not carry it yet), read against `ageIds(config)` in
`src/ui/hud/model.ts`; read the same per-age table the content carries (`generals.list.twins.ageWeights`
keys), or a small `ADA_AGES` list next to the look, so the face and the behaviour cannot drift apart. Swap the head
with the HUD's usual easing (a short cross-fade at the evolve), never a hard cut; check it on phone landscape (844x390)
and desktop (1280x720).
