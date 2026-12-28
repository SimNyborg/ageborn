## R6 PARITY (4acc4b59): SHIP

Reviewer: cloud reviewer R6-PARITY, 2026-12-28. Base: R5 = `origin/main` at 81a8eb12. Head: the candidate 4acc4b59 (150
commits later). `origin/main-ipy06f` had moved on to 2760c390 when this review started; that commit only adds
`docs/feedback/a2-7-retarget.md`, so everything below holds for it too.

### Summary

With every switch at its shipped value, R6 plays the battle exactly as R5 does. 438 AI-vs-AI matches (238 on the live
economy over all 34 formats and all eight ages, 40 each on d1, d2, d3, m2 and m3) give the same winner, the same end
reason, the same tick count and the same final state hash, match for match, in base and head. The 18 R5 goldens are
byte-identical, SIM_VERSION is still 10.0.0, and the live, drop and merged content hashes do not move. Only the Samurai
content hashes change, and the Samurai Age ships off. The save version is still 18 and has no new migration. A real R5
save loads on head and reaches Home. No release switch changed value, and no new switch was added. The decisions log
names no intended live battle change after R5: the death-fling work is view-only, and the A2.7 sticky-target fix
(`docs/requests/wp2-sticky-target-out-of-reach.md`) is not on head. Nothing in this dimension blocks the release.

### Checks run, with results

1. **Goldens.** All 18 files in `src/sim/test/golden/` at 81a8eb12 have the same git blob in 4acc4b59. Head adds one file,
   `sig3c-first-cut.json`. It is recorded on the Samurai fixture content and guarded by the new
   `goldenFixtures.test.ts`. `SIM_VERSION` in `src/sim/replay.ts` is `'10.0.0'` on both sides.
2. **Content hashes**, computed in both worktrees with `contentFor`:

   | content | base | head |
   |---|---|---|
   | live (= d0) | 7261ed9b | 7261ed9b |
   | d1 / m1 | d20a3fe7 / 75c4d905 | same |
   | d2 / m2 | 30643b66 / 49d39cb0 | same |
   | d3 / m3 | 5cd5e2f4 / 0157082c | same |
   | m0 | e5483d3d | same |
   | Samurai s2 / s3 | f4f0ebbb / 278226f3 | 070ecbec / e0d234fc (intended: phase 4e tuning, behind `SHOGUN_LIVE`) |

   On head, `vitest run src/sim/test/golden.test.ts src/sim/test/goldenFixtures.test.ts src/content/test src/save
   src/sim/test/signatures3b.inert.test.ts tests/integrity --testTimeout=120000` gave 91 files and 1,501 tests passed
   (1 skipped). That includes the release, drop, merged and Samurai pin tests and every save migration test.
3. **Save.** `SAVE_VERSION` is 18 on both sides, and `src/save/migrations` and `src/meta` are unchanged. The only save
   change is `src/save/shogun/step.ts`, where the Samurai starter power is renamed from `tall_grass` to `reed_beds`. That
   step runs only in the Samurai preview, which the live build leaves out. End to end: on the base production build I
   played the first training battle with `?dev=1&autopilot=1` and copied localStorage (`ageborn.save.A/B` v18, event log,
   replays, an unopened Starter Capsule). Then I loaded that storage into the head production build at 844x390. Head
   resumed the capsule show, opened it, and reached Home ("One more training battle", Pip Quickstep, 190 amber). There
   were no page errors. Screenshots: `r6-parity/base-r5-save-source.webp` (base, before) and
   `r6-parity/head-home-after-r5-save.webp` (head, after).
4. **AI-vs-AI batch.** I used one script for both trees, kept outside the repo; each tree has its own `npm ci`. It
   seats `createBot` (the live entry) on both sides with each General's own War Plan, falling back to the baseline plan
   where that plan does not cover the format's ages. The 11 Generals include the scripted Grogg, the tiers run 0-10, the
   levels 1-10, and one match in three carries an `arena` on the profile. Seeds and every choice are a fixed function of
   the match index, so base and head play the same matches.

   | economy | matches | formats | identical (winner, reason, ticks, final hash) | outcomes on head |
   |---|---|---|---|---|
   | live | 238 | all 34 (every w1 age, w2, w4, short, standard, full, last) | 238 / 238 | 106 side 0, 129 side 1, 3 draws; 25 Final Bell |
   | d1 | 40 | 34 | 40 / 40 | 18 / 22 / 0 |
   | d2 | 40 | 34 | 40 / 40 | 17 / 22 / 1 |
   | d3 | 40 | 34 | 40 / 40 | 19 / 20 / 1 |
   | m2 | 40 | 27 | 40 / 40 | 20 / 19 / 1 |
   | m3 | 40 | 27 | 40 / 40 | 19 / 20 / 1 |

   No match differed, so there was no first differing tick to trace. The Samurai overlay stayed off in every run, as
   it ships.
5. **E2E determinism.** `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/determinism.spec.ts
   --project=chromium --trace off` on head passed. All 19 goldens re-simulate identically in Chromium and in Node.
