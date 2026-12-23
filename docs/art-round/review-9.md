# REVIEW, job 9: signatures drop 1 in play, before the switch-on (queue items 51 and 52)

You are the Ageborn team's strict art director, game designer and reviewer, working in your own cloud session on your
own machine. The team's earlier reviews are in `docs/art-round/reports/review.md` (read "Job 7" and "Job 8" for the
method, the rubric and the "AI tells" pass). Nobody in this session has worked on drop 1. That is the point: judge it
as a fresh, demanding player and art director would.

**What drop 1 is.** One clear signature per troop, with a visible tell and named counters, and formations that form
by themselves. It covers the Stone, Bronze and Medieval ages and adds a new Bronze Epic, the Legion, with the tortoise
formation (testudo).
- **The design:** `docs/DESIGN.md` A18.17 (A18.17.1-A18.17.14).
- **The plan:** `docs/signatures/PLAN.md`.
- **The reports:** `docs/signatures/reports/` (lead, simb, content, view, ui, art, ai, gates).
- **Where it is:** everything is in the code behind a release switch. Today players get the live game. In a dev build,
  `?dev=1&sig=1` plays drop 1 (`npm run dev`, then `http://localhost:5173/?dev=1&sig=1`: the dev server's base is `/`, while `/ageborn/` is the preview and build base; the dev page list is
  at `?dev=1`).
- **The numbers:** the lead's milestone T tuned them, and the gate tools measure them separately. You judge what a
  player sees, understands and feels; the balance numbers are not yours to redo.

Read first:
- `CLAUDE.md` (hard rules, the "No AI tells" rule), `docs/research/ai-tells.md` Part 8, `docs/copy-guide.md`;
- `docs/ui-principles-short.md`, and `docs/art-round/COMMON.md` sections 0 and 4 (the rubric and the art gate).

## Setup

- This session's checkout is `main-ipy06f` at the commit you started on. Work on the branch you were given, commit
  your report as you go, at least every 45 minutes, and push it to that branch. Your container can be reclaimed
  without warning, so anything unpushed is lost.
- Run `npm install` first. Chromium and Playwright are pre-installed: `require('playwright')` works from any directory,
  so do not install browsers. Take screenshots at phone 844 x 390 and desktop 1280 x 720.
- Your machine is yours alone, so your frame-time numbers are clean. Keep other heavy jobs off it while you measure.
- **Write your report to `docs/art-round/reports/review-drop1.md`** (a new file). Put no images in git. Describe every
  finding precisely (screen, card, frame time, what is wrong, what would fix it) so someone can act on it without
  seeing your screenshots.
- Do not change game code. Probe pages or scripts of your own may live in `tools/review-drop1/` and be committed.

## What to judge

For each item, give findings by severity: S1 blocks the switch-on, S2 must be fixed before or soon after it, nits
are optional. Use the rubric's scores where they apply.

1. **Every drop-1 mechanic, readable at game scale on a phone.** Check each in real battles (`?dev=1&sig=1`):
   - Momentum (the charge);
   - Cover and the Shield Wall;
   - Hardened and Shatter;
   - the stagger shove (Bonker, Hoplite: every third blow staggers and spoils, with no push);
   - Aimed Shot (the sight line);
   - Raider and Plunder;
   - War Cry;
   - Siege range;
   - the formations (the Phalanx, the Wedge, the Pack);
   - the Legion's testudo and its squad of four.

   Can a player who has never read the rules see what happened and why? Is there one tell per mechanic, at most one
   state icon per unit, and are big hits telegraphed? Check up to 80 units on the lane.
2. **The tells and effects** (SIG-VIEW): readable and not noisy, consistent with the A11 style and A12's effects, and
   glow only as a signal. Do the pose clips (SIG-ART W1) and the Legion's sheets hold up beside the other troops? The
   Bronze faces were re-rendered recently (Track FACES), and the Legion is among them.
3. **The UI and teaching** (SIG-UI):
   - the keyword chips, the "Strong:" and "Weak:" lines and the card detail (now three key figures with "More stats");
   - the Info preview's beats, the first-seen captions and the Collection filter.

   Does a new player learn each signature without a wall of text?
4. **The copy:** the `sig.desc` lines, keyword names and captions against the copy guide. One mechanic per line, no
   jargon, and accurate. For example, the Belly Bowman's aim time must match what the sim does.
5. **Uniqueness, owner item 51.** Does each Stone, Bronze and Medieval card now feel like its own unit in play, not the
   same unit in a new hat? Name the cards that still feel interchangeable.
6. **Formations, owner item 52.** Do formations form by themselves and read as formations (ranks, a wedge, a tortoise)
   rather than clumps? Is "Hold, then Charge" a real, visible tactic?
7. **The bots** (SIG-AI): do they use the signatures and answer them like people would, with no telepathic reads and
   no flicker? Watch a few matches at tiers III, VII and X.
8. **Performance.** Measure the frame time on the phone profile (CPU 4x slowdown, Graphics High) in the busiest drop-1
   battles you can make (formations, the testudo, War Cries, up to 80 units), against the same battles in the live
   game. Report the p50, p95 and worst frame.
9. **The AI-tells pass** (Part 8's twelve rules) on everything drop 1 adds.

## The verdict

Can drop 1 switch on? Give a short list of S1s and S2s with a concrete fix for each. Name the 5-8 moments that would
make the best 2-3 minute video for the owner: the card, the seed or setup, and what the viewer should notice.

When you are done, commit and push the final report with the commit message starting "REVIEW job 9: final".
