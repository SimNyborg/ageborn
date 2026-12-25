# Request: the Mint plays its own sounds (AUDIO, UI-SOUNDS, 2026-12-25)

From: Track AUDIO (branch `ui-sounds`). To: the Mint's owner (branch `mint-42`) and the orchestrator who merges it.

## What and why

`mint-42` (at `87e52e98`) gives the Mint three borrowed sounds, all tagged `placeholder: true` in `MINT_SOUNDS`
(`src/visuals/forts.ts`), so `mintRelease` blocks the release until they are replaced:

| Moment | Borrowed today | Its own sound now |
|---|---|---|
| A payout lands in the treasury | `coin_gain` | `mint_payout` |
| The Mint runs dry and shuts | `fort_decay` | `mint_close` |
| The Mint falls | `fort_collapse` | `mint_collapse` |

`ui-sounds` records all three (group `mint`, the sheet `public/audio/sfx-rec/mint.<hash>.ogg/.m4a`, 32 KB) and adds
them to the manifest (`src/audio/sounds.ts`, `MINT_SOUND_IDS`). This patch points the Mint at them. It does not
touch the eight fort-template sounds the Mint shares with every fort (`fort_place`, `fort_build`,
`fort_build_energy`, `fort_complete`, `fort_hit_wood`, `fort_hit_stone`, `fort_hit_metal`, `fort_hit_energy`): those
are the fort family's own sounds, so a Mint that is built and hit like a fort sounds like one. The patch marks them
"every fort" rather than borrowed.

## How to apply

After merging `ui-sounds` into `mint-42` (or both into the same branch):

```sh
git apply docs/requests/mint-42-sounds.patch
```

The patch is against `mint-42` `87e52e98` and changes five files:

- `src/render/fortFeel.ts`: `MINT_FORT_SOUNDS = { payout, close, collapse }`.
- `src/render/eventMapper.ts`: `mintPaid` plays `MINT_FORT_SOUNDS.payout` (same coin gap and climb as before); the
  emptied close plays `MINT_FORT_SOUNDS.close`; `fortFell` plays `MINT_FORT_SOUNDS.collapse` when the fallen fort's
  `fortKind` is `'mint'` (a quiet fall still plays `fort_decay`, as for every fort).
- `src/content/raw/fortKit.ts`: the Mint's `sfx.die` is `'mint_collapse'`.
- `src/visuals/forts.ts`: `MINT_SOUNDS` lists the three Mint sounds with `placeholder: false`, and the template
  sounds as "every fort".
- `src/render/test/mint.test.ts`: expects `MINT_FORT_SOUNDS`.

## Loading

The `mint` sheet does not load at boot. With the Mint live, the battle should warm it when the battle's content
carries a Mint, the same way signature sheets are warmed:

```ts
(audio as { warmSheets?: (sheets: readonly string[]) => void }).warmSheets?.(['mint']);
```

The place is `createView` in `src/app/main.tsx`, just before `new BattleView({`, next to the `warmSignatures` call
that AUDIO-3's report places there. It may run on every battle view; after the first call it does nothing. Without
it, the first payout of a session plays the ZzFX stand-in, and the recording plays from then on.

## Checked (AUDIO, 2026-12-25)

In a throwaway worktree of `mint-42` `87e52e98`, with `ui-sounds`' `src/audio` and `public/audio/sfx-rec` and this
patch applied:

- eslint on the five files: pass.
- vitest, 17 files and 291 tests: pass. These were the Mint render tests, `mintRelease`, `src/audio` and
  `eventMapper`.
- With `LIVE_MINT = true`, the release gate failed only on the Mint's 8 visuals (the Blender rigs), with no sound
  entries left. The switch was put back afterwards.
