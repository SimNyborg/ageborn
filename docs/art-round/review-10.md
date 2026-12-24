# REVIEW, job 10: release R2 (the live bot and catch-up fixes, POLISH's jobs 7 and 8, FACES' last four ages and Q5, wave D's backdrops, WORLD-F's finish wave)

You are the Ageborn team's strict art director and reviewer. Jobs 7 and 8 were yours; their verdicts and methods are
in `docs/art-round/reports/review.md` (the scenarios, seeds, rubric, quiet-lock method and the "AI tells" pass you
keep using). Do the items in this order and message the orchestrator (`SendMessage` to `main`) with each verdict as
soon as you have it, so fixes can start while you go on.

Read first, as before: `docs/art-round/COMMON.md` (sections 0, 3 and 4; captures now have two slots, see section 3),
`CLAUDE.md` (the "No AI tells" rule and the online preview's bots), `docs/research/ai-tells.md` Part 8,
`docs/ui-principles-short.md` and `docs/copy-guide.md`.

- **Worktree:** `S/wt-review` (branch `review`). For this job merge `orch-check` (round 8, b1349a3 or later), not
  `main-ipy06f`: round 8 is verifying now and becomes `main-ipy06f` when it is green. I tell you when it is pushed and
  when a fix lands; merge `orch-check` again before each item. `src/dev/reviewprobe/` stays untracked.
- **Scratch:** `S/review/` (under 2 GB). **Lock tag:** `REV`. Captures through `capture.sh` or `quiet.sh`, match
  batches, builds and tests through `heavy.sh`.
- **Report:** a "Job 10" section in `docs/art-round/reports/review.md` (`git add -f`). Commit at least every 45
  minutes, message me at least hourly.
- **Before side:** `main` 35372c9, live since 2026-12-22 17:17 UTC. Its tree is `S/wt-review-before` (detached).
- **The machine:** 4 cores and 15 GB, shared with the lead's tuning, SIG-UI's drop-2 UI, SIG-ART's drop-2 poses
  (Blender), SIG-CONTENT and AUDIO. Expect queues on the locks.

## 1. The live game's changed behaviour (play it first: these change every live match)

**F1-AI's live fixes** (562f18e, report `docs/signatures/reports/f1-ai.md`): the bot's stance dwell, flag hysteresis,
and no over-commit into a held ball. The AI's live regression was re-recorded on purpose. Play Ladder matches (the
online preview) and War Path levels against each personality at low and high trophies, phone and desktop. Does the bot
still feel like a person playing (no stance flicker at the flag, no suicide pushes, no new passivity), and is it at
least as hard as before? Compare with the before tree on the same seeds where you can.

**CI-FIX's live catch-up** (993de73 and 4ebc76c: `src/app/session.ts`, `src/app/live/match.ts`; the decisions
entries "CI-FIX"): a slow frame's excess is caught up in that frame (up to 5 s), and an absence's catch-up may use a
quarter of a slow frame, so the online preview no longer drops commands. Play with the CPU throttled 4x and 6x
(Chromium DevTools protocol) and with a hidden tab brought back. No command may be lost, and nothing may jump in a way
a player would notice more than before.

**CI-FIX's WebKit sheet budget** (993de73: `src/visuals/sheetBudget.ts`, `provider.ts`): on WebKit the unit sheets are
now planned within 200 MB instead of 320 MB, because Safari crashed near its memory limit. Compare troops, bases and
effects in Playwright's WebKit with Chromium at both sizes, in a busy late-age battle. Does anything look softer or
smaller on an iPhone-class browser, and is it acceptable?

Verdict for each: can it ship?

## 2. POLISH's jobs 7 and 8

Report `docs/art-round/reports/polish.md`, sections 11 (job 7) and 12 (job 8); boards in `S/polish/boards7/` and the
job-8 boards it names.

- **Job 7, one art family (B4: T-R4, T-R5):** the code-drawn families on the troops' outline, band and rim rule
  (`tone.ts`, the new `iconLook.ts`); the 64 Age Power cards now show their own in-battle effect at the moment it lands
  (`powerVignettes.ts`), with the medallion as fallback; the Home island and sky without their glows and rays; the
  emotes' props; the calmer capsule stage (light only where it signals, the tier's material carrying the climb, the
  Epic and Legendary burst kept and stronger by contrast, owner item 11).
- **Job 7, copy:** the seven Cosmic War Path level names (T-C1) and AI Commanders tied to an age (T-C8).
- **Job 8:** your job 8's two S2s (the Gunpowder short name, one class mark per tile on phones) and the five nits.

Watch at least three full capsule openings per tier, including an Epic and a Legendary, at game speed on both sizes.
Is the reveal still exciting and honest, with the big moment clearly bigger than before? Do the power cards read at
the Army tile's 84 px and in the HUD's round button, and does each belong to Ageborn's world? Verdict: can it ship?

## 3. FACES: Industrial, Modern, Future and Cosmic, Q5 and T-R4

Report `docs/art-round/reports/faces.md`, sections 5.4 (Industrial), 5.6 (Modern), 5.7 (Future and Cosmic, the resting
visor glyphs), 6 (Q5: the card stills as 320 px head-and-shoulders WebP, 203 stills, 25 framing exceptions) and 7 (T-R4:
three sample General avatars from existing parts, `S/faces/boards/tr4_samples.png`).

Judge the faces at game scale beside their neighbours in battle (both sizes, Lite and High), on the Army row, the card
detail and the Collection. Check the 25 framing exceptions one by one and a random sample of the rest. For T-R4, pick
between FACES' rendered samples and POLISH's vector avatars (or say what neither gets right), with a reason that
belongs to Ageborn. Verdict per age and for Q5: can it ship?

## 4. Wave D's backdrops (WORLD-D job 5, B3)

Brief `docs/art-round/backdrops-1.md`, report `docs/art-round/reports/world-d.md` (job 5): all 24 battle backdrops
redone to look hand-made. Check every scene at game scale with a battle running, both sizes, Lite and High. Its frame
time was never measured: measure it under `quiet.sh` on the heaviest scenes (start with the Monsoon River) against the
before tree, at 844 x 390 with the CPU throttled 4x, Lite and High. Verdict: can it ship, and does any scene cost a
phone too much?

## 5. WORLD-F's finish wave

Brief `docs/art-round/world-f.md`, report `docs/art-round/reports/world-f.md`: forts, bases and base skins A-C, the
`base_collapse.py` kits, the debris (`atlasBaseView` `debrisOf`) and the decorations' idle loop. WORLD-F calls its own
gains small and names structural levers it did not pull; say whether what shipped is an improvement worth releasing
and which lever you would pull next. Verdict: can it ship?

## 6. SIG-AI job 4 (inert on live)

`docs/signatures/reports/ai.md`, job 4: your job 8's S2-1 (the card streaks) fixed in e20ef4d. A short check on
`?dev=1&sig=1`. Verdict.

## 7. The release as a whole

On the merged tree's production build (`npx vite build`, then `npx vite preview --base /ageborn/`): a full first-session
play-through from a fresh profile (onboarding, the first War Path levels, a capsule, the War Plan, a Ladder match),
phone and desktop. Run ui-budget.spec and hud.spec, the AI-tells pass over everything new in this release, and confirm
that drop 1 and drop 2 stay invisible on the live site (no signature strings, chips, sounds or effects without
`?dev=1&sig=...`). End with one verdict for R2: ship, ship after named fixes (S1/S2 with owners), or hold.
