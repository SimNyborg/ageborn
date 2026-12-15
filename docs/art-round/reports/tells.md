# Track TELLS report (owner queue item 55)

## Job 1 (2026-12-08): research the signs of AI-made games, then audit Ageborn for them. Done.

**Deliverables (committed on `tells`):**
- `docs/research/ai-tells.md`: the catalogue. A case file of 15 games called out as AI-made and what gave them away,
  six cross-cutting causes (X-1 to X-6), 50 tells in five areas (ART-1 to ART-11, UI-1 to UI-11, COPY-1 to COPY-9,
  GD-1 to GD-11, AUD-1 to AUD-8), each with a check, a rule, confidence and sources (2024-2026, read through search
  extracts because the network blocks direct page fetches), and twelve "avoid" rules for the standing guides.
- `docs/design-history/item55-ai-tells-audit.md`: the read-only audit of the whole game against it. The ten findings a
  player would notice first, 27 findings by area with where, tell, strength, fix and owner, what already avoids the
  tells, fix batches (Q1-Q5 quick wins, B1-B4 big ones, P1-P4 proposals for the owner), the proposed prevention text
  for CLAUDE.md, the UI principles, the art README, a new copy guide, the reviewer rubric and integrity tests, and a
  Danish summary for the owner.

**Commits:** a67477f (research), 336bb7c and ded1b0b (WIP backups of the audit), then the final audit commit.

**Evidence (not committed):** `/tmp/claude-0/s/448263306536/scratchpad/tells/`
- `shots/screens/{phone,desktop}/`: all 129 dev-screen variants at 844 x 390 and 1280 x 720 (DPR 1), with Chromium's
  font report for four screens (`*.fonts.json`).
- `shots/flow/`: a first launch (splash, title, first battle) and an autopiloted onboarding battle, both sizes, DPR 2.
- `shots/ages/`: battles in all eight ages (phone) and five (desktop), DPR 2. `shots/home/`, `shots/capsule/`,
  `shots/gallery/`.
- `sheets/`: contact sheets (screens, ages, flows, all 201 portraits, all 24 backdrops), portrait crops.
- `audio/`: spectrograms and waveforms of four cues, the pitch-track script `f0.py`.
- `static/strings.json`: every UI string, flattened. `cap.mjs`: the capture script (run once through `capture.sh`,
  21:21-21:40 UTC; the dev server on port 8179 was stopped by PID afterwards).

**What could not be judged:** listening (the audio findings rest on ffmpeg measurements and the owner's ear), motion
beyond stills and short frame runs, and the fonts on real phones (this machine has Inter installed).

**Next (for the orchestrator):** hand out Q1-Q3 first (copy, fonts, palette and splash; no Blender slot), keep B1 with
items 53/54, put P1-P4 to the owner, and apply the prevention text of audit section 4 in a later job.
