# Request: keep the ranks preview's open-match record and replays apart (SWITCH-READY to the app's owner)

**From:** SWITCH-READY (`switch-ready`). **To:** the owner of `src/app/main.tsx` and `src/app/abandon.ts`, and of
`tools/preview/verifyOwnerPreview.mjs`, or the orchestrator. **Status:** proposed. Dev and owner preview only; the live
build is unaffected either way.

## Why

The ranks preview (`?dev=1&ranks=1&game=1`, `src/app/ranksSwitch.ts`) keeps its own save and event log under
`ageborn.ranks/`. The open-match record (`abandon.ts`, `ageborn.openMatch.v1`) and the replays and open-match record in
`main.tsx` (`previewKv`) still use the plain preview's keys. So a Ranked match left by a reload in the ranks preview is
applied as a Retreat to the plain preview's save on its next open (and the other way round), and both previews share
one replay ring. Only the owner's preview progress is touched, never the live save, but the two saves should not leak
into each other.

## The change

Wrap the two stores in `ranksStorage` on top of the existing chain, the way the Mint and paths previews do. The
switch module must stay out of the live build, so read it behind the literal guard (`devSwitches.ts`):

```ts
// abandon.ts store() and main.tsx previewKv(): after the pathsStorage(...) wrap
const base = pathsStorage(previewStorage(mintStorage(s, ...), drop), pagePaths());
return (import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__) && ranksOnPage ? ranksStorage(base, true) : base;
```

`ranksOnPage` can come from a dynamic import of `./ranksSwitch` at boot (as `services.ts` does), or from a literal-guarded
`new URLSearchParams(location.search)` test of `dev=1&ranks=1`. Check with `diff -r` of `dist/` before and after that the
live build's bytes do not change (they did not for SWITCH-READY's services.ts change).

And in `tools/preview/verifyOwnerPreview.mjs`: add `ranksPreview|ranksSwitch` to `DEV_CHUNKS` and a row
`['?dev=1&ranks=1&game=1', /ranksPreview/, `${PREFIX}ageborn.ranks/`]`.
