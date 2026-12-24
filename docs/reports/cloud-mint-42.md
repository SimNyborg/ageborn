# Cloud builder MINT-42: queue item 42, the Mint (report)

Branch `mint-42`, started from `main-ipy06f` at `acdc55ba` on 2026-12-24. Design: `docs/design-history/item42-gold-building.md` with its "Addendum 2026-12-24" (the rules and numbers as built). Switch: `LIVE_MINT` (off).

## Phase 0: refresh (done)

Read the design, DESIGN A16.14 (forts), A2.3 and A18.3.3 (gold), A18.17.13 (the signature drops' release switch) and the code: `src/sim/systems/{forts,deaths,economy}.ts`, `src/sim/{rules,hashState}.ts`, `src/core/{forts,fortPads}.ts`, `src/content/{index,drops}.ts`, `src/content/raw/{fortKit,economy}.ts`, `src/ai/{forts,tiers,personalities}.ts`, `src/render/{hudModel,eventMapper}.ts`, `src/visuals/{provider,forts}.ts`, `src/app/sigPreview.ts`, `tools/{forts,sim-cli}.ts`, `tools/lib/{fortMatch,patch,signatures}.ts`. Wrote the addendum.

Decisions where the design left a choice (reasons in the addendum):

- The switch is a content overlay (`mintContentFor`), like the signature drops, instead of `released: false` rows in the live tables: the live content and its hash cannot move.
- The first payout comes 10 s after completion; a closing Mint frees its pad and pop at once with no bounty.
- No golden file on overlay content; a determinism test instead.
- No save-schema change: the dev preview has its own save that owns the Mints.
- Names: Gold Sluice, Coin Press, Penny Forge, Assay House, Stamp Mill, Bank Vault, Gold Printer, Ore Crane (two renamed in feedback round 1, below).

Item 58's design is not on `main-ipy06f` yet; checked again at each phase.

## Phase 1: sim, content and tools behind the switch (done)

Content (`src/content/raw/mint/index.ts`, `src/content/mint.ts`): one Rare Mint per age, built by `mint()` in its own block of `fortKit.ts` (150 gold, 3 pop, half a starter Heavy's HP, 25 gold every 10 s, ten payouts, gold-only bounty). `mintContentFor({ signatures })` lays the Mints over any signature drop; the live content has none. The schema checks every Mint against the rules (`checkMint`: Home pads only, no attack, payback inside 70 s, the purse above the cost).

Sim: `FortKind` gains `'mint'`, `FortDef.mint` carries the payout data, `FortState` the purse (`mintLeft`, `mintNextTick`, hashed only when present, so old states hash the same). The fort spawn step pays a done Mint on its grid outside Siege (reason `'mint'`, flat: no Overdrive, no research), closes it after its last payout (event `fortEmptied`, no bounty, pad and pop freed at once), and Siege crumbles it. A Mint does not decay before Siege. The kill bounty is the usual 50% gold and 0 XP. The observation shows the purse and the time to the next payout for both sides.

Tools: `--mint` on balance, exploits, strength, forts, lbs and match (`tools/lib/mint.ts`, env `AGEBORN_MINT`, inherited by workers). With it the forts gates also build the mint rows (mirror, forced, value, spam, turtles, card), the fort matches count payouts, paid-back and empty Mints, and the report adds a Mint table, names the Mint content and its hash, and writes to `reports/mint/`. Without it nothing changes, and `--kinds mint` is refused.

Tests: `src/sim/test/mint.test.ts` (15: every rule, the switch off giving the same hash and events, replay and determinism), `src/content/test/mint.test.ts` (5), `tools/test/mint.switch.test.ts` (5).

A first smoke look (10 matches a row, noise, not a measurement): forced mirror Bell +10 pts, spam 70%, mint vs the wall +15 pts in Stone and +40 pts in Medieval. The Mint looks too strong as built. Phase 4 measures and tunes it properly; the AI still treats it like any fort until phase 2.

## Phase 2: the AI (done)

`src/ai/mint.ts`, called from the fort planner (`forts.ts`) for a Mint slot:

- **Who:** tier III and up (`TierParams.mint`; the live kind lists are unchanged, the Mint is added in `fortKindsFor`). Baroness Ledger brings the Mint (`fortPrefer: ['mint']`); on the live content, which has none, she brings her wall as before.
- **When:** slot ready; gold ≥ price + the tier's gold float; no enemy trained ground unit in the bot's half and no enemy wave worth 300+ within 900 lu of mid-lane; the bot's army ≥ 0.8 × the enemy's; the Mint pays back 10 s before the observed Siege tick; VII+ never while banking for a wave.
- **Pad:** the most rearward safe Home pad. **Ledger:** a `mint` saving goal in the camp's place (after the Treasury goal).
- **Attack:** an enemy Mint counts in push gate D at 1 × its price (walls and towers stay at 2 ×). From tier V a standing enemy Mint with payouts left lowers the push threshold 10% (Rook 15%), never above the gate it was given and not below the timed floor; from VII only while the army is at least D.
- **Mistake:** `mintIntoWave`, last in the pick order, so the seeded pick of the live mistakes is unchanged.

Live unchanged: the AI suites, the sim golden and the meta suites pass; one assertion in `src/ai/test/forts.test.ts` now filters the Mint out of the kind list it compares. Tests: `src/ai/test/mint.test.ts` (10), including real tier VII matches (Mints on Home pads, payouts, no rejected command, same hash twice) and tiers 0-II never building one.

First AI reading (40 matches a row, smoke): the fort-AI mirror with Mints places about 1.0 (Short) to 1.5 (Standard) Mints per side, nearly all pay back, few are destroyed (0.1 per side), and value.mint scores 62.5% (Short) and 57.5% (Standard). Measured properly in phase 4.

## Feedback answered

- **save versions round 0 (FIX):** mint-42 makes no save change and does not use v19. The War Plan's fort slot already stores any fort card id, and the Mint is only reachable behind `LIVE_MINT` through the dev preview, whose own preview save owns the Mints (`seedPreviewSave`). If the Mint ships, giving players the cards is the release's work; v19 stays reserved for it.

- **phase 0 round 1 (FIX):**
  1. The report was ignored by git (`.gitignore` has `reports/`, which matches `docs/reports/`); it is now force-added. No save change (above). Name checks are listed below.
  2. A3's Research row now reads as asked (gold and payouts untouched; Engineers and item 12's Breaker apply as to every fort), and 5.5's static check is scoped to gold.
  3. The gold estimate (`src/ai/estimate.ts`) adds 25 for every payout seen on a foe Mint, keeps the 150 spent, adds the last payout when a Mint closes and pays no bounty then; an own Mint that closes next to enemies pays the foe nothing. Tests in `src/ai/test/mint.test.ts`. A4 says so.
  4. A9 now covers lead-proto (own HUD components, one mount line each), the preview module beside `sigSwitch.ts` composing with `sig` and item 12's `paths`, and the overlay order (drop, item 12, Mint).
  - N1: Forage dropped from A3. N2: Comet Mine is now **Ore Crane** (`ore_crane`). N3: "Gold Printer" fits; "Hammer Mint" did not, so the Medieval Mint is now **Penny Forge** (`penny_forge`). `src/ui/hud/test/mintNames.test.ts` fits all eight names in the tightest tray box with the tray's own fitter.

## Name checks (web search, 2026-12-24)

| Name | What the search found | Verdict |
|---|---|---|
| Gold Sluice | real prospecting gear; an item ("Gold Sluice Box") in Roblox's Prospecting and a "Gold Sluice" in FarmVille 2's Prospector's Corner | kept: the object's own name, no game's identity |
| Coin Press | no game of that name; coin factory games use other titles | kept |
| Penny Forge | no game of that name | kept |
| Assay House | no game of that name | kept |
| Stamp Mill | no game of that name (a real ore-crushing mill) | kept |
| Bank Vault | a card type in the board game Intrigue City; a common noun | kept |
| Gold Printer | no game of that name; money-printer games use other titles | kept |
| Ore Crane | no game of that name | kept |

## Questions

None yet.
