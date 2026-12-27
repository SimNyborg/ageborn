# Item 61 build plan: simpler screens (audit findings 2-19), revision 2

Base: `origin/main-ipy06f` at `01189a3e`. Source: `item61/ui-simplicity-audit.md` (findings, counts, shots in `item61/audit/`, raw labels in `item61/metrics.jsonl`). Rules: `docs/ui-principles-short.md`, `docs/ui-plan.md`, `docs/copy-guide.md`, `docs/research/ai-tells.md` Part 8. Finding 1 (capsule summary) is on the local branch `item61-capsule` (`wt-item61`, review round 4) and stays there. Revision 2 answers the plan review; the answers are listed at the end. The first version is kept as `item61/simplicity-plan.v1.md`.

Owner rule (2026-12-27): fewer buttons, all interface as simple and user-friendly as possible. Standing owner rules used here: make the logical choice on details, simplest UI, one obvious primary per screen, no AI tells. **Where a cut would reverse an earlier owner decision, this plan keeps the owner's decision** and cuts something else, so only one question goes to the owner (the stance, below).

## How every package works

- **Own only your paths** (listed per package). Ask for anything else in `docs/requests/i61-<pkg>-<topic>.md`. No `package.json` or lockfile changes.
- **Strings**: only through i18n. Edit only your own sections of the shared JSON files (named per package), never re-sort or re-indent a file. Copy guide: sentence case, verbs on buttons, no em dashes, no "free", no emoji as icons (rule 23), no abbreviations a player has to decode ("Avg", "Lv"), exclamation marks only at peaks (`tests/integrity/copyLint.test.ts`). **Do not delete keys from `ui.en.json`**: list the keys your change left unused in your report; the orchestrator removes them once, after the last merge. Keys in your own files (`hud.en.json`, `tutorial.en.json`, `cosmetics.en.json`, `capsuleLadder.en.json`) you may delete when `grep` finds no other use.
- **One pattern everywhere**: a screen shows what the player needs now; the rest is one tap deeper in an existing component (Panel, Modal, popover, the deck sheet). No new visual language: new controls use the existing Button, Tabs, Segmented, Panel and chip families with the ink rim (the rims gate and `darkMode.spec.ts` stay green). Motion only from existing tokens and catalogue rows; a removed control leaves no gap or jump. Every target at least 44 px (48 preferred, rule 5).
- **Measure** (Step 0 adds the tools): `tests/e2e/controls.ts` returns `{ chrome, tiles, text }` for a screen or a component root. `chrome` = visible, unblocked controls (`button`, `a[href]`, `[role=button|tab|switch|checkbox|radio|slider|menuitem|option]`, `input`, `select`, `textarea`, `summary`, `[data-hit]`) that are not content tiles; `tiles` = controls inside or carrying `[data-tile]` (a card, slot, capsule, swatch, shape, skin, album card, match row, General); `text` = visible text leaves outside controls (used for VS). Targets below are **chrome counts** unless they say otherwise; tiles are reported, not capped. Each package adds `tests/e2e/simple-<pkg>.spec.ts` that caps its chrome counts at 844x390 and 1280x720. Do not edit `tests/e2e/ui-budget.spec.ts`; send row changes in your report.
- **Shared test and dev files**: new unit tests go in new files (`src/ui/screens/test/simple-<pkg>.test.tsx` and the like). In shared test files change only the assertions about your screens. New dev gallery states (`src/dev/screens/page.tsx`, `src/dev/sandbox/viewHudStates.tsx`) are appended as one block per package; the orchestrator resolves conflicts.
- **Docs**: edit only your own ui-plan section (named per package). Add one `docs/decisions.md` entry per package (append). List DESIGN edits in the report; the lead applies them in one pass from the table below.
- **Done means checked**: typecheck, lint, vitest for your paths, your e2e specs, then Playwright before and after shots at 844x390 and 1280x720. Run the audit scripts (`item61/scripts/{lib,gallery,flow,flow2}.mjs`, parameterised in Step 0) against your own `vite preview` with `PORT`, `OUT` and `METRICS` set (ports below), and diff chrome, tiles and text against `item61/baseline.jsonl`. Then the ai-tells Part 8 pass on every changed string and screen.
- **Ports**: P1 8471, P2 8472, P3 8473, P4 8474, P5 8475, P6 8476, the orchestrator 8461.

## Decision per finding

| # | Finding | Decision | Where |
|---|---|---|---|
| 2 | First battle shows the whole HUD | Fix now: stage the HUD by match; speed stays (owner item 34) | P1 |
| 3 | Home: 22 controls, three highlights | Fix now: length picker into one chip, capsule slots off Home, one ring per visit; the deck switch stays on the plate (owner item 24) | P2 |
| 4 | Army: 25 to 37 controls, 12 in the top bar | Fix now: age stepper, More, Undo and Auto-fill only when useful | P4 |
| 5 | Ranked HUD, emote wheel, mute in three places | Fix now. Stance stays three buttons (battle actions stay one tap; ui-plan 4.7's flyout is not adopted) | P1 |
| 6 | Result asks "what next?" twice; unlabelled chips | Fix now: Watch replay leaves the bar, every chip gets a word. The second "what next?" is item 61's summary, fixed there. U2 stays: Next battle remains the secondary on a capsule Result (ui-plan 4.9) | P3b, after `item61-capsule` merges |
| 7 | Odds in five places; legacy notice; Sundial words | Fix the Capsules tab's two Odds and Card detail's link; Sundial in one true sentence. **Leave** Settings › About's odds (pillar 4: odds "always visible"; the only place before the tab opens and during a battle). The legacy notice already shows only to saves that held Jade or Platinum (`LadderNotice.tsx`): no change. Capsule show chip and Skip: request to item 61 | P5, P4, item 61 |
| 8 | Back on tab roots | Fix once in Step 0 (`router.showsBack`) | Step 0 |
| 9 | "All options" mode screen | Fix now: the screen goes; the switcher sheet holds every mode, including a labelled "Ladder · vs AI" row (A7.1, Arena 8) | P2 |
| 10 | Customize: 8 tabs plus 7 sub-tabs, clipped | Fix now: four groups | P6 |
| 11 | Words a new player does not know | Fix now, term by term, in the package that owns the screen (table below). Economy research gets one name everywhere. Quests keep their text (taught in match 2; quests open at 5 wins) | all |
| 12 | Pause: two ways to leave, three designs | Fix now: one card; one leave per match type | P1 |
| 13 | Progress: icon-only swap, duplicate links | Fix now | P5 |
| 14 | Card detail: four actions in the bar | Fix now, owned and unowned | P4 |
| 15 | VS: too much text | Cut text lines only (VS has no controls). The crumble banner is VsScreen's own row: P3a removes it (the battle's clock schedule and Siege call carry the rule) | P3a |
| 16 | Profile: two pencils, replay per row, scrolling | Fix now | P3a |
| 17 | Album: icon-only age chips | Fix now | P4 |
| 18 | Small text, contrast, targets | Fix where the package owns the file: emote wheel (16 targets under 44 px), Council class tabs (40 x 47), Army advice, plate and Fort captions. Capsule show Odds chip, Skip and the summary's NEW tag: request to item 61 | P1, P2, P4, item 61 |
| 19 | Settings: long page, duplicate odds | Regroup; every row mapped below; backup reminder stays at the top when due; odds row stays (see 7) | P5 |
| new | Match 1's "?" foe power ring and padlock card well | Fix now: neither shows in match 1 | P1 |
| new | Card and power tips over the lane | **No change**: they already open only on hover or long-press (`Tray` CardInfo, `PowerButton.tsx:24`); the audit's Rockslide tip was the Playwright mouse. P1 runs one ranked match with touch emulation (`hasTouch`) and files a bug only if a tip opens unasked | P1 (check only) |

## Changes to rules, progression or earlier decisions

Every DESIGN and ui-plan edit this plan needs, so the lead can apply them in one pass after the merges.

