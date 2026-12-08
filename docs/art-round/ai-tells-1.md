# Track TELLS, job 1: research the signs of AI-made games, then audit Ageborn for them (owner queue item 55)

The owner's request (2026-12-08):
> "Add to the queue: research 'signs of AI graphic design' and 'signs of AI game design', go through the game, remove
> the signs, and avoid them in the future."

The owner has said before that the music "sounds very bad and AI-like" (item 53). They want Ageborn to look, read,
sound and play like a game made by a team with taste. Read `docs/owner-queue.md` items 53-55, `CLAUDE.md`,
`docs/art-style.md`, `docs/ui-principles-short.md` and `docs/art-round/COMMON.md` sections 0 and 3 (durability, the
machine and its locks).

- **Worktree:** `S/wt-tells` (branch `tells`, at `main-ipy06f`).
- **Ports:** 8179-8181.
- **Scratch:** `S/tells/` (under 1 GB).
- **Lock tag:** `TELLS`. Screenshot batches go through `S/bin/capture.sh`.
- **Durability:** commit at least every 45 minutes, and message the orchestrator (`SendMessage` to `main`) with each
  commit; it merges and pushes.

## Part 1: the research (`docs/research/ai-tells.md`)

Research thoroughly on the web, with real sources and their URLs. Cover:
- articles and essays on how people spot AI-generated art, illustration, icons and UI;
- the "AI slop" design discussion;
- typography and layout tells;
- copywriting and naming tells;
- games that players or reviewers called out as AI-made, and what gave them away. Look at Steam reviews and
  discussions, itch.io, game press, and r/gamedev, r/IndieDev, r/gaming and r/graphic_design;
- signs of AI in game design: systems, economy, content, balance, tutorial and story;
- AI music and sound tells.

Prefer sources from 2024-2026. Say when something is opinion rather than consensus, and never invent a source.

Write a catalogue by area: art (sprites, 3D renders, icons, backdrops), UI and layout, copy and naming (card names,
flavour text, UI strings, store text), game design (systems, economy, content, difficulty, onboarding), audio and
music. For each tell give:
- what it is;
- why players read it as AI;
- how to spot it, as a concrete check;
- how to avoid it, as a concrete rule;
- confidence and sources.

End with the shortest set of "avoid" rules that belong in our standing guides.

Commit the research, and message the orchestrator, before part 2.

## Part 2: the audit (`docs/design-history/item55-ai-tells-audit.md`)

Go through the whole game against the catalogue:
- every screen (dev screens page: `?dev=1#screens/...`, and the real flows) at 844 x 390 and 1280 x 720;
- battles in several ages;
- the card art and portraits, the backdrops, icons and emotes;
- every UI string (`src/i18n/*.json`);
- the card, unit, skin, scene and base names (`src/content`);
- the systems and economy (`docs/DESIGN.md` A-parts, as needed);
- the onboarding and tutorial text;
- the sound and music (`tools/audio`, the shipped files: listen through the analysis tools you can run; say what you
  cannot judge).

For every finding give:
- where it is (screen, file or key, asset);
- which tell it is;
- how strongly a player would read it as AI-made (high, medium or low);
- the concrete fix and who owns it (art track, UI, copy, design, audio).

Group the findings into fix batches the orchestrator can hand to tracks. Name the quick wins (copy and small UI
changes) apart from the big ones (redesigns, re-renders, systems). Anything that changes the game's rules or
structure is a proposal for the owner, not a fix.

**Rules:**
- Change no game files in this job. The audit is read-only; fixes come in later jobs.
- Keep screenshots in `S/tells/` and reference them by path.

Your final answer: short, with the two docs' paths and the top 10 findings.
