# Track SIG-CONTENT, job 2: the drop-1 matrix after M2 and M3, and a lazy drop entry (queue items 51 and 52)

Job 1 (C1-C5) is merged: the switch `contentFor({ signatures })`, the schema, the drop-1 rows and strings and the first
drop-1 counter matrix. Since then SIM M2 (raiders, War Cry, siege range and Aimed Shot checks, the formation bonuses,
the Firing Line and Square, and "a shove spoils a braced windup") and SIM M3 (the Legion's testudo and squads of four)
landed. The matrix in the tree predates both, so the gates cannot run yet.

Read first: your predecessor's report `docs/signatures/reports/content.md` and brief `content-1.md`,
`docs/signatures/PLAN.md` (sections 2, 5 and 6), `docs/signatures/jobs-2.md`, the "Signatures drop 1" entries in
`docs/decisions.md` (the lead's answers to CONTENT's questions 1-4 are there), `CLAUDE.md`, `docs/copy-guide.md`, and
`docs/art-round/COMMON.md` sections 0, 2 and 3.

- **Worktree:** `S/wt-sig-content` (branch `sig-content`). Run `git merge main-ipy06f` first. **Ports:** 8188-8190.
  **Scratch:** `S/sig-content/`. **Lock tag:** `SIGC`.
- **Report:** add a "Job 2" section to `docs/signatures/reports/content.md` (`git add -f`).
- **You own** what `content-1.md` lists (`src/content/raw/signatures/**`, the content modules named there,
  `tools/counters.ts`, `src/i18n/content.en.json`).

## Tasks, in order

1. **Regenerate the drop-1 matrix** on the merged tree: `tools/counters.ts --signatures 1` through
   `S/bin/quiet.sh SIGC ...` (about 2.5 minutes last time). Commit it at once and message the orchestrator the hash:
   SIG-GATES and SIG-AI wait for it. Put the biggest moves against the old matrix in your report (which pairs moved
   most, and why, in one line each).
2. **Check the drop-1 rows against M2 and M3.** Every row's `signature.counters` still names cards the new matrix
   rates as answers (G2's 60, or a scenario for those duels cannot show); flag the ones that broke. The lead decided
   that the Belly Bowman keeps 2.8 s at 93 damage and its "about 2 s" text: no content change. Fix what is yours,
   and send the lead what is a rule question.
3. **A lazy drop entry.** Today a production call of `contentFor` pulls the drop overlays and the 509 KB drop-1
   matrix into the boot content chunk, so the dev switch `?dev=1&sig=1` had to become dev-build only. Make the drops a
   separate entry: a module such as `src/content/drops.ts` that holds `contentFor` and imports the overlays and the
   matrix, which `src/content/index.ts` does not re-export, with every importer of `contentFor` (tests, tools, dev
   pages, the app's preview loader) moved to it. Prove with a production build through `S/bin/heavy.sh SIGC` that
   the boot content chunk is unchanged (about 774 KB raw) and that the drop data sits in its own lazy chunk. This
   lets SIG-UI later open the preview on the live site, so the owner can try drop 1 on a phone before the switch-on,
   at no boot cost; tell the orchestrator when it is in.
4. Keep the live `content`, its hash (`7261ed9b`) and the live counter matrix (`53203c9e`) unchanged on every commit.

Commit at least every 45 minutes; run heavy jobs through `S/bin/heavy.sh SIGC` and the matrix run through
`S/bin/quiet.sh SIGC`; message the orchestrator (`SendMessage` to `main`) with the hash at each task and hourly.
Your final answer: short, with the commits and the matrix's biggest moves.
