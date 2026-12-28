# The Mint and the upgrade paths on the merged age list

**Status:** design note, nothing built (ECON-MEASURE, 2026-12-28). **Owner decisions it needs:** none for the rows
below; the Samurai Mint's name waits for the culture check (section 3). **Builds on:** item 42 (the Mint, addendum
A2-A8), item 12 (the upgrade paths, addendum A.2-A.9), item 15 (the Future and Cosmic merge and the Samurai Age).

## 1. Why this note

Both switches are off under item 15's merge today. `tools/lib/patch.ts` (lines 55-56) plays the Mint and the paths
only without `--merge15`:

```ts
const mint = isMintRun() && !merged;
const paths = upgradesOn() && !merged;
```

`sim-cli` refuses `--upgrades 1` with `--merge15`, and the app's `?paths=1` and `?mint=1` previews stay off with
`?merge=1`. That was right while each item was a prototype. But the merge, the Mint and the paths are all meant to
ship, and the merged list will be the live one; so each switch needs rows for that list before any of them goes live
on it. This note says which rows, and what changes in the code when they are built. It builds nothing.

The age lists (from `contentFor`, checked on 2026-12-28):

| Build | Ages | Short | Standard | Full War |
|---|---|---|---|---|
| Live (today) | 8: Stone to Cosmic | Stone, Bronze, Medieval | Stone to Industrial (5) | Stone to Future (7) |
| `merge15` | 7: Stone to Future (Cosmic folded into Future) | the same | the same | the same 7 |
| `merge15` + Samurai (`shogun`, drop 2 or later) | 8: Stone, Bronze, Medieval, **Samurai**, Gunpowder, Industrial, Modern, Future | the same | Stone, Bronze, Medieval, Samurai, Gunpowder | all 8 |

## 2. The Mint

**Today.** `MINT_ROWS` (`src/content/raw/mint/index.ts`) holds one Mint per live age, eight in all, Cosmic's Ore Crane
included, and no Samurai row. `applyMint` adds the row of each age the raw tables hold, so:

- under `merge15` alone, the Future keeps the Gold Printer and the Ore Crane is simply never added (the merged tables
  have no Cosmic age). But the merge moves every Cosmic fort into the Future, so if the Mint were applied *before*
  the merge (on the live tables) the Future would hold two Mints, against the roster shape's one;
- under `merge15` with the Samurai Age, the Samurai Fort slot has no Mint to offer.

**Proposed rows.**

1. **Order:** the Mint is applied after the merge and after the Samurai Age, on the final age list
   (`buildTables` order: drops 1-2, merge, drops 3+, Samurai, then the Mint). One Mint per age, always.
2. **Cosmic's Ore Crane retires with its age** under the merge: it stays in `MINT_ROWS` for the unmerged build, is
   skipped on the merged one, and its art and strings stay in the repo unused (no id is reused). `MINT_IDS` becomes a
   function of the build (`mintIdsFor(content)`), since tests assume today's eight (`src/ui/hud/test/mintNames.test.ts`
   counts eight, `src/ai/test/mint.test.ts` line 87 expects the Ore Crane for Cosmic).
3. **A Samurai Mint**, in the Samurai overlay's tables (`src/content/raw/shogun/`, which own `PendingAgeId` rows),
   not in `MINT_ROWS`, which is keyed by today's `AgeId`. Numbers: the same as every Mint (cost 150, 25 gold every
   10 s, ten payouts, bounty and pop as `fortKit.mint`): its gold is flat across ages by design (item 42 4.0, rule 4: "flat across ages
   (unit prices are)"), and the
   Samurai Age sits between Medieval and Gunpowder, whose Mints are the same numbers.
   - **Working name: Silver Furnace (`silver_furnace`).** A thatched smelting hut with a clay furnace, a foot bellows
     and a worker; silver cakes pile up in four stages; the bellows pump on the payout beat. The period's own coin
     job: Sengoku lords financed war with silver and gold mining, and the cupellation method that made silver mining
     boom is usually dated to the 1530s at the Iwami mine. **Not checked in this session** (no web access was used
     for it); the culture check confirms the date, the look and the name before it is drawn.
   - It must pass the item 15 cultural review's rules: an English name (only four Japanese words reach names), no
     crest, disc or gold-on-red, no real mine's name in a string (not "Iwami", which is a World Heritage site's
     name), and the A6 tray-length rule (two lines of about six letters: "Silver / Furnace" fits).
   - Look per A6: code-drawn, tagged placeholder until the art round, team colour on the bellows' cloth.
