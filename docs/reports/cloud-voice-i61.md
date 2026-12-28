# VOICE-I61: the narrator line for item 61 P1

Branch `voice-i61`, made from `origin/item61-p1` at ed12839f (P1 has not moved since). Answers
`docs/requests/i61-p1-voice-lines.md`.

## What I did

- Rendered `tutorial.m2.treasury` again with the recipe in `tools/audio/README.md` ("Narrator voice"): a venv with
  `kokoro-onnx==0.6.1 soundfile scipy`, `kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the kokoro-onnx release
  `model-files-v1.0` (the SHA-256 check in `render.py` passed), ffmpeg 6.1.1 (Ubuntu), then
  `KOKORO_MODELS=<dir> python tools/audio/voice/render.py --only tutorial.m2.treasury`.
- The commit changes three things only: the line's old two files go, its new two files come
  (`tutorial.m2.treasury.e4f9a3f3.ogg`, `tutorial.m2.treasury.ac1b9360.m4a`), and its entry plus the size totals in
  `src/audio/voice.gen.ts`. `lines.json` is unchanged. No P1 file is touched.
- Prepared, not committed: `tutorial.m2.stance` (see below).

## Measured

| Check | Result |
|---|---|
| `render.py --check` | 55 of 55 lines up to date |
| Every other line's files | byte-identical (md5 of all 108 other files before and after) |
| New line | 3.95 s (was 3.07 s), -16.0 LUFS, true peak -1.5 dBFS; AAC copy -16.1 LUFS, needed no gain cap |
| Neighbours (ebur128) | m2.scroll -16.8, m2.secondMount -16.4, m2.lastStand -16.5 LUFS |
| Repeat render | the same bytes twice (e4f9a3f3 / ac1b9360) |
| `narration.test.ts` + `src/audio` | 16 files, 268 tests pass |
| Whole vitest suite | 621 files, 11,949 passed, 3 skipped, 0 failed (P1's two red cases are green) |
| typecheck, lint, build | clean; the build ships both new files |

**Listen notes.** I cannot play audio in this session, so these are measured, not heard. Kokoro is fed
`ˈəʊpən ðə kˈaʊnsəl: ɪkˈɒnəmi ɹɪsˈɜːtʃ ˈɜːnz mˈɔː ɡˈəʊld`: "Economy" as /ɪˈkɒnəmi/ (i-KON-uh-mee, the British
reading, stress on the second syllable) and "research" stressed on the second syllable, as in the old take. The pause
after "Council:" is 0.38 s (old take 0.30 s) and the tail silence 0.17 s (old 0.18 s), so the line keeps the old
take's rhythm. No respelling was needed. A human listen on the reviewer's side is still worth 10 seconds.

## A decision: render only the changed line

The master and the Ogg Opus files are bit-exact across machines: the `tutorial.m2.stance` Ogg I rendered matches the
committed `tutorial.m1.stance` Ogg (same text, rendered in an earlier session) byte for byte. The AAC copies are not:
a test re-render of the unchanged lines `tutorial.m2.scroll` and `tutorial.m1.future` here gave a different `.m4a`
(13,589 vs 13,613 bytes, same `altGain`), the same bytes on every run here, with or without the container's ffmpeg
wrapper. ffmpeg's native AAC encoder evidently differs by build or CPU. So I reverted those test renders and rendered
only the changed line. Consequence for later work: a `--force` run (or a recipe change) on another machine rewrites
every AAC copy; that is harmless for players but makes noisy diffs. README's "`--force` writes the same bytes" holds
for the Ogg files only; I noted this in `docs/decisions.md` and did not edit the README (not my path).

## Prepared, not committed: `tutorial.m2.stance`

For the case where the owner sets `STANCE_FROM_MATCH = 2` (`src/tutorial/scripts.ts`). Rendered in a scratch copy
of this branch at `/home/user/voice-scratch/stance/` (two files plus `lines.json.patch` and `voice.gen.ts.patch`).
That folder lives in this container and goes when the session ends, so the reliable route is the command:

```sh
# 1. In tools/audio/voice/lines.json, after the tutorial.m2.treasury row, add:
#    { "key": "tutorial.m2.stance", "where": "match 2: Gunpowder (only at STANCE_FROM_MATCH = 2)" },
# 2. Then:
KOKORO_MODELS=<dir with the two model files> python tools/audio/voice/render.py --only tutorial.m2.stance
```

Result here: 3.05 s, -16.3 LUFS, TP -1.5 dBFS; `tutorial.m2.stance.d916e94c.ogg` (25,175 bytes, identical to
`tutorial.m1.stance`'s Ogg) and `tutorial.m2.stance.1ee2e6b3.m4a` (19,747 bytes; another machine will give another
AAC). The i18n string `tutorial.m2.stance` already exists with the same text as `tutorial.m1.stance`.

## Not done

- No human listen (no audio output in a cloud session).
- `tutorial.m2.stance` is not in the branch, as the brief says.

## Questions for the orchestrator

- Since `tutorial.m2.stance` reads exactly like `tutorial.m1.stance`, the narration code could reuse m1's files if the
  owner ever moves the stance, instead of shipping a second copy (45 KB). That would be a P1/narration change, not
  mine; the render above works either way.

READY FOR REVIEW cb00df4d
