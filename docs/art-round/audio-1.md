# Track AUDIO, job 1: new music, sound effects and voices with ElevenLabs (owner queue items 53 and 54)

The owner wants better music and sounds, and voices for the game, made with ElevenLabs.
- **Item 53 (2026-11-10):** the music is far too loud and "sounds very bad and AI-like".
- **Item 54 (2026-12-08):** voices for the game.
- **The go-ahead (2026-12-08):** "it must be done, ElevenLabs is connected, don't wait for me".

Read `docs/owner-queue.md` items 39, 53, 54 and 55. Read `docs/research/ai-tells.md`, the audio part above all: new
audio must not sound AI-made either. Then read `CLAUDE.md`, DESIGN A13 and A14 (every sound id, the mixer, the
budgets) and B16 (the audio budget), `tools/audio/README.md`, `src/audio/`, and `docs/art-round/COMMON.md` sections 0
and 3.

- **Worktree:** `S/wt-audio` (branch `audio`, at `main-ipy06f`).
- **Scratch:** `S/audio/`, for the generated takes. Keep it under 3 GB.
- **Lock tag:** `AUDIO`.
- **Report:** `docs/art-round/reports/audio.md`.

## The money rule, above everything

The owner's rule: no real money is ever spent. Every ElevenLabs generation spends the owner's plan credits.

- **Before any generation, read the account's plan and usage** (`account_get_usage` on the ElevenLabs connector).
  - Today that call answers that the connector needs more permissions, and the orchestrator has asked the owner to
    confirm that usage-based (overage) billing is off.
  - Until the orchestrator tells you that is confirmed, or the usage call works and shows overage off with credits
    left, generate nothing.
- **Once cleared,** spend only inside the remaining monthly credits.
  - Keep a running ledger in the report: each call, its estimated credits, and the total.
  - Stop at 80% of what is left.
- **The connector's rules:** never repeat a generation call to retry, because it charges again. Leave
  `generations_count` at its default. Poll the flow's run status for results.
- **Credit estimates:** about 900 per minute of music and about 200 per sound effect. TTS costs credits per character.

## Job 1, in this order

1. **Prepare everything that spends nothing:**
   - **The cue list:**
     - the menu theme, with a melody players remember;
     - one battle arrangement per age, in that age's instruments;
     - the capsule music;
     - the victory and defeat stingers.

     All instrumental and original: never "in the style of" a named artist or game.
   - **The effect list** from A13/A14, most-heard first.
   - **The voice lines (item 54):**
     - an announcer for "3, 2, 1, Fight!", victory, defeat and the Legendary reveal;
     - a candidate narrator for the tutorial (item 39 chose Kokoro's Lewis: compare side by side);
     - wordless battle cries and grunts per age.

     All voices are designed (Voice Design), never an imitation of a real person. Lines with words go through i18n.
   - **The prompts,** written against the AI-tells catalogue: specific instruments, era and mood; no generic "epic
     cinematic".
   - **The pipeline:** download, curation (loudness, true peak, harshness, loop seams), trim, loudness by role (music
     about -21 LUFS), and encoding to Opus and AAC as today, within the B16 budget. The mixer's music trim is now 0.31
     (item 53's quick fix); set the final trims by measurement.
   - **Where the files come from:** find out how to fetch the generated audio into the repository from the flow's
     results. If a download host is blocked by this environment's network, tell the orchestrator the exact host.
2. **The test batch, once cleared:**
   - one music cue (the menu theme, about 60-90 s, two or three takes in one call if the node allows);
   - about ten of the commonest effects;
   - the announcer's four lines in two candidate voices.

   Curate them, put them into a build behind a dev switch, and make a short before/after page or video the owner can
   hear (the orchestrator sends it). Message the orchestrator with the ledger.
3. **After the owner hears the test** (the orchestrator relays the answer): the rest, most-heard first, in batches
   inside the credits. That means:
   - the battle cue of every age, the capsule music and the stingers;
   - the effects;
   - the voices.

   The adaptive layers (intensity, overdrive, siege) become matching stems in the same key and tempo, or are dropped
   if they cannot be matched.

## Rules

- Presentation only.
- Audio files go through the existing manifests and budgets. Large source takes stay in scratch; only the encoded
  game files are committed.
- Commit at least every 45 minutes, and message the orchestrator at each milestone and at least hourly.
- Run `npm run typecheck`, lint and the audio tests before each commit.

Your final answer: short, with the commits, the ledger and the listening page's path.