| Place | Edit | Package | Status |
|---|---|---|---|
| A8 stance beats, A3 unlock order, `STAGES.stanceFromMatch` | Stance from match 2: `m1.stance` becomes `m2.stance` (same text, shown at match 2's first age-up, or at 0:30 if none), `m1.charge` (the stall guard) moves to match 2; match 1 plays as a pure Charge war (the sim starts every side on Charge) | P1 | **Owner decision needed** (reverses 2026-09-28: "the stance is there from match 1"). P1 builds it behind the constant and ships `1` until the owner says yes |
| A2.12 controls table and text | The live menu holds Settings, Retreat and "Ask for speed" (F still proposes); Mute opponent lives in the emote wheel (Settings keeps the default "Mute opponents"); a small tag by the clock shows the agreed speed in a live match when it is not 1x. Offline modes, training included, keep pause and the speed button (unchanged, owner item 34). The emote button shows from match 3 | P1 | Follows owner items 34 and 61; no decision |
| A9.2 HUD, A18.5 / A18.5.4 | The gold counter is a readout in every match, never a tap target (the Council button is the one way into research, as A18.5 already says). Enemy cards seen opens from the foe's HP block (no separate Scouted chip). The clock's "Overdrive in" line shows only in the 30 s before a phase. Staged HUD by match (P1's table) | P1 | No decision |
| A9 #6 Pause, ui-plan 4.7 Pause | One card: Resume, Settings, and one leave: Retreat in every offline match outside training ("Counts as a loss. No rewards.", unchanged), Leave battle in training matches (no result; the match is due again). "Quit Skirmish" goes. "Scouted" reads "Enemy cards seen" | P1 | No decision |
| A9 #2 Home, A2 (line 672 "the Home plate's length picker") | The length picker is one chip that opens the 4-row popover (A9 #2's fallback, now always); Quick and Daily use the same chip for their difficulty. The deck switch stays on the plate (owner item 24). The capsule slots leave the left column (the Capsules tab and its badge are their home). One unlock ring per visit. Locked tabs show progress ("2/4 wins") | P2 | Not owner decisions; show the before and after in the owner summary |
| A9 #3 Mode select, A7.1 (line 1798), A7 results-by-tier line (2834) | "All options" goes. The switcher lists Ranked; vs AI: **Ladder · vs AI** (the labelled AI ladder, no search, AI General with badge and tier), Quick Battle, Daily Challenge, Skirmish. A7.1's "the Ladder card in the full Mode select" and line 2834's "the Mode select's Ladder card" become "the switcher's Ladder · vs AI row". The Arena 8 line ("The Warden joins the Ladder vs AI", line 1469) stays true unchanged. The Skirmish setup loses its speed row (the HUD's speed button and Settings › default speed remain, so offline tempo stays free) | P2 | No decision |
| A9 #4 VS, including the Ranked row | The crumble rope banner leaves VS (timed wars; Last Base Standing keeps its row). Mode and length share one pill. "Plan Lv" reads "Average level". The AI's level shows on every AI VS, and where an arena level applies it says the gap ("Level 5 · 1 above the arena"), per owner 2026-12-25 (item 58 Q3: "may differ ... by up to two levels, always shown on VS"). Kept: flags (owner 2026-09-28), connection bars and the found player's level (10-07 Ranked row), rank seats, the boss quote (item 15 §7.1), modifiers, "Both sides: every card Lv {n}", Warm-up match, the leaderboard chip, disclosures, "Plays by the same rules as you" | P3a | No decision |
| A9 #7 Result, ui-plan 4.9 | Watch replay leaves the action bar (Profile › Last matches is its home). A loss with a Sundial capsule shows Open capsule like a win. The tilt and wrap cards keep their Watch | P3b | No decision |
| A15.6 | **No change**; listed so the lead checks P3b against it (Watch on the tilt card and the wrap card's best moment stays) | P3b | none |
| ui-principles rule 2, ui-plan U2 | **No change**: Next battle stays 1 tap from every Result | P3b | none |
| A3 Army text, A9 Army and Card detail rows, ui-plan 4.2-4.4 | Age tabs become a stepper; Who beats whom, Rename and Copy go into More; Undo shows after a change; Auto-fill shows while slots are empty; Card detail drops "Show odds"; Album gets an age picker and a Filters sheet | P4 | No decision |
| A6.3 Sundial line, A9 Capsules, Progress and Settings rows, ui-plan 4.1b, 4.6, 4.10 | One Odds entry on the tab; the Sundial in one sentence; Swap as a two-tap text button; Settings in four panels (plus the leaderboard panel when it is on) | P5 | No decision |
| A9 Customize row, ui-plan 4.5 | Four groups: General, Troops, Battlefield, Emotes | P6 | No decision |
| ui-plan 2.6 | The War Path card arrives on the visit after the Ladder (one new Home thing per visit) | P2 | UI pacing only |

## Step 0 (orchestrator, before the fan-out; about 3.5 agent-hours)

1. **Ask the owner the stance question** (Danish, two screenshots: `audit/q-t02-tutorial-start_phone.png` and a mock of match 1 without the stance). Draft: "Den allerførste kamp viser nu knapperne Back, Hold og Charge, som du bad om 28/9. Må de først komme i kamp 2, så kamp 1 kun handler om at sende tropper? Jeg anbefaler ja."
2. **Measuring tools.** Add `tests/e2e/controls.ts` (chrome, tiles, text as defined above). Add `data-tile=""` to the content tiles before anyone branches: the HUD tray card (`Tray.tsx`), `CardTile`, the Army board slot, the capsule shelf tile, the Album card, the Customize item tile, swatch and shape, the Profile match row, the Skirmish setup's General tile and Home's capsule slot. Parameterise `item61/scripts/lib.mjs`: `PORT` (default 8461), `OUT`, `METRICS` and `PW_ROOT` (the checkout whose `node_modules` holds Playwright) from the environment; add the chrome, tiles and text split to `metricsInPage` and component roots (`[data-testid=hud-tray]`, the wheel, the live menu, Army's header, the switcher sheet, the Skirmish setup, the Result bar). Rerun gallery, flow and flow2 on a production build of `01189a3e` and write `item61/baseline.jsonl`. If a baseline differs by more than 1 from this plan's baseline column, correct the target before the fan-out.
3. **Back on tab roots** (finding 8). Add `router.showsBack` (computed: the stack within the tab is deeper than 1, or the top entry has a jump origin). Leave `router.canGoBack` and its tab-root semantics (`foundations.test.tsx:194`) unchanged: Esc, browser and hardware back on a tab root still go to Battle. In `WarPlanScreen`, `CapsulesScreen`, `ProgressScreen` and `CustomizeScreen` pass `onBack` only when `showsBack` is true (one line each). Unit test: a tab root has no Back; a jump ("Edit army", "Upgrade", "Try it on") keeps it. Update `showcase.spec.ts` where it leaves a tab root by `back`.
4. **Requests to item 61** (`item61-capsule`, in review): the capsule show's Odds chip and Skip get hit areas at least 44 px tall; the summary's NEW tag reaches 4.5:1.
5. **Branching:** P1 and P3b branch after `item61-capsule` merges (it edits `AppRoot.tsx`, `ResultScreen.tsx` and `tutorial.en.json`). P2, P3a, P4, P5 and P6 branch now from Step 0's commit. P2, P3a, P3b and P5 merge `origin/main-ipy06f` after every merge15 merge (merge15 touches ModeSelect, `plate.tsx`, Profile, `parts.tsx`, `oddsModel.ts` and `result.ts` this month) before their final shots.

## P1. First battle, HUD and Pause (findings 2, 5, 12; HUD words; HUD targets)

**Owns:** `src/ui/hud/**` except `Lead.tsx`, `Stakes.tsx` and `PowerButton.tsx`'s aim logic; `src/ui/screens/pause/**`; `src/app/ui/BattleScreen.tsx`; `src/app/metaUi.ts` (`pauseInfo()` and the pause services only); `src/app/ui/AppRoot.tsx` (the onboarding pause's Settings route only); the `PauseInfo` interface in `src/ui/router.ts` (P2 owns the rest of the file; touch only that interface); `src/tutorial/scripts.ts`, `src/tutorial/test/**`. Strings: `hud.en.json`, `tutorial.en.json`, `ui.pause`, the `app.*` pause keys. ui-plan 4.7. Branch after `item61-capsule` merges.

**Stage table.** Add `STAGES.hud` to `scripts.ts`. `BattleScreen` passes the HUD one `stage` prop from `b.setup.matchNumber` and the mode, next to `scouted`. The replay viewer and the gallery pass everything on. A control that arrives does so with MR-25's pop into space that was already kept for it.

| Control | Match 1 | Match 2 | Match 3 on |
|---|---|---|---|
| Card tray, Evolve, Pause, Speed (offline), bases, Age Power (from its age; `m1.arrowStorm`) | yes | yes | yes |
| Gold | readout (`hud-gold` testid, pulse and the `m1.killsEarnGold` target kept; label "{n} gold", no "Tap for") | readout | readout |
| War Council | no (no research) | yes (`m2.treasury`) | yes |
| Minimap's base and follow buttons | hidden; the strip stays as status | yes (`m2.scroll` at 0:20) | yes |
| Stance (three buttons) | per `STAGES.stanceFromMatch` (ships at 1) | yes, with `m2.stance` once the stage is 2 | yes |
| Foe power ring | only once the foe's current age has a power (no "?" against Grogg's Stone age) | same rule | as today |
| Padlock well for a card granted later | none; the granted card pops into the next slot | none | none |
| Emote button | hidden | hidden | yes (vs AI too: the Generals answer, collected emotes stay usable) |
| Enemy cards seen | none | none | tap on the foe's HP block |

**Ranked and live HUD.**
- **Enemy cards seen.** The separate Scouted chip goes. The foe's HP block becomes the button (an eye and the count inside the block, aria "Enemy cards seen ({n})"); it opens the same drop-down with the cards and **the foe's research list** ("Their research"), and the foe fort's recharge ring moves into the block. One tap, as today, so item 58's read on the opponent costs nothing more; the top band loses one chip. Pause lists the same from match 3.
- **Speed in live matches.** The speed button leaves the live HUD. The live menu holds Settings, Retreat and "Ask for speed" (`hud.live.tempoTitle`, reused; F still opens the proposal). When the agreed speed is not 1x a small tag by the clock shows it ("1.5x"), not a button. The opponent's proposal card is unchanged.
- **Mute** leaves the live menu and stays in the emote wheel; Settings › Mute opponents stays (a default, not an action).
- **Emote wheel:** the equipped faces (6), then one row of at most 4 lines (equipped quotes first, then quick chat in live matches to fill the row), then Mute. Every option at least 44 px tall (faces 44 x 44 or more; lines 44 tall; Mute 44 tall); fit check at 844x390, 800x360 and 667x375.
- **The clock:** the "Overdrive in 4:58" line shows only in the 30 s before a phase starts, and not while Stakes' Siege call shows for the same phase. With `depth-stakes`' switch on, its own version of the line follows the same 30 s rule; test both switch states. A tap on the clock still opens the schedule.
- **Council:** the class tabs reach 44 px wide (now 40 x 47). The discount tag reads "Research costs {pct}% less while behind" (C5 #73's wording); if it clips at 844, the tag shows "−{pct}%" and the sentence moves to the sheet's hint line.

**Pause.** Extract `src/ui/screens/pause/PauseCard.tsx` (presentational: title, clock, "Enemy cards seen" from match 3, actions) and use it in `PauseScreen` and in the app's onboarding `BattleScreen`, whose strip and Restart go. Keep `pause.css`'s no-scrim, pannable lane (A17.4) and the leaderboard `running` variant ("The battle keeps running", no clock, "Back to the battle"). Actions everywhere: Resume (gold, primary), Settings, and one leave at the far end:

| Match | Leave button | Confirmation | Calls |
|---|---|---|---|
| Training (matches 1-2, mode `tutorial`) | Leave battle (testid `quit`) | "It won't count. You'll play it again next time." (P1 checks this is literally what `controller.quit()` does) | `controller.quit()`: back to the title, no result |
| Every other offline match (trophy battles, Ladder vs AI, War Path, Daily, Quick Battle, Skirmish) | Retreat (testid `retreat`, red, small) | `ui.pause.retreatBody`, unchanged: "Counts as a loss. No rewards." (A15.6, owner 2026-10-03) | `services.retreat()` |
| Live (Ranked) | the live menu's Retreat, as today | same | same |

`ui.pause.quitSkirmish`, `ui.pause.quitBody`, `services.quitSkirmish` and `app.restart` go. Settings from the onboarding pause opens over the battle through `AppRoot` (the one AppRoot change).

**Targets** (chrome; tray cards are tiles; Last Stand adds 1 while armed):

| State | Baseline | Target |
|---|---|---|
| Match 1, stance at match 1 (ships so) | 10 + power later (q-t02, r-08: emotes, base, follow, pause, speed, gold, Evolve, 3 stance) | 7 with the power (pause, speed, Evolve, power, 3 stance), 6 before |
| Match 1, stance at match 2 (owner yes) | same | 4 with the power, 3 before |
| Match 2 | measured in Step 0 | 10 (pause, speed, Evolve, Council, power, base, follow, 3 stance) |
| Ranked (live) | 14 (q-m23: clock, emotes, base, follow, Scouted, menu, speed, gold, Council, Evolve, 3 stance, power) | 12 (clock, emotes, base, follow, foe block, menu, Council, Evolve, 3 stance, power) |
| Offline match 3 on | measured in Step 0 | baseline − 2 (gold, Scouted chip) |
| Emote wheel (the wheel alone) | 16 options, all under 44 px (q-m24) | at most 11, none under 44 px |
| Live menu (the menu alone) | 3 (Mute, Settings, Retreat) | 3 (Ask for speed, Settings, Retreat); the HUD loses its speed button |
| Every Pause | 2 to 4 | 3 |

**Strings:** add `hud.goldText` "{n} gold" (replaces `hud.goldLabel`'s "Tap for income research"), `hud.foeSeen` "Enemy cards seen ({n})", `hud.speedTag` "{s}x", `ui.pause.leaveTraining` "Leave battle", `ui.pause.leaveTrainingBody` "It won't count. You'll play it again next time.", `tutorial.m2.stance` (moved text, if the owner says yes). Change `ui.pause.scouted` to "Enemy cards seen ({n})", `ui.pause.scoutedNone` to "None seen yet", `hud.council.discount` to "Research costs {pct}% less while behind", and `tutorial.m2.treasury` to "Open the Council: Economy research earns more gold" (one name for the system: the Council's Economy track and the quests already say "Economy research"). Keep `ui.pause.retreatBody`. Report `ui.pause.quitSkirmish`, `ui.pause.quitBody` and `app.restart` as unused; delete `hud.scouted*` once unused.

**Tests:** new `src/ui/hud/test/stage.test.tsx` (controls per stage, both `stanceFromMatch` values); update `live.test.tsx`, `council.test.ts`, `minimap.test.ts`, `model.test.ts` (no `goldIntent` to the Council), `src/app/test/battleScreen.test.tsx`, `onboarding.test.ts`, `liveMatch.test.ts`, `src/tutorial/test/scripts.test.ts`, and `retime.test.ts` (re-measure `MATCH1_TIMING` only if the stance moves). e2e: `hud.spec.ts` (gold is not a button; foe block opens the list), `live.spec.ts` (no `hud-speed` in live, the speed tag, mute only in the wheel), `onboarding.spec.ts` (match 1 has no emote, minimap buttons or Council; stance asserted against `STAGES.stanceFromMatch`; Leave battle returns to the title), **`boot.spec.ts:49-53`** (the `restart` step goes; the quick route leaves by Retreat), `flows.spec.ts` and `modes.spec.ts` (one leave), `gallery.spec.ts`, `overlap.spec.ts`, `darkMode.spec.ts`, plus `simple-hud.spec.ts`. One ranked match with `hasTouch` for the tip check.

**Screens to compare:** `q-t02-tutorial-start`, `q-t04-after-first-card`, `r-08-hud-match1-mid`, `q-t06-pause-tutorial`, `g-pause-skirmish-mid`, `g-pause-early-mid`, `q-m23-hud-ranked`, `q-m24-emote-wheel`, `q-m26-live-menu`, `q-m27-council`, plus new match 2 and match 3 HUD shots, a live match at 1.5x (the tag), each `_phone` and `_desk`.

## P2. Home, modes and navigation (findings 3, 9; Home words; plate text sizes)

**Owns:** `src/ui/screens/home/**` except `parts.tsx`; `src/ui/screens/modeSelect/**`; `src/ui/screens/warPath/ModesSheet.tsx`; `src/ui/screens/shared/{Decks,MatchStarter}.tsx`; `src/ui/screens/model/{homeMode,warPath}.ts` (the unlock helpers only); `src/ui/components/Nav.tsx`; `src/ui/router.ts` (after Step 0; not the `PauseInfo` interface). Strings: `ui.home`, `ui.hub`, `ui.switcher`, `ui.modesPanel`, `ui.mode`, `ui.lock`, `ui.decks`, `ui.lastBase`, `ui.nav`. ui-plan 2.2, 2.3, 2.6 and 4.1. Merge main after every merge15 merge.

**Home after onboarding and on every visit:**
- Top bar unchanged: profile chip, Amber, Dust (they already read as readouts and open their info panel, U9), the gear.
- Left: the War Path card only. `CapsuleSlots` goes from Home. The Capsules unlock ring points at the tab.
- **Plate:** the opponent row, then one setting chip, then the deck switch.
  - Ranked and Ladder · vs AI: the length chip ("Short war ▾"). It opens the 4-row popover (A9 #2's fallback, now always): Short, Medium, Long and No clock, each with its words and minutes, so the cracked-tower glyph goes; the Last Base Standing info opens from its row.
  - Quick: the same chip for the difficulty ("Normal IV ▾", five rows), replacing Easier and Harder. Daily: "Recruit ▾" (three rows). Skirmish keeps its summary and Change (the setup).
  - **The deck switch stays on the plate as three segments** (owner item 24: "quick switch on Home's battle plate"). Its caption "New: 3 decks. Tap one to switch." shows until the first switch or the third Home visit, then never again (fix `deckHintDue` if it repeats).
- **Unlocks:** one ring per visit. Drop `unlockAlso`: the Ladder plays alone; the War Path card is drawn only once `ui-unlock.campaign` is set or its own moment plays, so it arrives on the next visit with its own ring. The unlock line keeps "Open" (secondary).
- **Locked tabs** (`Nav.tsx`): a padlock and progress, "2/4 wins" (was "4 wins", which reads like a record). A tap still points "Unlocks at 4 wins".
- Plate captions "Opponent" and "Training match": 12 px.

**Modes:** the switcher sheet lists Ranked (vs players), then vs AI: **Ladder · vs AI** (reuse `ui.mode.ladder.*`; the AI badge; "no search"), Quick Battle, Daily Challenge (from 6 wins) and Skirmish. A tap selects and closes (rule 2: the sheet never starts). Ladder · vs AI is a new `HomeMode` value saved through the existing `HOME_MODE_FLAG` flags (no save change); its plate shows the next AI General with badge and tier, the length chip and the deck switch, and Battle starts `{ mode: 'ladder', format }` with no `online`, so it counts for Results by AI tier and the Warden can appear from Arena 8. Skirmish: the first time, its row opens the setup; after that it selects. "All options" goes. `ModeSelectScreen` becomes only the Skirmish setup (S2d): Generals (tiles), difficulty, format, start era, "Standard levels", Play; **the speed row goes** (the match uses Settings › default speed, and the HUD's speed button stays in Skirmish). It opens from the Skirmish row and the plate's Change.

**Targets** (chrome):

| State | Baseline | Target |
|---|---|---|
| Home, returning, Ranked or Ladder · vs AI | 20 (q-m01; g-home-mid 20 + 4 capsule tiles) | 17: trophy bar, profile, Amber, Dust, gear, War Path card, length chip, 3 decks, mode switcher, Battle, 5 tabs (ui-plan 2.3 budget about 17) |
| Home, Quick / Daily / Last Base Standing | 18 / 19 / 21 (+4 tiles) | 17 |
| Home, the first visit after onboarding | 20 + 2 tiles (r-21b) | 16 (no War Path card yet, the unlock line's Open) |
| Switcher sheet | 5 (Close, Ranked, Quick, Daily, All options) | 6 (Close, Ranked, Ladder · vs AI, Quick, Daily, Skirmish); the 17-control All options screen is gone |
| Skirmish setup | measured in Step 0 (about 15 chrome + about 10 General tiles) | baseline − 3 (the speed row) |

**Strings:** add `ui.home.lengthChip` "{length} ▾" (the chevron is an icon, not a glyph in the string, if the chip family has one), `ui.home.lengthTitle` "War length", `ui.home.difficultyTitle` "Difficulty", `ui.lock.winsProgress` "{n}/{max} wins", `ui.switcher.ladderAi` (the row line, for example "Climb against AI Generals. No search"). Report `ui.modesPanel.all*`, the combined Ladder and War Path unlock line and `ui.mode.speed` as unused.

**Tests:** `src/ui/screens/test/{homeMode.test.ts,deckSwitch.test.tsx,router.test.ts,warPathModel.test.ts,screens.test.tsx}`, `src/app/test/{modes.test.ts,uxFlow.test.ts}`, new `simple-home.test.tsx` (Ladder · vs AI builds a request without `online`). e2e: `homeLive.spec.ts` (no slots; search unchanged), `modes.spec.ts` (sheet rows, Ladder · vs AI starts with no search, Skirmish setup), `onboarding.spec.ts` (Ladder ring alone, then War Path next visit), `army.spec.ts`, `flows.spec.ts`, `darkMode.spec.ts` (modeSelect state), `ux.spec.ts`, plus `simple-home.spec.ts`.

**Screens to compare:** `r-21b-home-ladder-settled`, `q-m01-home`, `g-home-mid`, `g-home-campaign-mid`, `g-home-quick-mid`, `g-home-daily-mid`, `g-home-skirmish-mid`, `g-home-last-mid`, `g-modeSelect-mid`, `q-m02-mode-switcher`, plus the length popover, the Ladder · vs AI plate and the next-visit War Path ring.

## P3a. VS and Profile (findings 15, 16; their words). Starts now

**Owns:** `src/ui/screens/vs/**`, `src/ui/screens/profile/**`, `src/ui/screens/model/profile.ts`. Strings: `ui.vs`, `ui.profile`. ui-plan 4.8 and 4.11. Merge main after every merge15 merge.

**VS: cut text lines only** (VS has no controls). Removed: the crumble rope banner (`ropeRow`, `vs-rope`, `ui.vs.ropeTitle`, `ui.vs.ropeRow`; the battle's clock schedule and the Siege call carry the rule; Last Base Standing keeps `vs-last`); the separate mode and length pills become one pill ("Ranked · Short war", or the War Path level pill as today); the AI's tier pill and level become one pill ("Tier III · Level 4"). Reworded: "Plan Lv 3.4" becomes "Average level 3.4" (both your side and the found player's). **The AI's level shows on every AI VS** (owner item 58 Q3); where an arena level applies (Ladder · vs AI, Quick Battle), a level that differs from the arena's says so: "Level 5 · 1 above the arena" or "below". Kept as they are: portraits, names, the AI and Player chips, trophies and arena, the flags and connection bars (art, owner 2026-09-28 and the 10-07 Ranked row), rank seats, the epithet, the General's line and the boss quote, every Daily modifier, "Both sides: every card Lv {n}", Warm-up match, the leaderboard chip `vs-board`, boss disclosures, Rookie AI, "Plays by the same rules as you".

**Profile:** one "Edit" opens a small Panel with the name field and "Change look" (a jump to Customize › General); both pencils go. A playable match row is the button that opens its replay (a chevron at its end; the per-row play button goes). A row from an older build (`r.playable` false) is not a button and keeps "Older version". Favourite card and Results by AI tier move into the "More stats" Panel. The page itself does not scroll at 844x390: identity, key stats and the match list, which scrolls inside its own panel. Keep `RankCard`, the flag entry and the "AI" match tags.

**Targets:** VS text count = baseline (Step 0) − 3 on a timed war vs AI (rope title, rope row, one pill), − 2 on other AI VS, − 1 on Ranked; Profile chrome ≤ 4 (Back, flag, Edit, More stats; now 6 at phone: Back, flag, Edit General, Change name, More stats, Favourite card), match rows reported as tiles; the Watch buttons per row go (5 controls at phone).

**Strings:** add `ui.vs.matchPill` "{mode} · {length}", `ui.vs.tierLevel` "{tier} · Level {n}", `ui.vs.avgLevel` "Average level {n}", `ui.vs.levelAbove` "Level {n} · {d} above the arena", `ui.vs.levelBelow` "Level {n} · {d} below the arena" (with one/other forms), `ui.profile.edit` "Edit", `ui.profile.changeLook` "Change look", `ui.profile.watchRow` (aria) "Watch replay: {when} vs {name}". Report `ui.vs.planLevel*`, `ui.vs.ropeTitle` and `ui.vs.ropeRow` as unused.

**Tests:** `src/ui/screens/test/{vsFoundPlayer.test.tsx,screens.test.tsx}`, `src/app/test/heavyGap.test.ts`, new `simple-vs.test.tsx` (level line per mode, gap note only where an arena level applies). e2e: `modes.spec.ts`, `flows.spec.ts` (VS and Profile), plus `simple-profile.spec.ts` and a VS text check.

**Screens to compare:** `g-vs-general-mid`, `g-vs-player-mid`, `g-vs-warden-mid`, `g-vs-daily-mid`, `q-m22-vs-ranked`, `r-16-vs-match2`, `g-profile-mid`, `q-m03-profile`, plus a Ladder · vs AI VS with a level gap.

## P3b. Result (finding 6; Result words). Starts after `item61-capsule` merges

**Owns:** `src/ui/screens/result/**`, `src/app/ui/ResultScreen.tsx`, `src/ui/screens/model/result.ts`. Strings: `ui.result`, `ui.reward`. ui-plan 2.5 and 4.9. Ask for anything in `AppRoot.tsx` by request (P1 holds it). Merge main after every merge15 merge.

**Rule:** one primary, at most one other forward action, and Home as the way back where the row has one. Watch replay leaves the bar in every mode; the stopping cards keep theirs.

| Situation | Primary | Secondary | Way back |
|---|---|---|---|
| Ranked, Ladder · vs AI, Quick, Skirmish, with a capsule (win, loss or draw: the Sundial claims on any finished match) | Open capsule (the summary's primary is then Next battle) | Next battle (U2) | Home |
| The same, no capsule | Next battle | none | Home |
| War Path win with a capsule | Open capsule (the summary continues to the map) | Continue | none |
| War Path win | Continue | none | none |
| War Path loss (with a capsule: Open capsule is the primary and Try again the secondary) | Try again | "Try Easy" after 3 losses in a row (A18.7.4) | Home |
| Daily | as today: Home | Copy result | none |
| Stopping card (A15.6) | Home | as A15.6: Next battle ("Warm-up match" on the tilt card), Keep playing on the break card | the tilt card's Watch and the wrap card's best-moment Watch stay |
| Onboarding | Open capsule | none | none |

**Chips:** every summary chip says what it is: "+15 Amber", "+3 Dust"; the flag-and-check pill is the quest chip (`SummaryChip` kind `quest`): "Quest done" when done, "Quest 2/3" while in progress; the Clay chip "Clay Capsule 1/2"; the star chip "Star {n}". "Tap to skip" and the expandable rewards toggle stay. The Result's Sundial line uses P5's sentence.

**Measure the flow** (before and after, on production builds, phone): taps and seconds from the Result to the next VS for (a) a Ranked win with a capsule through Next battle, (b) the same through Open capsule, the summary and Next battle, (c) a Ranked loss without a capsule. None may get slower; report the table.

**Targets** (chrome, settled; "Tap to skip" adds 1 while the moment plays): Result with a capsule 3 (now 4: Watch, Next battle, Home, Open capsule; g-result-win-mid); War Path win 2 (Rewards toggle, Continue; now 3); Ranked loss with a capsule 4 (Rewards, Next battle, Home, Open capsule; now 5, q-m30).

**Strings:** add `ui.result.chip.amber` "+{n} Amber", `ui.result.chip.dust` "+{n} Dust", `ui.result.chip.questDone` "Quest done", `ui.result.chip.quest` "Quest {n}/{max}", `ui.result.chip.clay` "Clay Capsule {n}/{max}", `ui.result.chip.star` "Star {n}". Report the bar's replay keys as unused if nothing else reads them.

**Tests:** `src/ui/screens/test/{lastBaseResult.test.ts,screens.test.tsx}`, `src/app/test/{resultCapsuleLook.test.ts,flow.test.ts,stoppingCues.test.ts}`, new `simple-result.test.tsx` (the table, including a loss with a capsule and the stopping cards' Watch). e2e: `flows.spec.ts`, `modes.spec.ts`, and `determinism.spec.ts`, `memory.spec.ts` and `helpers.ts`, which open replays from the Result: switch them to Profile › Last matches (the `ui-budget.spec.ts` change goes by request), plus `simple-result.spec.ts`.

**Screens to compare:** `g-result-win-mid`, `g-result-loss-mid`, `g-result-player-mid`, `g-result-warPath-mid`, `g-result-heavyGap-mid`, `q-m30-result-ranked`, the summary after it (on item 61's build), plus a tilt card and a wrap card.

## P4. Army, Card detail and Album (findings 4, 14, 17; card words; Army sizes)

**Owns:** `src/ui/screens/warplan/**`, `src/ui/screens/cardDetail/**`, `src/ui/screens/collection/**`, `src/ui/screens/model/{plan,armyAge,cards,dex,collection,powerText}.ts`. Strings: `ui.army`, `ui.warplan`, `ui.armyAge`, `ui.advisor`, `ui.card`, `ui.dex`, `ui.collection`, `ui.fort`, `ui.power`, `ui.stat`. ui-plan 4.2, 4.3 and 4.4. `Decks.tsx` is P2's; `DeckSwitch` is already exported (`Decks.tsx:96`): use it without `onEdit` (no pencil). Read the age list from content: merge15 adds the Samurai Age, so nothing may assume a number of ages.

**Army header** (12 controls now):
- **Age stepper** "‹ Stone Age ›" (two arrow buttons, the name between them). Switching ages stays one tap, since it is the most frequent action while building 5 to 8 loadouts. An arrow carries a small count badge when an age that way has empty slots, and the name line says "2 empty slots" when the current age has some. Past the last reached age the arrow shows the next locked age read-only with how it opens, so "More ages" goes.
- The deck switch A/B/C (owner item 24), without the pencil.
- **Undo** only after a change (no disabled placeholder).
- **Auto-fill** as its own button while any slot is empty (the new player's main tool), hidden during the first-open hint (below) and when every slot is filled.
- **More**: Who beats whom, Rename deck, Copy from.
- Back goes (Step 0).

**Army board:**
- Board cards keep their names on phones (11 px bold tag).
- The advisor's "!" becomes words in the band's side column ("No Anti-heavy"), with a 44 px hit.
- "Lv 3.9" becomes "Average level 3.9".
- The locked Fort and Field slots keep their drawn TrophyIcon and lift their text to 12 px: "War Path Bronze 4", "or", the icon and "400" (no emoji in a string).
- The Locked strip and the Album link fold into one "Album · 8/34 found" button.

**Army first open** (after match 1, until the first change): the board, the new card with its hint, and the tabs. The stepper (one age), deck switch, Undo, Auto-fill, More and the Album row appear after the first change or on the next visit.

**Card detail:**
- Owned unit or turret: the bar holds Upgrade (green, primary when ready; otherwise disabled and saying what is missing) and Use, or the "In army" pill. Craft copy shows only when copies are what is missing.
- Unowned card: the bar holds Craft (the existing two-tap spend, primary, with "Unlock" under the price) and the source line ("Found in ..."), nothing else.
- Powers and forts: as today minus the odds link.
- "Show odds" goes from every variant (odds stay on the Capsules tab, the capsule show and Settings › About).
- The showcase plays on its own; the move caption and play/pause appear for 3 s after a tap on the stage.
- "Per enemy ..." and the Card by card lists move under "More stats".

**Album:** the bar holds the Cards, Skins and Feats tabs, one age picker ("Stone Age · 20/34 ▾": a list of every age with its count, which keeps `albumJump.ts`'s glide and shows the age in view) and Filters. All, Have and Missing move into the Filters sheet. "No. 001" goes to 12 px.

**Targets** (chrome; board slots and cards are tiles):

| State | Baseline | Target |
|---|---|---|
| Army header | 12 (q-m11: Back, Undo, 3 decks, 5 age tabs, Auto-fill, Who beats whom) | 6 to 8 (2 arrows, 3 decks, More, plus Undo after a change and Auto-fill while slots are empty) |
| Army, first open | 12 (r-14: Back, Undo, Stone, More ages, Who beats whom, Locked strip, Album, 5 tabs), tiles 13 | 5 (the tabs), tiles 13 |
| Army, returning | 19 (q-m11), tiles 13 | ≤ 14 (header ≤ 8, Album row, 5 tabs) |
| Card detail at rest | 7 (g-card-bonker-mid: Back, next move, pause moves, More stats, odds, Craft copy, Upgrade) | ≤ 4 (Back, More stats, Upgrade, Use), + Craft copy only when copies are missing; unowned 3 (Back, More stats, Craft) |
| Album | 14 (g-collection-mid: Back, 3 tabs, All, Have, Missing, filter, 6 age chips), tiles 8 | 6 (Back, 3 tabs, age picker, Filters) |

**Strings:** add `ui.army.more` "More", `ui.army.ageEmpty` "{n} empty slots" (one/other), `ui.army.avgLevel` "Average level {n}", `ui.army.albumRow` "Album · {n}/{max} found", `ui.army.agePrev` and `ui.army.ageNext` (aria "Previous age", "Next age"), `ui.dex.agePick` "{age} · {n}/{max}", `ui.dex.show` "Show". Report `ui.card.showOdds` as unused.

**Tests:** `src/ui/screens/test/{army.test.ts,dex.test.ts,cardShowcase.test.tsx,collectPlaces.test.tsx,a15.test.tsx}`, new `simple-army.test.tsx` (stepper with 5 and with 9 ages; Auto-fill shows only with empty slots). e2e: `army.spec.ts` (Undo hidden until a change; legend in More; stepper), `album.spec.ts` and `album-jump-engines.spec.ts` (picker instead of chips; the glide must still land on WebKit), `showcase.spec.ts`, `forts.spec.ts`, plus `simple-army.spec.ts`.

**Screens to compare:** `r-14-army-first`, `q-m11-army`, `q-m12-army-slot-tap`, `q-m13-army-card-tap`, `g-army-mid`, `g-army-warn-mid`, `g-army-fort-mid`, `q-m14-card-detail`, `q-m33-capsule-upgrade-tap`, `g-card-bonker-mid`, `g-card-meteor_shower-mid`, an unowned card, `g-collection-mid`, `g-collection-new`.

## P5. Capsules tab, Progress and Settings (findings 7, 13, 19; Sundial and quest words)

**Owns:** `src/ui/screens/capsules/**`, `src/ui/components/{OddsSheet.tsx,oddsModel.ts,LadderNotice.tsx}`, `src/ui/screens/progress/**`, `src/ui/screens/home/parts.tsx` (QuestsPanel, QuestRow, WarChestBar, RoadBar; the currency chips stay as they are), `src/ui/screens/model/progress.ts`, `src/ui/screens/settings/**`. Strings: `ui.capsules`, `ui.odds`, `ui.clay`, `ui.quest`, `ui.feats`, `ui.notice`, `ui.settings`, `capsuleLadder.en.json`. ui-plan 4.1b, 4.6 (tab only) and 4.10. `src/capsule/**` is item 61's; `src/ui/screens/board/**` is the leaderboard's. Merge main after every merge15 merge.

**Capsules tab:**
- One Odds entry: the button next to Open. The header "i" goes.
- The five-tier notice: no change (it already shows only to saves that held Jade or Platinum).
- **The Sundial in one true sentence** (A6.3: every finished match but the tutorial and a Retreat claims a ready capsule, win or lose; the first 10 of a save need no Sundial). With n = free capsules left + ready capsules: "Your next {n} battles each bring a capsule, win or lose." At 0: "Next capsule at {time}." Its info panel keeps the exceptions (`chargesRule`). "Next 10 capsules don't use the Sundial", "Sundial 5/34" and "5 of 34 ready" go.
- The Clay line in plain words: "{n} more trophy battles without a capsule make a Clay Capsule." (one/other).
- The shelf fits at 844: whole tiles, with a "+N" tile for the rest.
- Back goes (Step 0).

**Progress:**
- The ↻ becomes a "Swap" text button. The first tap arms it in place ("Swap? 1 left today"); the second swaps (the spend pattern, rule 14; no meta change).
- The "How quests arrive" icon becomes the caption line under the list.
- The War Path stars and Card Album rows go (each has its home).
- Keep Quests, War Chest, Trophy Road, Leaderboard (item 41), Feats and Record.

**Settings:** every row has one place.

| Place | Rows |
|---|---|
| Top, only when due | The backup reminder and its "Back up now" (B8, DESIGN 7187: protects against save loss) |
| Sound | The four volume sliders, Narrator, the Narrator volume when on |
| Game | Default speed, auto camera, edge scroll (desktop), Mute opponents, quick reveal, break reminder, vibration; then graphics: preset, reduce motion, screen shake, hit-stop, damage numbers, team colours |
| Save | Export code, export file, import, reset, event log export, the tester and live notes |
| Leaderboard (only when the board service is on) | `BoardSettings` as it is (the leaderboard's component; P5 only places it after Save) |
| About | AI facts (and the board line), the founder line, For parents, Capsule odds, Credits |

The live bar (Settings over a running live battle) stays. At 844x390 the reminder (when due), Sound and the start of Game show without scrolling.

**Targets** (chrome): Capsules tab 8 (now 10 on g-capsules-tab-mid: Back, two Odds, Open, Open all, 5 tabs), tiles ≤ 5 including the "+N" tile; Progress ≤ 11 (now 15 on q-m09), + 1 with the board on, + 1 per Claim; Settings panels 4, or 5 with the leaderboard (now 5, or 6).

**Strings:** add `ui.capsules.sundialBattles` "Your next {n} battles each bring a capsule, win or lose." (one/other), `ui.capsules.sundialNextAt` "Next capsule at {time}.", `ui.clay.left` "{n} more trophy battles without a capsule make a Clay Capsule." (one/other), `ui.quest.swap` "Swap", `ui.quest.swapConfirm` "Swap? {n} left today", `ui.settings.game` "Game" (Sound reuses `ui.settings.audio`, which already reads "Sound"). Report `ui.home.freeCapsules`, `ui.capsules.sundialReady`, `ui.clay.progress`, `ui.settings.graphics` and `ui.settings.gameplay` as unused once nothing reads them.

**Tests:** `src/ui/screens/test/{capsuleLadder.test.tsx,model.test.ts,board.test.tsx,strings.test.ts}`, new `simple-capsules.test.tsx` (the sentence's n with free capsules, ready capsules and both; the Clay line). e2e: `sundial.spec.ts` (the new line; `odds-open` becomes `odds-open-stage`), `flows.spec.ts` and `onboarding.spec.ts` (odds entries), `ux.spec.ts` (quest swap), plus `simple-capsules.spec.ts`.

**Screens to compare:** `g-capsules-tab-mid`, `g-capsules-ladder-mid`, `g-capsules-sundial-mid`, `g-capsules-sundial-full-mid`, `r-22-capsules-tab-real`, `q-m19-odds-sheet`, `q-m09-progress`, `q-m10-quest-reroll`, `g-progress-mid`, `g-progress-board-mid`, `q-m05-settings`, `q-m05c-settings-bottom`, `q-m06-reset-confirm`, plus Settings with the board on and with the reminder due.

## P6. Customize (finding 10)

**Owns:** `src/ui/screens/customize/**`. Strings: `ui.customize`, `cosmetic.ui.*`, `avatar.ui.*` (`cosmetics.en.json`, `avatar.en.json`). ui-plan 4.5. Keep the `CustomizeTab` ids in `router.ts` (P2's file) unchanged: map them to groups, so "Try it on" and Flag Atlas deep links still land.

**After:**
- Four top tabs that fit at 844 with icon and label: General, Troops, Battlefield, Emotes.
- Battlefield holds a segmented choice: Bases, Backdrops, Flags, Decorations. Emotes holds Emotes and Quotes. NEW dots move to the group tab and the segment.
- General: the face parts as one row that fits, icons with short labels (no clipped "Mouth", "Beard"). The swatches and shapes stay. Undo shows only after a change. Shuffle keeps a label.
- Back goes (Step 0).

**Targets** (chrome): General ≤ 18 (4 groups, 7 parts, Shuffle, Undo after a change, 5 tabs; now 23 on q-m17: Back, 8 tabs, Undo, Shuffle, 7 parts, 5 tabs), tiles unchanged (13: swatches and shapes); Battlefield ≤ 13, Emotes ≤ 11, Troops ≤ 9 (groups, segments, tabs); no clipped tab at 844, 800 or 667 wide.

**Strings:** add `ui.customize.groupBattlefield` "Battlefield", `ui.customize.groupEmotes` "Emotes". Reuse the existing collection names for the segments.

**Tests:** `src/ui/screens/test/{customize.test.tsx,customizeIcons.test.tsx,general.test.tsx,customizeStage.test.tsx}`. e2e: `customize.spec.ts`, `flagAtlas.spec.ts` (path to Flags), `darkMode.spec.ts`, plus `simple-customize.spec.ts`.

**Screens to compare:** `q-m17-customize`, `g-customize-general-mid`, `g-customize-troops-mid`, `g-customize-look-mid`, `g-customize-emotes-mid`, plus each new group at 844, 800x360 and 1280.

## Words (finding 11): term, fix, package

| Term | Fix | Pkg |
|---|---|---|
| Plan Lv, Lv, Tier III (VS) | "Average level 3.4"; the AI's "Tier III · Level 4", with the gap to the arena when it differs | P3a |
| Lv 3.9, Avg Lv (Army) | "Average level 3.9" | P4 |
| Sundial 5/34, "Next 8 capsules don't use the Sundial" | "Your next {n} battles each bring a capsule, win or lose." (Capsules); the Result's Sundial line says the same | P5, P3b |
| Clay meter 2/2 | "1 more trophy battle without a capsule makes a Clay Capsule." (Capsules); the Result chip "Clay Capsule 1/2" | P5, P3b |
| 1/1, UPGRADE READY, Bronze foil!, Equipped for Bronze | Done or in progress in item 61 | item 61 |
| Overdrive in 4:58 | The line only in the last 30 s before the phase | P1 |
| Scouted | "Enemy cards seen" (foe block, Pause) | P1 |
| Behind: −20% | "Research costs 20% less while behind" | P1 |
| Income research / research more gold / Economy research | One name: "Economy research" (the HUD gold is a readout, so its "Tap for income research" goes; the tutorial line says "Economy research"; quests already do) | P1 |
| Quests about Economy research and Last Stand | Keep the quest text (taught in match 2; quests open at 5 wins) | none |
| "4 wins" on a locked tab | "2/4 wins" with a padlock | P2 |
| Bronze 4 or 400 (Fort slot) | "War Path Bronze 4", "or", the drawn trophy icon and "400", at 12 px | P4 |
| No clock glyph on phones | Words in the length popover | P2 |
| Bare age icons (Army, Album) | The Army stepper names the age; the Album picker names every age | P4 |

## Order, dependencies and merge

**In flight on 2026-12-27:** merged into `main-ipy06f` with PASS feedback: d3-ui, ranks-code, lb-client, lead-proto, depth-b, depth-stakes, depth-board (item 58), audit59-dark (item 59), motion-lib. Live: **merge15** (Samurai Age, push 36 in review) and **item61-capsule** (local, review round 4). `a2-7-retarget` is open but touches only the sim and tools. What stays untouched: Stakes in the HUD, Result and VS (item 58; P1 keeps `depth-stakes`' Overdrive line working in both switch states); the Lead control (behind its switch; P1 counts it only when on); RankCard and rank seats (ranks-code); the Progress board row, Settings' board panel and the VS board chip (lb-client); the rims gate and dark mode (item 59); merge15's Samurai Age (P4 reads ages from content; P3a keeps the boss quote).

**Start:** Step 0, then P2, P3a, P4, P5 and P6 together. P1 and P3b start when `item61-capsule` is merged. The packages own disjoint files (P1 touches only the `PauseInfo` interface in `router.ts`). Shared JSON string files merge by section. Gallery and spec blocks are append-only.

**Merge order:** player impact first, without waiting on Back (Step 0 already removed it): P2, P4, P5, P6, P3a as each turns green; then P1 and P3b. Each package merges `origin/main-ipy06f` before its final shots.

**After the last merge, the orchestrator:**
1. Updates `ui-budget.spec.ts` rows from the reports.
2. Removes the `ui.en.json` keys the reports list as unused, once (grep first).
3. Applies the DESIGN and ui-plan edits from the table above in one pass.
4. Reruns the audit's gallery and flow scripts against a production build and checks every target in this plan against `baseline.jsonl`.
5. Sends the owner a short Danish before and after page with the five largest changes (first battle, Home, Army, Result, ranked HUD), plus the stance question if it is still open.

## Estimated build effort (agent-hours)

| Package | Hours |
|---|---|
| Step 0 | 3.5 |
| P1 HUD, first battle, Pause | 11 |
| P2 Home and modes | 8 |
| P3a VS and Profile | 4 |
| P3b Result | 3.5 |
| P4 Army, Card detail, Album | 9 |
| P5 Capsules, Progress, Settings | 5 |
| P6 Customize | 5 |
| Wrap-up (budgets, keys, DESIGN pass, rerun, owner page) | 3 |
| **Total** | **52** |

## Critique answered

1. Owner decisions reversed without a flag.
   - Speed hidden in matches 1-2: **accepted**; speed stays in training (owner item 34, A2.12), so no question.
   - Deck pickers behind Change: **accepted**; the A/B/C switch stays on the plate, only the length (and Quick and Daily difficulty) goes into a chip.
   - VS level line only on a gap: **accepted, stricter**; the AI's level shows on every AI VS, the gap to the arena level is added when it differs, citing item 58 Q3.
   - VS loses flags, bars, Plan Lv: **accepted**; flags, bars and the found player's level stay, only text lines go, and "Plan Lv" is reworded.
   - All options drops the labelled Ladder: **accepted**; a "Ladder · vs AI" row joins the switcher, and A7.1 and line 2834 are edited (the Arena 8 line stays true).
2. HUD.
   - Gold duplicates the Council: **accepted**; gold is a readout in every match, with `hud-gold`, its pulse and the `m1.killsEarnGold` target kept.
   - Ranked count 12 and match 2 count 10: **accepted**; recounted. Scouted now folds into the foe block rather than leaving, so ranked lands at 12 and match 2 at 10, the latter because speed stays.
   - Age Power missing from match 1: **accepted**; it is in the table.
   - "≤ 3 + cards" impossible: **accepted**; there are two targets keyed on `STAGES.stanceFromMatch`, and onboarding.spec asserts against the constant.
3. Counter counts tiles.
   - **Accepted**: controls.ts splits chrome, tiles and text, with a `data-tile` marker. Baselines come per component from metrics.jsonl, are confirmed by Step 0's run, and every target is re-derived.
   - Army first open is now 5 chrome + 13 tiles; returning ≤ 14 chrome.
   - Customize General ≤ 18 chrome.
   - Capsules 8 chrome.
   - Skirmish setup: the baseline is the setup, minus its speed row.
   - The wheel baseline is 16 and the live menu 3.
   - The Result counts include "Tap to skip" and the Rewards toggle.
   - VS uses a text count.
4. Pause.
   - Training no-result leave: **accepted**; Leave battle maps to `quit()`.
   - Wrong confirm texts: **accepted**; `retreatBody` "Counts as a loss. No rewards." is kept, and every non-training match uses Retreat.
   - Ownership: **accepted**; P1 owns the `PauseInfo` interface, `metaUi.ts`'s pause parts and AppRoot's pause route, and branches after item 61.
   - boot.spec: **accepted**; it is in P1's list.
   - No-scrim lane and `running` variant: **accepted**; both are kept.
5. Result.
   - The rule contradicted the War Path loss row: **accepted**; it is restated as "one primary, at most one other forward action, Home".
   - Loss with a capsule: **accepted**; it shows Open capsule.
   - Watch on stopping cards: **accepted**; it is kept, so A15.6 needs no change.
   - Old replays as buttons: **accepted**; rows with `playable` false stay plain text.
   - The green pill: **accepted**; it is the quest chip, "Quest done" or "Quest 2/3".
   - U2 change: **rejected**; U2 stays, since Next battle remains the secondary as ui-plan 4.9 says, so no capsule show is forced between matches. The taps-and-seconds measurement is **accepted** as a no-regression check.
6. VS.
   - Wrong owner: **accepted**; P3a removes VsScreen's own rope row, and nothing is folded into item 58.
   - Required notices: **accepted**; the "one line" is gone and every listed notice, rank seat and boss quote is kept. VS work is limited to cutting text.
7. Currency chips: **accepted**; they are unchanged, since they already read as readouts and open CurrencyInfo.
8. Frequent actions.
   - Age picker: **accepted**; it is a "‹ Stone Age ›" stepper with empty-slot badges.
   - Auto-fill: **accepted**; it is its own button while slots are empty.
   - Speed tag: **accepted**.
   - Scouted: **accepted, by a better route**; it moves into the foe block, one tap as today, and keeps the research list, so there is no trade-off left to state.
9. Already built.
   - Tips: **accepted**; the bullet and the A8 change are dropped, with one touch check.
   - Five-tier notice: **accepted**; dropped.
   - `DeckSwitch` export: **accepted**; dropped.
   - `canGoBack`: **accepted**; a separate `showsBack` is added.
10. Copy and AI tells.
    - Emoji: **accepted**; the slot keeps its TrophyIcon and the string has no emoji.
    - "Wins each bring a capsule": **accepted**; it becomes "battles ... win or lose", with the first 10 folded into n.
    - Shop language: **accepted**; "Research costs 20% less while behind".
    - "Next battle" panel title: **accepted**; there is no panel any more (the popover is titled "War length").
    - "Voice": **accepted**; the group is "Emotes".
    - "Avg": **accepted**; "Average level".
    - Duplicate tempo key: **accepted**; `hud.live.tempoTitle` is reused.
    - Clay jargon: **accepted**; it becomes a plain sentence.
    - Three names for research: **accepted**; it is "Economy research" everywhere, and the quest "leave" now covers only quest timing.
11. Missing findings.
    - Wheel targets: **accepted**; every option ≥ 44 px.
    - Council tabs: **accepted**; ≥ 44 px wide.
    - "?" ring and padlock well: **accepted**; neither shows in match 1.
    - Unowned card detail: **accepted**; it has a Craft-only bar.
    - Settings map and leaderboard panel: **accepted**; every row is mapped and the board panel shows when on.
    - Backup reminder: **accepted**; it stays at the top when due.
12. Sequencing.
    - In-flight list: **accepted**; it is updated, with merge15 and item61-capsule as the only live UI work.
    - merge15 rebases: **accepted**; P2, P3a, P3b and P5 merge main after each merge15 merge.
    - P1 after item 61: **accepted**.
    - Back in Step 0: **accepted**.
    - P3 split: **accepted**; P3a starts now, P3b after item 61.
    - lib.mjs: **accepted**; it reads `PORT`, `OUT`, `METRICS` and `PW_ROOT`, with one port per package.
    - `ui.en.json` keys: **accepted**; the orchestrator removes them once at the end.
13. Rules-change table: **accepted**; it now carries every edit (A2.12, A15.6 marked no change, the A9 #4 Ranked row, A7.1, line 2834 and the Arena 8 line, A8's stance beats, A9 #2, #3, #6, #7, A9.2, A18.5, A2 line 672, A3 Army, and the ui-plan sections).

## Step 0 result and corrections (orchestrator, 2026-12-27)

Step 0 is merged on main-ipy06f: `router.showsBack` (no Back on the four tab roots; Esc, browser and hardware back still go Home), `tests/e2e/controls.ts` (chrome, tiles, text), `data-tile` markers, `tests/e2e/controls.spec.ts`. The measuring baseline is `docs/design-history/item61/baseline.jsonl` (every row of the audit's `metrics.jsonl` plus 10 new ones); the capture scripts are in `docs/design-history/item61/scripts/` (`lib.mjs` reads `PORT`, `OUT`, `METRICS` and `PW_ROOT` from the environment; run `gallery.mjs`, `flow.mjs` and `flow2.mjs` against a `vite preview` of your build, then `compare-baseline.py`). Screenshot names in this plan (`q-...`, `r-...`, `g-...`) are rows of that capture set: capture your own before and after with the scripts; the audit's image files are not in the repo.

Corrections from the Step 0 review, which override the targets above:
- **Profile** chrome is 5 at baseline (the favourite card is now a tile); the target stays ≤ 4. The match rows are tiles, so their Watch replay buttons do not show in the chrome count: P3a asserts `[data-testid^="replay-"]` has count 0 in its spec instead.
- **Mode switcher** shows 7 at desk in the baseline.
- **Skirmish setup:** measure P2's "baseline − 3" at 1280x720 (14 to 11); at 844 the speed row sits below the fold.
- **Army, returning (q-m11)** stays 19 at phone after Step 0, because the Industrial tab fills the space Back left. P4 must ship "Undo only after a change": the disabled Undo now sits where Back was and its curved arrow reads as Back.
- The rows `r-26-ranked-search` and `r-39-home-end` actually show the Capsules tab (the capture flow stalled there); ignore their names.
- Optional router fix any package touching `src/ui/router.ts` may take: tapping the active tab after a jump that landed as the tab's only entry keeps the jump's origin, so Back stays. In `switchTab`, when `cur === next` and the list has one entry with an origin, clear it (`stack.value = list.length > 1 || list[0]!.origin ? [clean(list)[0] ?? entry(root, false)] : list;`).
- Items hidden under a CSS mask fade still count as visible (the audit counted the same way); leave it.
