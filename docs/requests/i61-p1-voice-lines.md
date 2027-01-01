# Request: render the narrator line `tutorial.m2.treasury` again (and `tutorial.m2.stance` if the owner moves the stance)

- **From:** item 61 P1 (finding 11, one name for the system: "Economy research").
- **Why:** the plan changes `tutorial.m2.treasury` from "Open the Council: research more gold" to "Open the Council:
  Economy research earns more gold". The narrator voices a line only while its string still reads the rendered text,
  so until it is rendered again match 2 shows that subtitle silently, and `src/app/test/narration.test.ts` fails on
  exactly that line ("which lines are voiced", both cases). P1 does not own `tools/audio/voice/**`,
  `public/audio/voice/**` or `src/audio/voice.gen.ts`.
- **Change:** `KOKORO_MODELS=... python tools/audio/voice/render.py --only tutorial.m2.treasury` (tools/audio/README.md,
  "Narrator voice"); it rewrites that line's two files and its manifest entry only.
- **Only if the owner sets `STANCE_FROM_MATCH` to 2** (`src/tutorial/scripts.ts`): add `tutorial.m2.stance` ("Charge
  attacks. Hold guards your base.") to `tools/audio/voice/lines.json` and render it, since match 2 then shows it. At the
  shipped value (1) match 2 never shows it, so no line is needed.
