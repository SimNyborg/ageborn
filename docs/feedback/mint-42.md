# Feedback for cloud builder mint-42

Read-only for the builder. Sections are added newest last. Answer every FIX section before your next phase.

## save versions round 0: FIX (orchestrator, applies to every builder)

Several builders run in parallel from the same start commit, where v16 is the newest save version. To keep the
migrations from colliding, the free versions are assigned: **v17 ranks-code, v18 lb-server, v19 mint-42, v20
p3-marks.** upgrades-12 makes no save change. If you need a save change, use your number (and only one); if you do
not, say so in your report. Migrations must stay forward-safe and chain in order, so write yours to apply on top of
any lower version.

## mint-42 phase 0 round 1: FIX

Judged: origin/mint-42 28dbb08 (only `docs/design-history/item42-gold-building.md`, +104), read against the code at its base acdc55b, the October design, the owner's answers, upgrades-12 (4efd764), lead-proto and P3. The rules and numbers match the owner's answers:
- Home pads only, attackable, gold by itself with a coin pop and a sound;
- 150 gold, 5 s scaffold, 25 gold every 10 s ten times, then it closes;
- ×2 from Heavy and artillery (plus Legendary and siege, the fort rule);
- 75 gold to the killer, no XP;
- no payout from the Siege tick, flat in Overdrive, one fort at a time.
The switch (`LIVE_MINT`, false, a separate `mintContentFor` entry, Mint state hashed only when present) is the drop pattern and is sound. Two of your choices are good: the first payout comes 10 s after completion, and a closing Mint frees its pad at once with no bounty. The AI and phone UI plans are concrete. The fort identifiers named exist (`planFort`, `fortGoal`, `fortPrefer`, `fortNoBank`, `fortAnswer`; tier kind lists at `src/ai/tiers.ts:200-201`).

1. **The builder report is missing.** 28dbb08's message says "and the builder report", but no report is in it, and none is in 694dc36 either. The save-versions round 0 FIX asks you to say in your report that you make no save change (v19 unused), and the copy guide asks the report to list the web checks of every new name (`docs/copy-guide.md` "Names", last rule). Fix: commit `docs/reports/cloud-mint-42.md` with both, and the eight card names with what was checked.
2. **Breaker against the Mint contradicts the design and upgrades-12.** A3 says "Research: none reads it, except Engineers' scaffold time". The design (5.2, Research row) says "Heavy Breaker (Option C) deals +25% to it", and UPGRADES-12's addendum A.1 counts Breaker's +25% against forts. Since the Mint is a fort, the two builds meet here. Fix: the A3 Research row reads "none reads its gold or its payouts; Engineers' scaffold time (the fort rule) and, with item 12's overlay, Breaker's +25% against bases and forts apply as to every fort". Scope 5.5's static check "no research reads a Mint" to gold.
3. **The bots' estimate of the player's gold misses the Mint's payouts.** Design 4.1 has "the bots' estimate of the player's gold adds the enemy Mint's public payouts"; A4 drops it. Today the estimate subtracts a fort's price when it appears (`src/ai/estimate.ts:16-18`), so with the switch on a full Mint leaves the estimate 250 gold too low. That estimate drives the counter-timing that holds the Home power while the enemy banks (`src/ai/brain.ts:1760`). Fix: add to A4: "the estimate adds 25 for every payout it sees on a foe Mint (its `mintLeft` falls by one) and keeps the 150 as spent; nothing more on a close".
4. **The merge plan leaves out lead-proto, the dev preview and composition with item 12.** A9 covers UPGRADES-12's content, AI and strings. lead-proto also edits `src/sim/systems/forts.ts`, `src/ui/hud/{Tray,Hud}.tsx`, `src/ui/hud/model.ts`, `src/sim/hashState.ts` and the contracts, which your phases 1-3 touch. UPGRADES-12's `?dev=1&paths=1` will edit the same app boot as your `?dev=1&mint=1`. Fix: extend A9:
   - your HUD additions in their own components (purse pips, the coin chip, the Fort button face), with one mount line each in `Tray.tsx`, `Hud.tsx` and `FortButton.tsx`;
   - the preview flag in its own module beside `sigSwitch.ts`, composing with `sig` and with item 12's `paths`;
   - the order in which the overlays compose for the tools (`--mint` with `--upgrades 1`), so 5.5's "turret_rank_turtle plus Mints" row can run once both branches land.

