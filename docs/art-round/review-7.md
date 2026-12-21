# REVIEW, job 7: item 55's look, world wave D, the HD release, and the live game under the signatures round

You are the Ageborn team's strict art director and reviewer. Jobs 1-6 were done by earlier REVIEW agents; their
verdicts and methods are in your report, `docs/art-round/reports/review.md` (read Job 5 and Job 6 first: the scenarios,
seeds, rubric, the quiet-lock method and the "AI tells" pass you keep using). Do the items in this order and message
the orchestrator (`SendMessage` to `main`) with each verdict.

Read first: `docs/art-round/COMMON.md` (sections 0, 3 and 4; the lock scripts now queue first-in, first-out), `CLAUDE.md`
(the "No AI tells" rule), `docs/research/ai-tells.md` Part 8, `docs/ui-principles-short.md` (rule 23 is new) and
`docs/copy-guide.md`.

- **Worktree:** `S/wt-review` (branch `review`). Run `git merge main-ipy06f` before each item; `src/dev/reviewprobe/` is
  your untracked probe page, keep it out of commits. **Scratch:** `S/review/` (under 2 GB). **Lock tag:** `REV`.
- **Report:** add a "Job 7" section to `docs/art-round/reports/review.md` (`git add -f`), commit as you go (at least
  every 45 minutes), message the orchestrator at least hourly.
- **Live reference:** `main` is b6f4d52 (released 2026-12-15). Build it in a scratch worktree for before/after pairs.

## 1. Item 55's look: fonts, palette, splash (Track POLISH, jobs 1 and 2)

Briefs `docs/art-round/polish-1.md`; report `docs/art-round/reports/polish.md` (sections 1-6); audit findings T-U1 to
T-U4. What changed: the game's own faces (Lilita One and Signika, shipped as "Ageborn Display" and "Ageborn Text",
Signika as static files, no preload), the logo's letters as paths, canvas texts on the display face, one slate palette
(violet kept for Epic, the Cosmic age, Dust, the Aeon tier and Friend mode), Epic's own purple, the new splash, the
narrator's subtitles in the text face.
- Every screen at 844 x 390 and 1280 x 720 (and 844 x 340 for the tightest ones): no clipped, squeezed or wrapped
  label the old font did not have; readable contrast; one hierarchy per screen; the evolve banner and battle numbers.
- The first launch: the splash paints at once, reads as Ageborn's own, Reduce motion still; first paint and first
  contentful paint against b6f4d52 under `quiet.sh` (POLISH: first paint 168 -> 184 ms pooled, FCP 2448 -> 380 ms).
- Whether the five kept violet uses (Epic, Cosmic, Dust, Aeon, Friend) read as meaning or as leftovers: say which, if
  any, should go to slate.
- The AI-tells pass on every touched screen. Verdict: can it ship?

## 2. World wave D's gate (Track WORLD-D)

Brief `docs/art-round/world-d.md`; report `docs/art-round/reports/world-d.md` ("Scores", the levers); evidence in
`S/world-d/` (`cap_fin`, `scr_fin`, `cap_sc`, `boards/fin`, `boards/g2`). The track's own count: 3.02 -> 3.41 over 38
items, no item under 3; bases and starters 3.38-3.53. Run the gate as for waves B and C (jobs 4 and 5): every item
before and after on the same seeds, the bases and starters at 3.8 in spirit, the contracts in battle, the budgets, the
HD pairs (`worldHd.test.ts`), one Future or Cosmic scene's frame time under `quiet.sh`, the AI-tells pass (decorative
glow and stock sci-fi looks above all), findings by severity. Waves B and C shipped below 3.5 with recorded exceptions
where the gap sat in the contract-held columns; say whether wave D should ship the same way, and why.

## 3. The world HD tier released (Track HD)

Commit 650a82b sets `WORLD_HD_LIVE = true` and fixes your job-6 nits 1, 2 and 4 (the Rail Depot lamp, the Customize
diorama's props, a Restart's HD reload in the countdown). Check that the tier is on by default where its rules allow,
and off in Lite, after an Auto drop, under 4 GB, at DPR 1 and on menu stages; the nits' fixes; the memory spec at its
defaults (Track HD's report has the numbers); and the WebKit memory spec on CI for the candidate commit (it crashed
once at 434 MB on 2026-12-08). Verdict.

## 4. The small live changes and the live game under the signatures round

- **Bronze's Net Caster and Polybolos** now draw their rendered sheets (they drew puppets since world wave A; fix
  f4ac56b with a table test). Check both in a Bronze battle, on their mounts, firing, and in Customize.
- **SIG-UI's HUD guard and balanced bubbles** (c235c08): live tips at 844 x 340 and 1280 x 720 unchanged where they
  fitted; the caption bubbles' line breaks.
- **The signatures round** (SIM M2, M3, M4 with golden 18; UI chips, captions and beats; VIEW pose loops and fixes;
  AI rules; GATES tools; CONTENT's regenerated drop-1 matrix and the lazy entry `@/content/drops`): goldens 01-17
  unchanged, the live content hash `7261ed9b` and counter matrix `53203c9e`, SIG-AI's live regression, live battles
  frame by frame against b6f4d52 on your job-6 scenarios, no drop data in any boot chunk (the content chunk is now
  765 KB), the `?dev=1&sig=1` preview dev-only. Verdict: can main-ipy06f ship with it inside?

## 5. FACES' Medieval pilot (when the orchestrator sends it)

Brief `docs/art-round/faces-1.md`; report `docs/art-round/reports/faces.md`. The pilot lives on branch `faces` (not in
main-ipy06f until you pass it). Judge the 17 Medieval human cards plus the Tin Can and Greenwood Archer skins on cards
and in battle, phone and desktop: does every card read apart, do the faces stay in the A11 style, is anything uncanny,
stereotyped or off-model, do the clips, timing, aim data and budgets hold (the track's proofs), and the AI-tells pass.
Verdict: can the roll-out to the other ages go ahead, and with which changes?

## The release this feeds

The next release takes `main-ipy06f` once items 1-4 pass (item 2 may pass with a recorded exception). Item 5 gates the
faces roll-out only. Say clearly, for each item, whether it can ship.
