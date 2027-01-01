## R7 PARITY (7e9d507a): SHIP

Reviewer R7-PARITY, dimension "battle change and parity". Candidate `origin/main-ipy06f` 7e9d507a against R6
(`origin/main` cf00f0c9). Production builds of both served with `vite preview` at `/ageborn/`.

## Summary

A2.7 (the reach retarget) is the only change to live battles in R7, and it changes them the way the accepted A2.7
report says. With the rule switched off and R6's counter matrices put back, head plays 1,080 AI matches across every
live format, every age window and the off-switch drop economies exactly as R6 does: same winner, same end tick, same
final state hash, match for match. With only the rule switched off (as `tools/retargetReduel.ts` does) 153 of 1,080
matches still differ; each one I traced first diverges on a bot's train choice with an identical sim state up to that
tick, because A2.7 also regenerated `counters.json`, `counters.sig1.json` and `counters.sig2.json`, which the bots read.
That regeneration is part of A2.7 and was proven by re-duel in the A2.7 report, so it is intended.

As shipped, 10% of live matches change winner on the same seeds, lengths stay the same in the short windows and grow in
Full and Last Base Standing wars, and the gates reproduce the A2.7 report's smoke numbers to the decimal. The three
crossed smoke bars are the same three the orchestrator accepted at 4x size. An R6 save with match history loads on R7
with nothing lost; its two R6 replays are refused cleanly ("Older version", no crash, the way back works). Every switch
that should be off is off in the production build. The e2e determinism spec passes. Nothing in this dimension blocks
the release; three minor points and two nits follow.

## Checks run

