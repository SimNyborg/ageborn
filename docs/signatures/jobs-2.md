# Signatures drop 1: the second round of jobs (2026-12-15)

The first round ended on 2026-12-08 and was merged into `main-ipy06f` on 2026-12-15 (1323434): SIM M1 (68ad25e),
CONTENT C1-C5 (2091820), VIEW tasks 1-4 (6cb45fd), ART W1 and the Legion's sheets (1323434). The session then lay
idle for six days after a container restart, so this round runs more tracks in parallel. `PLAN.md` still holds every
rule, the file ownership and the interfaces; this file only says who does what next. Each track keeps its report in
`docs/signatures/reports/<track>.md`.

## SIM-A: the lead's job 2 (M2, then M4, and the lead's decisions)

You are the lead now (PLAN section 3, Track SIM). Worktree `S/wt-sig` (branch `sig`, at 1323434), ports 8185-8187,
scratch `S/sig/`, lock tag `SIG`. Read `PLAN.md`, `sim-1.md`, `reports/lead.md` (your predecessor's report: what M1
built and every choice made inside the rules), DESIGN A18.17 and the `docs/decisions.md` entries under "Signatures drop
1". You own what `sim-1.md` lists, `docs/DESIGN.md` and `docs/signatures/**`.

1. **M2** (`sim-1.md`): Raider (the blocking and target filters, `raidPast`, Plunder with `plundered`), the War Cry
   statuses, the siege range and Aimed Shot checks, the Phalanx, Wedge and Pack bonuses, the Firing Line and the
   Square (built and tested, off in drop 1's content). One commit per family, goldens 01-17 unchanged, message the
   orchestrator at each family and at M2's end: CONTENT then regenerates the drop-1 counter matrix.
2. **The lead's open decisions**, settled by the end of M2 and recorded in `docs/decisions.md`:
   - CONTENT's open question 1 (`reports/content.md`): the Belly Bowman's aim. Either the attack goes to 2.8 s at 93
     damage (today's damage per second, the "about 2 s" text kept), or it stays at 1.2 s and the text says "about
     1 s". Decide by the design's intent for Aimed Shot (A18.17.3) and the counter play, and tell the orchestrator.
   - SIG-VIEW's request for a `src/core/keywordGlyphs.ts` is approved by the orchestrator (below); nothing for you.
   - Contract changes that SIM-B, AI, GATES or UI ask for: you decide, as PLAN section 5 says.
3. **M4, the golden**, once SIM-B's M3 is merged: `tests/fixtures/signatures1.ts` and `18-signatures-1.json` as
   `sim-1.md` describes.
4. Keep `PLAN.md` section 1 and 7 current and your report up to date.

## SIM-B: M3, the testudo and squads of four

Worktree `S/wt-sig-simb` (branch `sig-simb`, at 1323434), ports 8203-8205, scratch `S/sig-simb/`, lock tag `SIGB`.
Read `PLAN.md`, `sim-1.md` (all of it; section "M3" is written for you), `reports/lead.md`, DESIGN A18.17.6 and
A18.17.13, `docs/design-history/item45-testudo.md` (the testudo's design and its static checks).

- You build M3 exactly as `sim-1.md` describes, in `src/sim/**`. SIM-A builds M2 in the same files at the same time:
  keep your code in its own functions and new files where the brief allows (`src/sim/systems/testudo.ts`, a squads
  module), keep edits to shared files (`rules.ts`, `state.ts`, `movement.ts`, `combat.ts`, `damage.ts`,
  `hashState.ts`, `observe.ts`) small and local, and run `git merge main-ipy06f` often. A contract change goes to the
  lead (SIM-A) through the orchestrator.
- Rules: inert on live content, integer maths, no RNG draw, goldens 01-17 unchanged on every commit, `SIM_VERSION`
  stays 10.0.0, unit tests per state and item 45's static checks.
- Report: `docs/signatures/reports/simb.md`. Message the orchestrator at each state group and at M3's end.

## SIG-VIEW: job 2 (the orchestrator's answers, then real battles)

Worktree `S/wt-sig-view` (branch `sig-view`), ports 8197-8199, scratch `S/sig-view/`, lock tag `SIGV`. Read
`view-1.md` and your predecessor's report `reports/view.md` first; the worktree still holds its five pending items
(modified `atlas.ts`, `library.ts`, `manifest.ts`; untracked `src/dev/sigfx/` and `src/render/test/signaturesPoses.test.ts`;
backups and diffs in `S/sig-view/pending/` and `S/sig-view/*.diff`). First `git merge main-ipy06f` (it now carries
RUNTIME's job 4, which changed the countdown and frame timing in `battleView.ts` and the app; keep both sides' intent).

The orchestrator's answers to the five questions:
1. **The pose loops in `atlas.ts`: approved.** Commit them with their tests. Track HD is changing
   `src/visuals/provider.ts` (not `atlas.ts`) at the same time; merge `main-ipy06f` again before you commit.
2. **The icon puppets in `library.ts`: approved.**
3. **The smaller, muted number for blocked blows: approved** (live content never produces it; keep the test).
   Track POLISH will change the font-family strings in `numbers.ts` in a separate small commit; merge it when it lands.
4. **The dev page `src/dev/sigfx/`: commit it**, provided it stays out of the production boot path (a lazy dev route
   like the other dev pages; check the production build).
5. **The keyword glyph data moves to `src/core/keywordGlyphs.ts`** (pure data; `core` is the one layer both `visuals`
   and `ui` may import). Keep `signatureRecipes.ts` reading it from there, and tell the orchestrator the hash so
   SIG-UI can use it.
Also: the A13 stand-in sounds are fine until AUDIO lands the PLAN's sound ids. RUNTIME has no job running now.

Then **task 5 of `view-1.md`**: with SIM M1 in, watch drop 1 in real battles (the dev switch `?dev=1&sig=1` once
SIG-UI lands it, a local dev page until then) and fix what reads poorly; then again after M2 and M3 land. The G9 and
G10 checks as before. Commit at least every 45 minutes; message the orchestrator at each step and hourly.

## SIG-AI, SIG-GATES and SIG-UI: job 1 as briefed

Their briefs are `ai-1.md`, `gates-1.md` and `ui-1.md`; their worktrees exist at 1323434 (`S/wt-sig-ai`,
`S/wt-sig-gates`, `S/wt-sig-ui`). CONTENT's C1 switch and C3 rows are in, and SIM M1 is in; M2 and M3 follow this
week. Start with what needs only those, and pick up the rest as the orchestrator reports M2 and M3. Notes:
- **SIG-UI:** the keyword glyphs will be in `src/core/keywordGlyphs.ts` (SIG-VIEW moves them there; text-only chips
  until then). Track POLISH changes the Collection's background and surface rules and the font tokens this week, in
  small commits; merge `main-ipy06f` when the orchestrator tells you, and keep your Collection changes to the chips,
  the filter and the layout.
- **SIG-GATES:** the drop-1 counter matrix in `main-ipy06f` predates M1 (CONTENT's note); it is regenerated after M2.
  Build the tools and proxies first; run smoke gates after the regeneration.
- **SIG-AI:** build the book and threats first (tasks 1-2); raider answers after M2, the Legion after M3.