4. **Tools:** `patch.ts` drops the `!merged` on the Mint once rows 1-3 exist; `mintContentFor` takes the same
   build options as `contentFor` (`{ signatures, merge15, shogun }`); the forts tool's Mint rows and this package's
   Mint option of the balance and exploit suites then work on the merged list unchanged (both look up "the age's
   Mint", never a fixed id).

## 3. The upgrade paths

**Today.** The overlay replaces the War Council with War Council III and adds the turret path table. Nothing in either
is keyed by age except the rank windows, `councilThree.unlockAt`, keyed by the window's length:

| Window length | Live | Overlay (item 12) | Meaning of the overlay row |
|---|---|---|---|
| 3 (Short) | [0, 1, 2] | as live | rank III in the last age |
| 5 (Standard) | [0, 1, 3] | [0, 1, 4] | rank III in the last age |
| 7 (Full) | [0, 2, 4] | [0, 2, 5] | rank II from Medieval, rank III in the last two ages (Modern, Future) |

`rankOpensAt` takes the row of the longest length at or below the window's. So:

- under `merge15` alone every window is as today (Full is still 7 ages), and the overlay's rows hold: the paths could
  run on the merged list as they are, once its tuning numbers (`MERGE15_TUNING`) exist;
- under `merge15` with the Samurai Age, Full War has 8 ages and falls back to the 7-age row, so rank III opens at
  position 5, which is now **Industrial**: three ages of rank III instead of two. Item 12's gate 3 already fails in
  Full War because rank III holds the lane too long (+40 s, a Final Bell of 4.9% against 2.2%; the third session of
  `docs/reports/cloud-upgrades-12.md`), so an eighth age would make it worse.

**Proposed rows.**

1. **An 8-age row: `'8': [0, 2, 6]`** in `councilThree.unlockAt`: rank II from Medieval (position 2) and rank III
   in the last two ages (Modern, Future), the same ages as today's Full War. The alternative `[0, 3, 6]` (rank II
   from the Samurai Age) keeps the same share of the war at rank I but delays rank II by one age in every Full War,
   which the measured lever ("rank III one age later") suggests is not needed for rank II.
2. **Standard on the Samurai list** (Stone, Bronze, Medieval, Samurai, Gunpowder) keeps `'5': [0, 1, 4]`: rank III in
   its last age, as today.
3. **The Full War pace step** (this package's `fullWar` entry in `src/content/upgradePaths.ts`, see
   `docs/reports/cloud-econ-measure.md`) is keyed to the Full War format kind (`kind: 'full'`), not to a format
   id, so it moves every Full War format (`full` and `full.bronze` today). On the 8-age list it applies to that
   Full War too, with no change to the step, but its numbers were measured on 7 ages and must be measured again there.
4. **The Samurai Age's turrets** get the turret path like every turret (the path is per mount, not per card); no row.
5. **Tools and app:** `patch.ts` drops the `!merged` on the paths, `sim-cli` stops refusing `--upgrades 1` with
   `--merge15`, and `pathsLoaders` stops switching the preview off under `?merge=1`, all in the commit that adds
   row 1.

## 4. What is measured before either switch goes live on the merged list

- The Mint: the forts tool's gates (`forts --mint`) and this package's Mint option (`balance --mint`,
  `exploits --mint`) on `--shogun`, with the Silver Furnace in the Samurai slot.
- The paths: item 12's gate table (A.7) on `--shogun --upgrades 1`, Full War with the 8-age row and the pace step.
- Both together, since the Mint pays more in a longer war: `mint_steady_turtle` with the paths, as mint-42 asked.

## 5. Risks

- **Order of overlays.** Three overlays now stack (merge, Samurai, Mint) under a fourth (paths). Each one's hash
  already names its base, so a wrong order cannot pass for the right one; but the build order must be written down
  once (in `buildTables`), not repeated in `patch.ts`, the app and the tests.
- **The Ore Crane's art** is drawn and would sit unused after the merge. Retiring it is cheaper than giving the Future
  two Mints, which would break the one-Mint-per-age rule the AI and the roster shape assume.