| # | Check | Result |
|---|---|---|
| 1a | Isolation, rule off **and** R6 counter files (third worktree: head with base's four `counters*.json`), same seeds, 680 live matches (20 per format, all 34 non-tutorial formats: every w1, w2, short, w4, standard, full and last window), 80 each on signatures 1, 2, 3 and merge15 (drop 2, Samurai off). Mixed Generals, tiers 0-10, a third against scripted proxies | **1,000 of 1,000 identical** (winner, end tick, `sim.hash()`) |
| 1b | Isolation, rule off only (head's counter files), same 1,000 seeds | 151 differ (live 139, sig1 8, sig2 2, sig3 2, merge15 0). Traced live #1 and sig1 #18: state hash equal to R6 up to tick 5,348 (resp. 1,069); first difference is a bot command on the next tick (`train slot 0` → `slot 1`, `slot 1` → `slot 2`). Cause: the regenerated counter matrices, not the sim |
| 1c | The Samurai overlay (on, informative only; ships off) | 22 of 80 differ even with R6 counters: the First Cut AI change (`cutBait` off at every tier, `src/ai/tiers.ts`) and the Samurai table edits. Behind `SHOGUN_LIVE = false`; no live effect |
| 2 | A2.7 as shipped vs R6, same seeds (680 live + 160 extra Full/Last, 80 per drop) | Table below |
| 2b | `balance --mode smoke` (mirrors, scenarios, the eight cards the A2.7 report flagged), `exploits --mode smoke`, `lbs --mode smoke`, `strength --mode smoke`, R6 vs head, `--workers 2` | Identical to the A2.7 report's numbers; see "Gates" |
| 3 | Goldens, `SIM_VERSION`, content hashes | Goldens 01-18 and sig3c unchanged byte for byte; golden 19 added; `SIM_VERSION` 10.0.0 → 10.1.0; live hash 7261ed9b → ae96420f, and head's content with the `reachRetarget` field removed hashes to exactly 7261ed9b (drops 1-3 and merge15 likewise give their R6 hashes), so the flag is the only battle-relevant content change. `vitest` on golden, targeting and 3b inert tests: 62 passed |
| 3b | Real R6 save with history on R7 | Played two battles on the R6 build (match 1 and 2 of onboarding, autopilot), exported localStorage, loaded it on the R7 build at 844x390 and 1280x720: both rows in Profile › Last matches read "Older version" and are not buttons; R6 itself plays both replays. No page error, no console error |
| 4 | Saves | `src/save` is byte-identical between R6 and R7 (save version 18, no migration since R6). The R6 save resumes on R7 at the pending capsule 2, then the forced upgrade, then Home; the save R7 writes after loading is identical field for field to what R6 writes from the same start |
| 5 | Switches in the production build | Table below; nothing new reachable without `?dev=1` |
| 6 | `tests/e2e/determinism.spec.ts`, Chromium (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`) | 1 passed (13.9 s) |
| - | `npm run typecheck` (both configs) on head | clean |

### The change as shipped (same seeds, R6 → R7)

Live, by format family (AI vs AI, mixed tiers; Full and Last have 120 matches each):

| Family | n | Winner changed | Median length | p90 length | Base destroyed |
|---|---|---|---|---|---|
| w1 (one age) | 160 | 6% | 5:24 → 5:23 | 6:00 → 6:00 | 118 → 117 |
| w2 | 140 | 9% | 5:54 → 5:57 | 7:15 → 7:15 | 122 → 120 |
| short | 120 | 9% | 6:37 → 6:37 | 7:49 → 7:49 | 120 → 120 |
| w4 | 100 | 11% | 8:23 → 8:20 | 9:48 → 9:41 | 93 → 95 |
| standard | 80 | 12% | 9:46 → 10:03 | 11:53 → 11:47 | 78 → 80 |
| full | 120 | 13% | 9:20 → 10:23 | 16:13 → 15:52 | 119 → 118 |
| last | 120 | 13% | 9:26 → 10:42 | 16:04 → 17:12 | 120 → 120 |

By starting age the change is concentrated where the knockback and shove troops are (winner changed: Stone 16%, Bronze
16%, Medieval and Gunpowder 8%, Industrial 6%, Modern 0%, Future 2%, Cosmic 5%), which matches the A2.7 report's
most-moved cards (Hoplite, Wooden Horse, War Chariot, Tuskback, Destrier Knight, Cuirassier). Mean base HP left at the
end moves by at most 2 points in any group. Side-0 wins 379 → 380 of 680: no side bias. Paired length change: Full
+29 s ± 34 s (not significant), Last Base Standing +62 s ± 37 s (significant at this size; see finding 2). Drops: winner
changed sig1 6%, sig2 2%, sig3 4%, merge15 9%; medians within ±6 s, p90 between -49 s (sig3) and +25 s (sig1, merge15).

### Gates (R6 → R7, smoke)

Every number below equals the A2.7 report's smoke table (`docs/reports/cloud-a2-7-retarget.md`), so R6 and the A2.7
builder's base are the same battles, and so are R7 and its "after".

| Row | R6 | R7 | A2.7 report |
|---|---|---|---|
| balance totals (mirrors, scenarios, 8 cards) | 96 pass, 23 fail | 93 pass, 26 fail | - |
| Standard War Final Bell (≤ 8%) | 7.5% pass | **9.0% fail** | 7.5 → 9.0 |
| Short / Standard median length | 7:19 / 10:23 | 7:27 / 10:43 | same |
| Standard first-mover (47-53%) | 54.0% fail | 51.0% pass | same |
| mammoth_matriarch win rate | 36.4 | 47.5 | same |
| elk_chieftain | 41.9 | 48.6 | same |
| squire_pair / greatsword_knight | 44.5 / 55.0 | 52.2 / 47.9 | same |
| antimatter_rifler | 54.0 | 46.8 | same |
| charybdis / rhodian_slingers / discus_thrower | 48.5 / 49.5 / 50.9 | 55.5 / 56.0 / 57.4 (three pass → fail) | same |
| exploits totals | 77 pass, 16 fail, 56 info | 77 / 16 / 56 | same |
| No research vs Balanced, standard (≤ 30%) | 27% pass | **37% fail** | same |
| No research, short | 51% fail | 42% fail | same |
| No power, standard (20-40%) | 42% fail | 36% pass | same |
| Few soldiers then evolve vs tier IV, short (≤ 10%) | 11% fail | 16% fail | same |
| Flag / shield / long-range ball, short | 20 / 27 / 37% | 30 / 36 / 38% (all ≤ 45%, pass) | same |
| lbs | 20 pass, 2 fail, 3 info | 21 pass, 1 fail | (not in report) tier-7 mirror median 15:34 → 15:39 (fail both), p90 20:13 → 18:00, wall-time row fail → pass |
| strength | 30 pass, 3 fail | 31 pass, 2 fail | (not in report) tier ladder now strictly rising in both formats; tier X vs VIII short 40% → 52.5% (fail both) |

Cards and strategies beyond 3 points at smoke size: mammoth_matriarch +11.1, squire_pair +7.8, antimatter_rifler
-7.2, greatsword_knight -7.1, charybdis +7.0, elk_chieftain +6.8, rhodian_slingers +6.5, discus_thrower +6.5; no-research
standard +10, no-research short -9, no-power standard -6, no-power short +9, few-then-evolve short +5, flag ball +10
(short and standard), shield ball +9 short / -11 standard. These are the rows the A2.7 review and the orchestrator
already weighed: at 4x (`a27-confirm-a`) none of the three crossed bars held and R6 already fails them at that size; at
full card size only Mammoth Matriarch (+4.9) and probably Elk Chieftain (+3.2) move for real, both toward 50. I did not
rerun the full 200-card balance (a run of about four hours a side was cut short by the account limit); my card rows are
the eight the earlier review singled out, and they match exactly, so I see no reason to expect the rest to differ.

### Switches in the production build of head

| Switch | Value | Reachable by a player without `?dev=1` |
|---|---|---|
| `battle.reachRetarget` (live content) | 1 (in the built content chunk) | yes, intended (A2.7) |
| `SHOGUN_LIVE` | false | no |
| `LIVE_SIGNATURE_DROP` / `LIVE_OVERLAYS` | 0 / [] (drops 1-3 not live) | no (the drop preview needs a dev or owner-preview build) |
| `MERGE15_LIVE` | false | no |
| `LIVE_MINT` | false | no (the Mint preview needs a dev or owner-preview build) |
| `LIVE_UPGRADE_PATHS` | false | no (the one scripted first upgrade of onboarding still shows, as on R6) |
| `ranks.enabled` (content) | false | no |
| Leaderboard (`VITE_BOARD_URL`) | not set in any workflow | no |
| Steering a troop (`lead`) | off | no (`?dev=1&lead=1` only) |
| `ANNOUNCER_LIVE` | false | no |
| `MATCH_STORY_RELEASED` | false | no (`?dev=1&story=1`) |
| `STAKES_RELEASED` | false | no |
| `LEVEL_MARKS_LIVE` | false | no (`?dev=1&marks=1`) |
| `DEPTH_B_LIVE` | false | no |
| `STANCE_FROM_MATCH` | 1 | yes, intended (item 61 P1) |
| `CONQUEST_FOLD_LIVE`, `WORLD_HD_LIVE`, `FORT_SLOT_IN_BATTLE`, `FIELD_SLOT_IN_BATTLE` | true | yes, already live on R6 |

No switch changed value between R6 and R7; `ANNOUNCER_LIVE` and `MATCH_STORY_RELEASED` are new and off.

## Findings

1. **Minor. R6 replays become unwatchable on R7.** What: every match a player recorded on R6 shows "Older version" in
   Profile › Last matches and can no longer be opened (the R6 build plays the same two replays). Where:
   `src/app/replayPlayer.ts` `replayCompatible` (content hash and `SIM_VERSION` must match);
   `src/ui/screens/profile/ProfileScreen.tsx`. Why: A2.7 changes live combat, so a 10.0.0 replay cannot reproduce on
   10.1.0; decisions.md already accepts this. The refusal is clean: the rows are labelled, not buttons, no error, Back
   works. How I saw it: `docs/reviews/r7-parity/r6-save-on-r6-profile-phone.webp` (R6: arrows, playable) against
   `r6-save-on-r7-profile-phone.webp` and `r6-save-on-r7-profile-desktop.webp` (R7: "Older version"). Fix: nothing
   before release. Say it in the R7 release notes ("replays from before this update can't be played"), so a player is
   not surprised that their history stopped being watchable.

2. **Minor. Last Base Standing matches run about a minute longer.** What: on the same 120 seeds the paired mean length
   of Last Base Standing rises by 62 s (± 37 s), median 9:26 → 10:42, p90 16:04 → 17:12; Full War +29 s (± 34 s, not
   significant). Where: live content, A2.7 (`src/sim/systems/targeting.ts`). Why: the same effect the A2.7 report saw
   (+8 s short, +20 s standard): blocked troops now trade instead of standing. The `lbs` gate still passes its p90 bar
   (18:00 ≤ 26:00), and its tier-7 mirror median was already below its 17:00-23:00 band on R6. How: rows "full" and
   "last" in the table above. Fix: none for R7; have the next balance pass look at Last Base Standing length with the
   rule on (run `lbs --mode full`).

3. **Minor. Two documents the A2.7 ruling rests on are not in the repository.** What: decisions.md and the A2.7 report
   cite `docs/reports/a27-confirm-a.md` and `docs/reports/a27-confirm-b.md` for the acceptance of the three crossed bars
   and the card moves; neither file exists on main-ipy06f (`git ls-files | grep a27` finds none). Why: a later reader
   cannot check the 4x numbers the release decision depends on. Fix: commit the two reports (or their numbers) under
   `docs/reports/` from the sessions that produced them.

4. **Nit. Stale counter files behind off switches.** `counters.m15.sig2.json` was not regenerated for A2.7 and
   `counters.shogun.sig2.json` changed for other reasons; both are behind `MERGE15_LIVE` / `SHOGUN_LIVE = false`, so no
   player meets them. Fix: regenerate both with the rule on before either switch is turned on (already noted as nit 5
   of the A2.7 review, assigned to MERGE15).

5. **Nit. `?dev=1` switches work in the production build.** The story, stakes, level-marks and lead switches read
   `?dev=1` without checking `DEV_SWITCHES`, unlike mint, paths and the drop previews. Same on R6, so not new and not
   reachable by normal play, but a shared link with `?dev=1&lead=1` turns on an unreleased mechanic on the live site.
   Fix: gate `leadFromUrl`, `matchStoryOn`, `stakesOn` and the marks override on `DEV_SWITCHES` as `mintFromUrl` does.

## Method notes

- Harness: a scratch copy of `HeadlessMatch` loops (not committed) run in three worktrees: R6, head, and head with R6's
  four counter files. Each match: format `formats[i mod 34]`, seed `7000 + 13i`, level 7, baseline plans, side 0 a
  General `GENERALS[i mod 11]` at tier `7i mod 11`, side 1 either another General or (every third match) a scripted proxy
  (balanced, eco_greed, turret_turtle, cheap_spam, rush, heavy_ranged, mass_splash, power_spam).
- The CODE review's 4 of 4 identical matches (rule off, head's counters copied into base) is the same proof from the
  other side; together they show the sim change and the counter regeneration are the whole battle difference.
- The full-size balance run of 81,600 matches a side was started and lost to the usage limit at 15%; the card rows above
  are from a second run limited to the eight cards the A2.7 report flagged, with the mirrors and scenarios at full smoke
  size.
