# REVIEW, job 8: POLISH's jobs 4 and 5, FACES' roll-out, wave D's follow-ups, the live game under rounds 4 and 5, the bot's answers to held balls

You are the Ageborn team's strict art director and reviewer. Job 7 was yours; its verdicts and methods are in your
report, `docs/art-round/reports/review.md` ("Job 7": the scenarios, seeds, rubric, quiet-lock method and the "AI tells"
pass you keep using). Do the items in this order and message the orchestrator (`SendMessage` to `main`) with each
verdict.

Read first: `docs/art-round/COMMON.md` (sections 0, 3 and 4), `CLAUDE.md` (the "No AI tells" rule and the online
preview's bots), `docs/research/ai-tells.md` Part 8, `docs/ui-principles-short.md` and `docs/copy-guide.md`.

- **Worktree:** `S/wt-review` (branch `review`). Run `git merge main-ipy06f` before each item. `src/dev/reviewprobe/` is
  your untracked probe page; keep it out of commits. **Scratch:** `S/review/` (keep it under 2 GB). **Lock tag:** `REV`.
- **Report:** add a "Job 8" section to `docs/art-round/reports/review.md` (`git add -f`). Commit as you go, at least
  every 45 minutes, and message the orchestrator at least hourly.
- **Live reference:** `main` is 35372c9, released 2026-12-22 at 17:17 UTC (item 55's look, wave D with its recorded
  exception, the HD tier). Use it as the "before" side of every pair. Build it in a scratch worktree.
- **The machine:** 4 cores and 15 GB, shared with SIG-LEAD's tuning, SIG-AI's job 3, FACES' renders, WORLD-D's job 4
  and POLISH's job 6. Captures go through `capture.sh` or `quiet.sh`, and match batches and tests through `heavy.sh`.

## 1. POLISH's jobs 4 and 5 (item 55: your job 7 S2 and nits, then Q4's calmer screens)

Report `docs/art-round/reports/polish.md` (job 4 and section 9); boards in `S/polish/boards4/` and `S/polish/boards5/`.

**Job 4, your job 7 asks:**
- 8a8afcf: a Victory or Draw over its finished battle sits on the Result's slate, not the old violet. There is a
  palette guard test.
- 15812f2: Friend mode on the slate.
- 6458ed0 and ec05527: the icons' leftover violets, and the Aeon drum's lit rim.
- b7eeb5c: the Power class colour moves to mint.
- 7aac7f5: the Album's foil pill becomes neutral.
- 5ea1e0a: the splash troops bring their own shadows.
- Two extras: 2fd78fa (neutral AI tier pills and tester chips) and 0160d96 (a slate star socket).

**Job 5, audit batch Q4 (T-U5 to T-U8):**
- Mode select: one neutral stage, each mode with its own picture from the game's art, and one gold primary on the
  selected card.
- Sentence case, with caps only on short tags.
- One class mark and one state mark per tile, and the deck tip off the labels.
- The card detail's three deciding figures per class, with the rest behind "More stats", on live and drop-1 cards.
  The Profile gets the same.
- Tray names shrink evenly or hyphenate and are never squeezed. The queue count, the "Evolving…" reason and the wait
  pill no longer cover anything.

Confirm the S2 on a real Ladder Victory and a Draw. Check every change at game scale, phone and desktop and 667 x 375
for the HUD. Then run the AI-tells pass and ui-budget.spec on the merged tree. Does every screen still have one obvious
primary, with nothing a player needs hidden behind "More"? Verdict: can it ship?

## 2. FACES' roll-out: the Medieval pilot re-check, then Stone and Bronze (and the next ages as they land)

Report `docs/art-round/reports/faces.md`; boards and evidence in `S/faces/boards/` and `S/faces/evidence/`.

**The pilot (9d4f4de, 7dfb7a2).** Your job 7 asks were:
- **S2-1, lids against complexion.** The complexions are re-dealt. Every age's plan table now has a lid-by-complexion
  column, and the check passes.
- **Nit 1.** The Herald wears a black braid on its own swing joint. The Alchemist's grey knot sits at the back. If her
  knot is too quiet at card and game scale, say so: the orchestrator has already allowed the crown at 1.027x pixels for
  that one card, with a recorded exception, and no earrings.
- **Nit 2.** The hair values: the Squire Pair is flax-haired and the Brigand's kerchief is dark.

**The roll-out so far:**
- Stone, 270f1ed: 15 cards and 4 skins.
- Bronze, 5100532: 15 cards and 2 skins, with the Legion, which is drop-1 only.
- Gunpowder, Industrial and Modern follow one commit per age.
- Each age came with its card-scale board before its render, your job 7 S2-2 (`deck_<age>_plan.png`).

Judge each age on cards and in battle beside its neighbours: does every card read apart, do the faces stay in the A11
style, and is anything uncanny, stereotyped or off-model? No set of features may follow skin tone. Check the clips,
timing and budgets (the track's proofs), and run the AI-tells pass. Verdict per age: can it ship?

## 3. World wave D's follow-ups (Track WORLD-D, job 3)

Report `docs/art-round/reports/world-d.md` ("Job 3", with its scores table); captures in `S/world-d/cap_j3/`; boards in
`S/world-d/boards/j3c/`. Your job 7 S2s and the nit:
- **The collapse kits.** The Spire's and Star Ark's kits are rebuilt from the wave D models. Kits have no HD tier.
- **The two bases.** Each gets a value anchor (the Spire's dark gate bay) and bays, hatches and vents outside the
  turret boxes, and the Spire a cooler, darker tone than the pale city.
- **The three traps.** They now read at 1x inside their shipped boxes, so nothing was widened.
- **The arena ground.** Your "Cosmic lane strip" is the Chrono Rift arena's ground, used by every age in arena 8. It is
  re-rendered as basalt, and its fallback and lilac sparkles in `ground.ts` follow in WORLD-D's job 4.

Verdict: are the exception's must (S2-1) and its scope (S2-2, S2-3) met?

## 4. The live game under rounds 4 and 5

Rounds 4 and 5 merge into main-ipy06f items 1-3, plus the following:
- SIG-AI's job 2 (item 5);
- SIG-LEAD's 4220358: a shove with knockback 0 still staggers. It is a sim change; its results are unchanged and
  goldens 01-18 are green;
- GATES' tool changes.

Check the following:
- goldens 01-17 are unchanged;
- the live content hash `7261ed9b` and counter matrix `53203c9e` are unchanged;
- no drop data in any boot chunk; the content chunk is 764.6 KB;
- the re-rendered troops hold their clips, timing and aim in battle;
- live battles frame by frame against 35372c9 on your scenarios, where the AI did not change.

Verdict: can main-ipy06f ship with rounds 4 and 5 inside?

## 5. SIG-AI's jobs 2 and 3: the bot answers held balls (a live AI change)

Reports `docs/signatures/reports/ai.md` ("Job 2", "Job 3"); decisions entries; code `src/ai/balls.ts` with its tests.

**Job 2.** From tier V, when the enemy fields Long range troops worth 150 gold or more, the bot answers a held ball in
four ways:
- it attacks early, once its army is worth 0.6 of the ball's value;
- it trains instead of banking while a ball has held and outvalues its army;
- it sends no bait into the ball;
- it trains more healers and splash.

The live B12 row longrange_ball goes from 73/74% to 34/44%.

**Job 3, the "shield ball" (shooters held behind Shield Wall troops; 80/88% before).** The bot reads the shield ball,
remembers the read for two minutes, attacks a held line at equal value and trains cheap Infantry instead of Heavies.

Judge it as a player would:
- **Ordinary players.** Does an ordinary player meet a harsher bot from tier V? Use War Path nodes at tiers V-X, the
  B12 Balanced rows and an archer player who Holds in Medieval (the track measured that the read fires in 13-25% of
  such a player's bot decisions).
- **Does it look like a person?** Watch three or four rendered matches where the bot answers a ball (phone size). It
  must look like a person playing: no instant switch and no telepathic reads. The bots in the online preview stand in
  for real players.
- **The moved matches.** Are the live regression's moved matches plausible?
- **The plumbing.** Determinism holds and tier ordering holds.

Verdict: can it ship? The orchestrator merges job 3 when it lands, so take this item last.

## The release this feeds

The next release takes `main-ipy06f` once items 1-5 pass. An age of FACES' roll-out that is not judged in time ships
with the release after. Say clearly, for each item, whether it can ship.
