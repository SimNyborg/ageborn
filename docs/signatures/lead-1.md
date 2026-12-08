# Track SIG-LEAD, job 1: queue items 51 and 52, drop 1 (Stone, Bronze, Medieval), the plan and the foundations

On 2026-12-08 the owner approved the design `docs/design-history/item51-signatures.md` ("it must be done"):
1. **The direction:** one clear signature per troop, counters you can see, and formations that form by themselves.
2. **The raider safeguard,** with its hold-back order (section 10.10).
3. **Start drop 1:** Stone, Bronze and Medieval with the Legion.

You are Track SIG-LEAD: a senior game-systems engineer and designer, and the lead of this project. Drop 1 is about
38-46 agent-days (section 10.11), so it runs as several parallel tracks. You set up the foundations and the plan so
those tracks can work without stepping on each other, and you build the core sim yourself.

Read the design doc in full. Then read:
- `CLAUDE.md`, above all determinism, layering, content as data, strings through i18n, and art through the
  ArtProvider;
- `docs/DESIGN.md`: the sections the doc names (A2, A16, A18, B2-B3, the gates);
- `docs/research/unit-abilities.md` and `unit-synergies.md`;
- `docs/design-history/item45-testudo.md`;
- `docs/art-round/COMMON.md` sections 0, 2 and 3: durability, git, the machine and its locks.

- **Worktree:** `S/wt-sig` (branch `sig`, at `main-ipy06f`).
- **Ports:** 8185-8187.
- **Scratch:** `S/sig/`.
- **Lock tag:** `SIG`. Heavy balance runs go through `S/bin/quiet.sh` in short batches, because the machine is
  shared.
- **Project folder:** `docs/signatures/`. Your report is `docs/signatures/reports/lead.md`.

## Rules that hold for the whole project

- **The release switch (section 10.1):** until drop 1 ships, its new content rows sit behind a switch. The live game,
  its goldens and the shipped content behave exactly as today. This lets the work merge into `main-ipy06f` while the
  art releases keep going. Prove it with the golden tests on every commit.
- **`SIM_VERSION` 11.0.0** comes with drop 1's switch-on, not before. A new golden plays every drop-1 kind on a
  fixture copy (section 10.4).
- **The sim stays pure and deterministic:** integer maths, no RNG outside the seeded one, no Date, no floats in stat
  maths, and the B3 pipeline order (section 10.2's last paragraph).

## Job 1

1. **DESIGN.md:** write the approved design into DESIGN.md (A2, A18 and wherever the doc says) for drop 1, and mark
   drops 2 and 3 as planned. Keep it the single source of truth; the design doc stays as history.
2. **The contracts for drop 1 (section 10.3):** the type changes in `src/contracts`, the replay and save schema
   mirrors, and no behaviour change. Tests and typecheck stay green.
3. **The plan:** `docs/signatures/PLAN.md` splits drop 1 into tracks with exact file ownership, so they can run in
   parallel:
   - SIM: the sim kinds, formations, the Testudo, four-member squads, the golden;
   - CONTENT: the 60 cards and the Legion as data behind the switch, and the strings (`desc`, `strong`, `weak`,
     keywords);
   - AI;
   - GATES: the tools, scenarios and exploit proxies;
   - FX and VIEW: the tells, effects and view hooks;
   - UI and TEACH: the chips, the card detail, the Info preview, the captions;
   - ART: the W1 pose re-renders and the Legion's model;
   - AUDIO: the drop's sounds, through the audio track.

   For each track, give the brief's content, its order and its dependencies (for example, SIM's events before FX).
   Note who may change a shared file, and when. Write one brief per track in `docs/signatures/`.
4. **Start the SIM core yourself:** the formation pass and the first families (Momentum, Cover, Hardened, Shatter,
   Shove), with unit tests per rule and the live goldens unchanged. Commit per family.

Message the orchestrator (`SendMessage` to `main`) when items 1-3 are committed. It then launches the other tracks
from your briefs while you carry on with the SIM core. Commit at least every 45 minutes and message at least hourly.

Never change `package.json` or the lockfile without a request.

Your final answer (at the end of job 1): short, with the commits and the plan's path.
