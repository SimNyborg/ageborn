## DROP2-FIX round 2 (0d974ee0854fb2a48e73b887f431209af8004d60): PASS

Reviewer: REV-DROP2-FIX (cloud), 2026-12-28. Branch `drop2-fix` head `0d974ee0` (READY ff9a9a19 plus the ready
commit), against round 1 (`docs/reviews/drop2-fix-r1.md`, reviewed 74c35d9b). The builder's own commits since round 1
are `c580cab7` and `ff9a9a19` after the merge `648912df` of `main-ipy06f`.

**Summary.** All three round-1 blockers are fixed and hold up in play. The Sapper is pulled home before the
Riveter's blow lands. The Focus stack now reads at device scale 1 in 844 and 1280, in all three modes. No Weak class
row names a measured strength any more. Live play is unchanged with the drop-2 switch off, and the gates are green.
Three small notes stay open (N8 to N10); none blocks the merge. Drop 2 stays behind its switch.

### How I checked

- **Scope.** `git diff 648912df..origin/drop2-fix`: 13 files, all in the package's paths, plus one line in
  `src/render/battleView.ts`. Against the merge-base with `origin/main-ipy06f` (`75723b5b`), the only `battleView.ts`
  change is the allowed `this.sigOverlay.stage(r.row, r.pairs, gameDt, r.engaged)`. The kill-hop and stinger changes
  in the earlier wide diff come from the main merge, not from this package.
- **Gates on the head.** `npm run typecheck` 0, `npm run lint` 0. `npx vitest run src/render src/visuals src/i18n
  src/content tests/integrity src/ui/screens/cardDetail src/ui/hud/test/trayKeywords.test.tsx
  src/app/test/sigSwitch.test.ts`: 198 files, 6,770 passed, 1 skipped. That includes the pinned live and drop-2
  digests in `signatures3.hash.test.ts`.
- **Mutations.** Each was restored afterwards and the tree is clean.
  - Dropping `engaged?.has(id) === true ||` from `fought` turns the new contact test red: "a one-sided melee on it
    (the staging, not a hand-made duel) pulls it back before the blow lands".
  - Dropping `&& !base.strong.includes(c)` from `detailCounterClasses` turns two card-detail tests red, among them
    "never shows a Weak class the measured counter table calls a strength".
- **Captures.** Production preview builds of base (`75723b5b`) and head, served at `/ageborn/preview/`, with the
  Playwright clock stepped in 33 ms frames, using the staging tools of `docs/signatures/reports/drop2-captures/tools`
  (Kettle on Easy).
- **Live parity.** The same seeded live matches (`?dev=1&game=1`, no `sig`) ran on base and head: Gunpowder with live
  Voltigeurs, Corsair and Highlander, and Industrial with Riveter, Coal Miners and Carbineer, at ticks 240, 420 and 600
  at 844. Unit sets and depth rows match on both. Every unit's drawn offset (`drawX - simX`) matches within 0.74 lu,
  which is frame-timing noise of the contact spring; the Voltigeurs match within 0.00 lu. A scratch dump confirmed
  that no live card's rows change (`detailCounterClasses` equals `counterClasses` on all of `content`).

### Round 1 findings

| Finding | Reads at game scale | Style | Motion | Lite + Reduce |
|---|---|---|---|---|
| F1 Tunnel pull-back | ok | ok | ok: home 3 ticks before the blow; eases home before the burst (N6) | ok |
| F2 Focus heat | ok from the 4th hit; in a dense pile the pip carries it | ok; the bit at step 2 reads skin-pink (N9) | ok: pip pop, thrust, held glow; a brief "65" overlap (N8) | ok: pip and bit stay in both |
| F3 Weak rows | ok: 0 contradictions on 159 cards | | | |
| N3 Rampage numeral | ok: about 8 px digit, legible | ok | ok | ok |
| N4 Burn tongues | ok: three shapes, leans and heights vary | ok | ok | ok |
| N5 Backstep landing | still barely visible (N10) | ok | echelon ok | ok |
| N6 Shift unwinds after burst | ok: eases from 104 to 67 by the burst, 11 lu left | | ok | |
| N7 Copy and report | ok: Carbineer line mirrors the Fusilier's; report wording fixed | | | |

**F1. Fixed.** I re-ran the seed 5 `tunnelMine` series (ticks 1076-1130, every frame, `stagingDebug()` per frame):
- The Sapper surfaces at 1079 and is drawn at 104, sim x 56.
- The Riveter (#36) engages at 1099. The drawn x then goes 94.2, 71.3, 60.9, 58.0 and is 56.8 at 1104.
- At the blow at 1107 it is drawn at 56.1, so the hit lands on it, as on base.

Strip `r2-tunnel-duel-844.webp` (base, round-1 head, round-2 head; ticks 1104-1111): the round-2 row matches base.
The new test drives `stage()` from `contact.ts` with a one-sided attacker and fails without the fix (see the
mutations). Seed 4, where nobody engages: the shift eases home over the warning's last 300 ms (104 at 983, 67.5 at the
breakout at 989), so the burst plays near where the Sapper fights (N6). As expected, the Sapper is back under the fort
button during a duel; the HUD fade in `drop2fix-hud-tells.md` item 1 is the answer to that, and it is not a blocker.