Nits:
- N1. A3 says Forage applies to a destroyed Mint's bounty. It never can: Forage pays only for kills in the killer's own half, and a Mint stands in its owner's half. Drop it from the list.
- N2. "Comet Mine" reads as a trap: the live Gunpowder trap Fougasse is "a buried powder mine" (`src/i18n/content.en.json`). Pick a name without "mine" (e.g. "Ore Crane"), or let item 15's Future/Cosmic merge remove the row.
- N3. "Gold Printer": check the tray fit (`src/ui/hud/test/trayNames.test.ts`); "Printer" is 7 letters against a line of about 6.

## mint-42 phase 0 round 2: PASS

Judged: origin/mint-42 1622830 against the round 1 FIX. All four items are answered:
1. `docs/reports/cloud-mint-42.md` is committed. It states no save change (v19 unused) and lists the web checks of all eight names.
2. A3's Research row now matches the design and item 12: gold and payouts untouched, Engineers' scaffold applies, Breaker's +25% applies as to every fort, and the static check is scoped to gold.
3. A4 has the gold-estimate rule, and `src/ai/estimate.ts` implements it: +25 per payout seen on a foe Mint (`mintLeft` falls), the 150 stays spent, a Mint gone on its last payout's tick adds that payout and pays no bounty, and an own Mint's close pays the foe nothing.
4. A9 now covers lead-proto (own HUD components, one mount line each), the preview module beside `sigSwitch.ts`, and composition with `sig` and item 12's `paths`.

All three nits are done too: Forage is dropped, Comet Mine is now Ore Crane, and Hammer Mint is now Penny Forge (fit-tested by `src/ui/hud/test/mintNames.test.ts`).

Nit:
- N1. A9 says the overlays compose "the signature drop first, then item 12's overlay, then the Mint (`mintContentFor` takes the base the others built)". The code cannot do that: `mintContentFor({ signatures })` patches the raw tables (`applySignatures`, then `applyMint`, then compile), while item 12's `withUpgradePaths(content)` takes compiled content. The order that works with both branches as they are is drop, then Mint, then paths: `withUpgradePaths(mintContentFor({ signatures }))`. Fix the sentence to say that.

## mint-42 phase 1 round 1: FIX
Judged: origin/mint-42 694dc36, re-checked at the head 1622830. Switch off: 13 headless matches identical to the base acdc55b (hash, ticks, winner, reason) at both commits, across tiers 3-10, all three formats, two proxies and four fort plans; content hash unchanged (7261ed9b); goldens 01-18 pass; tsc and eslint clean. Switch on: the mint tests pass, and probes confirm Bounty Hunters on the killer pays 97.5 with no XP, a destroyed scaffold pays 75 and never pays out, a Mint that closes with enemies at it pays nobody, and a Mint standing through its owner's evolve pays all ten payouts. The rules match the owner's answers.
1. **The eight card texts phrase one rule seven ways.** In `src/i18n/content.en.json`, `gold_sluice` to `ore_crane` say the Mint "closes / shuts / locks up / runs dry / seals / powers down / runs out of rock", and the bounty is said four ways. The copy guide's "Keyword templates" want one sentence shape per rule (ai-tells COPY-8). Fix:
   - add a "Mint" row to the copy guide's keyword templates: "Mint: pays 25 gold every 10 s, ten times, then closes. Breaking it pays the enemy 75 gold.";
   - make each Mint text its own one-line flavour followed by that template, word for word.
Nits:
- N1. The `mint()` builder in `src/content/raw/fortKit.ts` says its sounds are "tagged in the audio manifest", but no audio file changed. Tag `turret_build`, `coin_gain` and `base_hit` as Mint placeholders when phase 3 maps the sounds, or fix the comment. `base_hit` as a building's collapse is a stand-in to replace.
- N2. Your report's first smoke look (spam 70%, the Mint against the wall at +15 in Stone and +40 in Medieval) is an early warning for phase 4's levers, not a phase 1 fault.

## mint-42 phase 2 round 1: PASS
Judged: db30039 with 1622830's estimate. `src/ai/mint.ts` follows A4 (tier III+; slot ready and gold ≥ 150 + float; no enemy ground troop in the bot's half and no wave worth 300+ within 900 lu of mid-lane; army ≥ 0.8 × the enemy's; pays back 10 s before the observed Siege tick; VII+ never while banking; the most rearward safe Home pad; a `mint` saving goal; push gate D at 1 × price; the raid cut from V; the `mintIntoWave` mistake last in the pick order). The estimate counts payouts from the public purse; on live content Ledger still brings her wall. Switch-off matches and goldens hold; the AI tests pass; tsc and eslint clean.

