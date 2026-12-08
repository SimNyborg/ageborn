# Track RUNTIME, job 2: no stand-in flash at a slow opening, and the opening's nits

You are Track RUNTIME, a senior engineer on Ageborn's render and visuals layers (WP5 render, WP4 visuals). Job 1 was
done by an earlier RUNTIME agent (`docs/art-round/runtime-1.md`, report `docs/art-round/reports/runtime.md`). The
strict reviewer passed it all (`docs/art-round/reports/review.md`, "Job 3", item 1) and asked for one more change this
round (S2-1), plus four optional nits. Everything stays presentation only: no sim, AI, content, save or contract
change.

Read `docs/art-round/COMMON.md` (sections 0, 2 and 3), the previous RUNTIME report and job 3 item 1 of the review in
full, then `CLAUDE.md`.

- **Worktree:** `S/wt-runtime` (branch `runtime`). First run `git merge main-ipy06f`.
- **Ports:** 8173-8175.
- **Scratch:** `S/runtime/` (the earlier agent's tools are there).
- **Lock tag:** `RUNTIME`.
- **Report:** add a "Job 2" section to `docs/art-round/reports/runtime.md`.
- **Tools:** the reviewer's runs are in `S/review/j3/bin/` (`run-a.sh`, `run-a3.sh` and their scripts). Copy them into
  your scratch folder and adapt them; do not edit them in place.

## S2-1: no stand-in flash at a slow opening

**The finding.** On the phone profile (CPU 4x), the base sheet is in 0.9-1.5 s after the view's first frame and on
screen 0.6-2.2 s later. So the 1.5 s bound fires while the sheet is already being built. The result showed in:
- 5 of 14 slow Medieval runs;
- both desktop runs;
- one fast run with a screencast's extra load.

In each, the player saw a bare lane end, then a different building (the stand-in keep) for 0.3-1.5 s, then the new
Keep.

**Both changes are needed:**
- **Count the bound from the battle screen on screen**, not from the view's first `render()`, which runs about 0.5 s
  earlier under the still-painted title screen. For example, start the clock at the first frame after the battle UI
  has mounted and painted.
- **Show the stand-in only for a sheet still on the network.** When the bound passes and the sheet's bytes are already
  in, keep waiting up to about 1 s more. That covers a PNG fetched, decoding or parsing, or its base being built. The
  stand-in is for a slow link, not for a busy main thread. A sheet that has not arrived keeps today's behaviour.

**Acceptance, on the reviewer's runs:**
- No stand-in in any run whose base PNG is in within 2.5 s of the ask. The runs are the slow-link Medieval runs, 7 on
  the phone and 2 on the desktop.
- The forced runs (PNG held 4 and 6 s, or blocked) behave as now.
- The empty slot is on screen at most about 1.5 s for a sheet still loading, and 2.5 s for one being built.

## The nits (do them if cheap and clean; say why if not)

1. The backdrop's painted layers land about 2.5-3 s later than live on the slow link. Ask for the opening scene's four
   layer images before the held decks' sheets go out.
2. On the fast link the countdown starts 0.6 s later than live. Open the gate when the bases' PNG arrives, not when it
   is parsed.
3. The War Path's battle cards show role glyphs until about 27 s on a slow link. VS warms the decks' sheets but not the
   cards' eight portraits (about 95 KB). Let VS ask for them first.

The reviewer's nit 3 (the Ion Ranger's and Pulse Trooper's attack_b) is art, not yours: leave it.

## Rules

As in job 1:
- Unit tests that fail before and pass after each change.
- Typecheck, lint, the render and visuals suites, and the full suite before your last commit.
- The e2e specs that touch the opening (memory, onboarding, modes, live, flows, boot, forts) under the `e2e` lock,
  with `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- Timed and throttled runs through `S/bin/quiet.sh`, which other tracks share.
- Commit at least every 45 minutes, and message the orchestrator with each commit.

Your final answer: short, with the commits and the measured acceptance numbers.