**F2. Fixed, judged strictly at device scale 1.**
- **The fourth hit on.** Seed 8 has a full stack against a Steam Golem: 4 at 1752, 5 at 1776, 6 from 1800 to 1848.
  In `r2-focus-stack-844.webp` (base over head, ticks 1750-1843) the numerals 3, 4, 5, 6 read at a glance. The pip's
  plate warms from beige to gold. The bit grows from a dull red wedge to a white-hot drill nose. Base shows nothing.
- **Sizes and modes.** `r2-focus-modes.webp` covers 844 normal, Lite and Reduce, and 1280 base and head: the pip and
  the bit are present in every row, and at 1280 the "6" and the hot bit are small but clear.
- **In a pile.** Seed 3, the round-1 shot: Steam Driller, Iron Mantlet and Riveters against Riveters and a Steam
  Golem, hits 2 and 3 at ticks 1064-1115. In `r2-focus-pile-844.webp` the pip ("2", then "3") sits above the front
  rank and reads. The bit itself is partly covered, so the pip carries the read there, as the builder says. In that
  seed the fourth swing (1110) has no bite because its target dies, so its pip correctly never shows.
- The silhouette request remains the better long-term lever. The finding no longer depends on it.

**F3. Fixed.** I dumped `counterClasses` and `detailCounterClasses` for every signature card of drops 1 and 2
(159 entries):
- No Weak class appears in the measured Strong row.
- Cuirassier: Weak vs Heavy, Anti-armor. Destrier Knight and Steam Golem: Weak vs Anti-armor. Hussar: Weak vs
  Infantry. Grand Marshal: Weak vs Siege. Sapper: Weak vs Infantry.
- Cards left with no Weak row: **Boulder Hurler** and **Siege Belfry**, the same in drop 1 and drop 2. This matches
  the inline snapshot in the new test (which runs on `contentFor({ signatures: 2 })`, so drop-1 cards are included)
  and the report.

**N3 to N7. Done.**
- N3: the Rampage badge reads "2" at 844 in normal and Reduce across +0 to +20 ticks (`r2-rampage-844.webp`).
- N4: the burn's tongues now differ in shape and lean (`r2-burn-844.webp`, round 1 over round 2).
- N5 and N6: see N10 and F1.
- N7: the copy changes are done, and the copy-guide spelling line is rightly left to its owner.

### Remaining notes (not blocking)

**N8 (S3). Two Focus numerals side by side for a moment.** At tick 1801 (seed 8) the new "6" pops in about 9 lu
left of the old "5", which is still fading, so the pair reads as "65" for two or three frames
(`r2-focus-stack-844.webp`, sixth frame). The old pip fades over 90 ms while the new one pops in over 200 ms from
another x, because the contact point moved. Fix: on a hand-over, hide the old pip at once (keep the 90 ms only for
the bit and glow), or place the pip relative to the Driller rather than the bite. Also, `LIVE_FOCUS` is module-level
state shared by every battle view. It is harmless with one view, but it belongs on the effect context or the overlay
if two views ever run together.

**N9 (S3). The bit at step 2 reads as skin.** In the pile at step 2, the steel-to-red mix lands on a salmon pink close
to the Riveters' faces, so the wedge reads as an arm (`r2-focus-pile-844.webp`, first head frames). Keep the steel
body and put the heat at the nose (a dark cherry tip that spreads back with the stack); from step 3 it already reads
as heat.

**N10 (S3). The Backstep landing puff is still barely visible.** In the frame-stepped landing (ticks 281-290) the
paler puff and darker skid are mostly hidden by the front figure (`r2-backstep-844.webp`, round 1 over round 2). The
echelon carries the finding. Grouping squads by spawn tick needs a sim or mapper field, which the report rightly
leaves open.

### AI-tells pass

The changed effects (tongue shapes, the Focus pip and hand glow, the landing puff) each have a reason in Ageborn:
the Focus pip reuses the Rampage numeral language, so the drop has one way of counting a stack. The Carbineer line is
plain and matches its neighbour. No filler, no generic chips.

### Images (under `docs/reviews/drop2-fix/`)

- `r2-tunnel-duel-844.webp`: base, round-1 head and round-2 head, Sapper surfacing into a Riveter, ticks 1104-1111.
- `r2-focus-stack-844.webp`: base over head, the full stack 4-5-6 against a Steam Golem, ticks 1750-1843.
- `r2-focus-modes.webp`: head at 844 in normal, Lite and Reduce, then 1280 base and head, ticks 1795-1811.
- `r2-focus-pile-844.webp`: base over head, hits 2-3 in the pile, ticks 1064-1115.
- `r2-burn-844.webp`, `r2-rampage-844.webp`, `r2-backstep-844.webp`: the nits, round 1 over round 2 (Rampage:
  normal over Reduce).