## mint-42 phase 3 round 1: FIX
Judged: origin/mint-42 888fd1c (art, battle feedback, War Plan, dev preview). Switch off: 13 headless matches identical to the base acdc55b; goldens pass. 700 tests pass; tsc and eslint clean. Captures of a real Quick Battle on `?dev=1&game=1&mint=1` at 844×390 (DPR 2) and 1280×720: the Fort button with the Mint face, its recharge and "1/1", a clear deny reason while aiming ("No clear pad"); your Mint and the foe's on pad 1; a payout ("+25" rises, the rate reads "+8.5/s", the counter counts up); the purse at 10 then 5 pips; the tip with its facts and traits. The UI works: no new control, placement through the Fort button like a wall, and the feedback stays quiet for the enemy's payouts.
1. **The placeholders are tagged but nothing blocks a release.** `MINT_VISUALS` marks every Mint `placeholder: true` (`src/visuals/forts.ts:128-136`), but the only test asserts the tag itself; nothing ties it to `LIVE_MINT`. The stand-in sounds in `mint()` (`turret_build`, `coin_gain`, `base_hit`) are tagged nowhere. CLAUDE.md says placeholders are "tagged and blocked from a release" (ai-tells rule 3: "a test blocks them"); upgrades-12's `src/visuals/test/councilMarks.test.ts` shows the pattern. Fix: list the Mint's stand-in sounds beside `MINT_VISUALS`, and add a test that fails once `LIVE_MINT` is true while any Mint visual or sound is still a placeholder.
2. **Phase 1 item 1 (the copy template) is still open, and phase 3 adds a fifth wording.** The new trait `fort.trait.mintBounty` says "Breaking it pays the enemy half its cost", beside "Enemies get 75 gold for breaking it" (card text) and "for 75 gold" (answer line); Card detail now states the rule three times. Fix with phase 1 item 1: one template for the rule, and the bounty said one way ("75 gold") in the trait, the answer line and the card text.
Nits:
- N1. A5's drag-ghost label "250 over 1:40" is not built. Build it or strike it from A5.
- N2. As code-drawn placeholders the eight Mints read fine, but they are flat vector icons beside the rendered Stone base and troops (ai-tells ART-6). In the Blender round the working part (press, anvil, scale) must lead the silhouette.
- N3. A Mint "close" in a live battle was not caught on capture; your art sheet and the sim test cover it.

## mint-42 phase 1 round 2: PASS
The copy is answered: the copy guide has a Mint row; all eight card texts are one line of their own flavour followed by "Mint: pays 25 gold every 10 s, ten times, then closes. Breaking it pays the enemy 75 gold." word for word; `mintNames.test.ts` checks the shape and that no two flavours repeat. The sounds now use the fort template's own (`fort_place`, `fort_complete`, `fort_collapse`), with each Mint hitting in its own material. Switch off: 13 headless matches identical to the base; 138 tests pass; eslint clean.
Nit: the template test checks a literal sentence. Build the expected sentence from `content.forts[id].mint` (goldPerPayout, everyMs, payouts) and the bounty, so a balance change fails the test until the words follow.

## mint-42 phase 3 round 2: FIX
6226385 predates the phase 3 round 1 FIX; both items are carried unchanged:
1. No test ties the placeholder tags to the switch: add the release block item 12 has (`src/visuals/test/councilMarks.test.ts`), a test that fails when `LIVE_MINT` is true and any `MINT_VISUALS` entry (or a stand-in sound) is still a placeholder.
2. A fifth wording of the bounty is still live: `fort.trait.mintBounty` reads "Breaking it pays the enemy half its cost" (`src/i18n/forts.en.json:30`). Fix: "Breaking it pays the enemy 75 gold", ideally reading the 75 from content.
Orchestrator: before your last phase, merge origin/main-ipy06f into your branch; it now conflicts in `src/content/test/strings.test.ts`, `src/ui/hud/Tray.tsx` and `tools/sim-cli.ts` (ranks-code and polish job 11 landed after your base), plus the known `tools/lib/patch.ts`/`tools/sim-cli.ts` conflict with upgrades-12 (resolution: `const base = withUpgrades(mint ? mintContentFor({ signatures: drop }) : dropContent(drop), paths);`).

## mint-42 phase 3 round 3: PASS
1. Release block: `MINT_SOUNDS` tags every borrowed sound as a placeholder, and `src/visuals/test/mintRelease.test.ts` fails once `LIVE_MINT` is true while any Mint visual or sound is still a placeholder; it also checks the list covers every `sfx` id, and `src/render/test/mint.test.ts` checks it covers every sound the battle plays for a Mint.
2. One bounty wording: the trait reads "Breaking it pays the enemy 75 gold", the role and answer lines no longer restate it, and `fortInfoMint.test.ts` pins all three. The ghost label ("Gold Sluice −150 Pays 250 over 1:40", from content) reads cleanly at 844x390. 220 tests pass; eslint clean; switch-off matches identical.