6. **AI and sim unit tests.** `vitest run src/ai src/sim --testTimeout=120000` on head: 111 files, 1,310 tests passed.
7. **Shipped switches**, read from head's source. Every value is the same as on base: a full diff of every exported
   boolean constant and every `*LIVE*` constant in `src` shows no change.

   | switch | value | reachable anyway in the production build? |
   |---|---|---|
   | `SHOGUN_LIVE` (Samurai Age) | false | No. `?dev=1&sig=3&shogun=1` on the head production build loads no `drops` chunk and writes no `ageborn.sig*` save. The dev screens page's Samurai preview is behind `import.meta.env.DEV \|\| __AGEBORN_OWNER_PREVIEW__`. |
   | `MERGE15_LIVE` | false | No (same gate as above). |
   | `LIVE_SIGNATURE_DROP` / `LIVE_OVERLAYS` (drops 1-3) | 0 / [] | No. `?dev=1&sig=n` is ignored in production. |
   | `LIVE_MINT` | false | No. `?dev=1&mint=1` is ignored. |
   | `LIVE_UPGRADE_PATHS` (upgrades) | false | No. `?dev=1&paths=1` is ignored. |
   | ranks (`content.ranks.enabled`) | false | No URL switch. |
   | leaderboard (`VITE_BOARD_URL`) | not set in `pages.yml` | No. Production accepts no `?boardUrl=`. |
   | `DEPTH_B_LIVE` | false | No. |
   | `STAKES_RELEASED` | false | Only with `?dev=1&stakes=1`, presentation only, the same as in R5. |
   | lead a troop (steering) | off | Only with `?dev=1&lead=1`, on purpose (the owner tries it on a phone). The same as in R5; see note A. |
   | `LEVEL_MARKS_LIVE` | false | No. |
   | `CONQUEST_FOLD_LIVE`, `WORLD_HD_LIVE`, `FORT_SLOT_IN_BATTLE`, `FIELD_SLOT_IN_BATTLE`, `FORT_PORTRAITS`, `LIST_PORTRAITS_LAZY` | true | Already live in R5, unchanged. |

   `?dev=1` alone opens the same dev page list on base and head (the same 25 pages; `r6-parity/head-prod-dev-pages.webp`).
   That is not new in R6.

8. **Sim code read-through** (`git diff 81a8eb12 4acc4b59 -- src/sim`). Every new path is the First Cut
   (`systems/draw.ts`), and every entry point stays inert on live content:
   - `impacts.ts`: `cutsFirst` runs only when `ctx.rules.sig3.draw` is true, which needs a unit with `draw`.
     `cutDropped(imp)` reads `imp.dropped`, which only a cut sets.
   - `drawCaught` runs only when `t.draw !== undefined`, and `cutSpoil` only when `imp.draw === true`.
   - `combat.ts`: `cutStarts` returns false without `r.draw` and `u.draw`. `sheathing(u)` is false without `u.draw`.
     The rewritten `dephased.push` branch is equivalent when `cut` is false. `cutApart` is reached only on a cut.
     `resolveWindup` clears `cutSwing` only when it is set.
   - `units.ts`: `cutSwing` is created only for `r.draw` units. `hashState` hashes `cutSwing` only when it is present,
     so no live hash input is added.
   - `damage.ts`: `stunSpendsCut` and the `hit.draw` field apply only to Draw troops. `observe.ts` sets `ready` only on
     Draw troops.
   - `rules.ts`: `sig3.draw` is false on every content without a Draw card.
9. **AI read-through** (`git diff -- src/ai`). `tiers.ts` adds `cutBait` (V+) and `cutHold` (VII+) to `TierParams` and
   changes no existing column.
   - `brain.ts`: the bait rule runs only when `drawOn(book)` (`book.drawActive`, true only with a card whose sig has
     `draw`). Otherwise it does `this.cutBait = null`, which is already null on live content. `cutWant` is null unless
     `t.cutHold && drawOn(book)`. Its operand order calls nothing that draws from the bot's RNG before the old rules.
     `want = amb ?? cutWant ?? ...` therefore equals R5's `amb ?? ...`.
   - `book.ts`: the paradrop `dropValue` is `value` unless the dropped card has a `draw` ability. `common` is set only
     when `drawActive`.
   - `firstCut.ts`: new pure helpers, called only behind `drawOn`.

   The batch confirms this: 238 live matches across all 11 Generals (Grogg scripted), tiers 0-10, General War Plans and
   arena profiles end bit-identical.

### Findings

No major or minor findings in this dimension.

1. **Nit: the parity claims in `docs/decisions.md` rest on smaller batches than the release needs.** What: push 35/36's
   entries cite parity batches of 84 matches over Short and Standard only. Where: `docs/decisions.md`, "Item 15:
   push 34's rulings..." and "push 35's review rulings 1-7". Why: this review's 438 matches over all 34 formats confirm
   the claim, so nothing is wrong today. But a future Samurai push that touches `combat.ts` or `brain.ts` could drift a
   format the 84-match batch never plays (w1 Cosmic, Last, Full). How I saw it: by reading the log and comparing it
   with the batch above. Fix: none needed for R6. For later SIM-C3 pushes, run the parity batch over every format window
   (one seed per format is enough to catch a drift), or add a vitest that replays one fixed live match per age and pins
   the hash.

### Notes (not R6 changes, recorded for completeness)

- A. Lead a troop works in the live production build with `?dev=1&lead=1`, in R5 and R6 alike. `src/app/leadSwitch.ts`
  documents this as intended, so the owner can try it on a phone. A player who types the flag gets steering for both
  sides (the bots lead too), outside any gate. If this should stay owner-only once the owner preview exists, move it
  behind `DEV_SWITCHES` like `sig`, `mint` and `paths`.
- B. `?dev=1` opens the dev page list in production on both builds (currency, save, sandbox and others). I did not
  test whether those pages can change a player's real save, because it is the same in R5 and outside this dimension's
  delta.
- C. The Samurai save step's power rename (`tall_grass` to `reed_beds`) can only reach saves made in the Samurai preview.
  No live save is involved.
