# Track SIG-GATES, job 1: the tools, scenarios and exploit proxies for drop 1's gates (queue items 51 and 52)

On 2026-12-08 the owner approved the signatures design and drop 1 (Stone, Bronze and Medieval with the Legion). Drop 1
ships only when its gates hold on the headless sim (DESIGN A18.17.14, G1-G10). You build the tools that measure them
on the drop-1 content, run them at smoke size as the sim and content land, and keep the gate table current.

Read first: `docs/signatures/PLAN.md`, `docs/DESIGN.md` A18.17 (above all A18.17.14 and A18.17.12), A2.14, A16.5,
A18.12 and B12, `docs/design-history/item51-signatures.md` sections 6 and 10.6, `item45-testudo.md` 5.6-5.7,
`tools/README.md`, `CLAUDE.md`, `docs/art-round/COMMON.md` sections 0, 2 and 3 (the machine is shared: heavy runs go
through `S/bin/quiet.sh` in short batches). Then `tools/{sim-cli,balance,exploits,proxies,strength}.ts` and
`tools/lib/{args,patch,driver,runner,worker,scenarios,plans,jobs}.ts`.

- **Worktree:** `S/wt-sig-gates` (branch `sig-gates`). **Ports:** 8194-8196. **Scratch:** `S/sig-gates/`.
  **Lock tag:** `SIGG`.
- **Report:** `docs/signatures/reports/gates.md` (`git add -f`): the gate table with every row's latest number, its
  drop, its content hash and its date.
- **You own:** `tools/**` except `tools/counters.ts` (new code under `tools/signatures/` and in `tools/lib/`),
  `tests/integrity/**` additions, `tests/e2e/signatures*.spec.ts`.

## Tasks, in order

1. **The switch in the tools.** `--signatures <n>` on `sim-cli` (`balance`, `exploits`, `strength` and the duels);
   it sets the env `AGEBORN_SIGNATURES` so worker threads compile the same content (`contentFor({ signatures: n })`,
   CONTENT C1; until C1 lands, code against its documented API). Every report names its drop and content hash. Tests
   in `tools/test/`.
2. **The exploit proxies** (`tools/proxies.ts`, A18.17.14 G5): `raider_rush`, `cover_ball` (Cover, mass shooters, Hold
   at the flag), `formation_ball` (hold to form walls and phalanxes, then Charge), `mono_momentum`, `mono_hardened`,
   `siege_turtle` (siege range, Cover, Hold), and the Legion's `mono_legion`, `legion_screen` and `legion_push`
   (item 45 5.6). Each reads card roles from the content's fields, never hard-coded ids.
3. **The scripted scenarios for G2** (where duels cannot show the named counter): a raider against a blocker, cover
   against arcs, artillery against a leap, Aimed Shot against a shove, the testudo against siege bolts and melee, the
   Square against a charge (built now, used in drop 2). Small, deterministic lane setups with a pass line each.
4. **The static gates:** G2 (each card's `signature.counters` ≥ 60 against it in the drop's matrix, or its scenario
   passes), G3 (two same-age answers ≥ 55, one costing no more), G4 (no same-age fighting pair with a duel-profile
   correlation ≥ 0.92; supports, summoners and air excluded; method: `item51-signatures.md` appendix), and the
   "20 distinct signatures per age" check (`tests/integrity`).
5. **The match gates:** G1 (per-card rows for every card whose content changed: its one-age window, tier V Balanced,
   L7; two-age windows reported), G6 (each formation with `links` on and off by `--patch`, paired seeds; each named
   breaker's scenario; the Legion's `formation.off`), G7 (the unchanged rows on drop-1 content), G8 (item 13), G9 (the
   Full War bench and the 80-unit stress battle on drop-1 content), and the new-player raid report (A18.17.12).
6. **A gate report** (`tools/signatures/report.ts`): one table of every gate with pass or fail, written to
   `reports/` and summarised in your report file.

Run at smoke size after each SIM milestone and each CONTENT regeneration (PLAN section 7), one age window per batch,
through `S/bin/quiet.sh SIGG <min> "<what>" ...`. Full size only at the release, when the lead asks.

## Done means

All tools and tests green (`tools/test`, your integrity tests), typecheck and lint green on your paths, the live
tool output unchanged without `--signatures` (the existing `tools/test` suite proves it), and a gate table in your
report with the latest smoke numbers. Commit at least every 45 minutes; message the orchestrator at each task and
hourly. Your final answer: short, with the commits and the gate table's path.