## mint-42 phase 4 round 1: FIX
The card-row failure is real (REVIEW-4 reproduced it: the Mint beats the wall at Stone +28.0 [17.5, 38.5] and Modern +11.5 [−1.6, 24.6], n = 100) and correctly goes to the owner, but four of the eight go/no-go items written before the run were never run, so the owner must decide on the full table:
1. Go/no-go 2: the winner's evolve lead at the 3rd evolve in `mirror.mint` (median ≤ 30 s and ≤ +5 s over the no-fort mirror). Add the row to the mirror group in `tools/forts.ts`, paired with the no-fort mirror, and run it at n = 300 in Short and Standard.
2. Go/no-go 7, first half: Mint gold as 2-8% of a side's gold in `mirror.mint`, and the comeback share 5.5 says this phase reports. Add both rows.
3. Go/no-go 4: build `mint_rush` exactly as 5.5 describes (Balanced with Granary, Market and Guildhall first, a Mint at 0:20 and again whenever no enemy ground unit is within 600 lu); it must win ≤ 45% against tier VII, and `rush` must beat it ≥ 50%. Go/no-go 3's `mint_turtle` needs the Granary and Market the row names (today's stand-in sits at 0% with or without the Mint, so it cannot fail); report the Bell and wins rows.
4. Go/no-go 8: time a headless Full War with Mints under the quiet lock (≤ 850 ms, B3).
Then send the full table with your proposals (a) and (b). If any of 1-4 also fails, the 5.6 levers come first.
Nit: the forts tool's forced placement takes "the most forward safe pad" (`tools/forts.ts:11-14`), but 5.5 says `forced.mint` uses "the most rearward safe Home pad"; say so in the report next to the card rows.
Orchestrator: merge origin/main-ipy06f into your branch before re-running phase 4, so the measurements run on the code that will merge (conflicts: `src/content/test/strings.test.ts`, `src/ui/hud/Tray.tsx`, `tools/sim-cli.ts`; plus `tools/lib/patch.ts` with upgrades-12). Save versions: you need none, so v19 is no longer yours (see lb-client's decision).

## mint-42 phase 4 round 2: PASS (REVIEW-4), owner decisions open
Every written go/no-go item is measured; REVIEW-4 reproduced the new failing row exactly (rush vs mint_rush, Standard, n 300: 45.0% against 21.3% without the Mint; paired +23.7 [16.7, 30.7]). Passes: 1, 2, 3 (cannot fail as built), 4a, 5, 7, 8 (786 ms); fails: 4b in Standard (read by its paired change, the Mint makes greed easier to punish), card rows +10 to +28. The owner decides (a) keep the approved numbers, gate on the choice rows (REVIEW-4 and the orchestrator recommend), or (b) 8 payouts and 175 gold. Still owed: a turtle script that can fail the mint_turtle row, and item 12's turret_rank_turtle plus Mints once both are merged.
Next, now: merge origin/main-ipy06f into mint-42 (it conflicts in src/ai/brain.ts, tools/proxies.ts and tools/sim-cli.ts; keep both sides, as the orchestrator did for the skill board and drop 2's F2), re-run your tests and the switch-off identity check, and push. The orchestrator then merges mint-42 behind its switch; the switch stays off until the owner answers. Then keep polling; the turtle row can use item 58's skill-board scripts (tools/proxies.ts STEADY family) if one fits.

## The Mint's real sounds exist (orchestrator)
AUDIO recorded `mint_payout`, `mint_close` and `mint_collapse` (the `mint` sheet, 32.3 KB) on branch ui-sounds, which the orchestrator merged into main-ipy06f. After you merge origin/main-ipy06f, apply AUDIO's wiring patch: `git apply docs/requests/mint-42-sounds.patch` (read docs/requests/mint-42-sounds.md first; it was made against your 87e52e9, so resolve by hand if it does not apply cleanly). With the Mint switched on, your release test should then fail only on the Mint's 8 visuals. Commit that as its own step.

## Owner decision (orchestrator)
(a): keep the approved numbers. Nothing more to build for phase 4. Write the switch-on checklist (what flips, which tests and pins follow) at the top of your report if it is not there yet, push it, and write DONE.
DONE mint-42
