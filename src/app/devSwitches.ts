/**
 * The owner preview (docs/decisions.md, "Owner preview"): a second build of the release candidate, served at
 * `/ageborn/preview/` next to the live game, where the dev URL switches (`sigSwitch.ts`, `mintSwitch.ts`,
 * `pathsSwitch.ts` and the dev pages that read them) work as they do in a dev build, so the owner can try finished
 * features on a phone before they ship.
 *
 * `npx vite build --mode preview` builds it: `vite.config.ts` defines `__AGEBORN_OWNER_PREVIEW__` as `true` there and as
 * `false` in every other build, the dev server and the tests, so in the live build `OWNER_PREVIEW` is the constant
 * `false`, every branch behind it is dropped from the bundle, and the live build's output does not change.
 *
 * Read `DEV_SWITCHES` (a constant, never a function call: the bundler inlines constants across modules but keeps
 * calls). Where a dynamic import hangs off the test, write `import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__` in place
 * instead: the bundler decides which chunks exist before it inlines constants across modules, so only literals in the
 * same expression keep a dev-only chunk (`sigPreview.ts`, `mintPreview.ts`, `pathsPreview.ts`) out of the live build.
 */

/** True only in the owner preview build (`--mode preview`). */
export const OWNER_PREVIEW: boolean = __AGEBORN_OWNER_PREVIEW__;

/** Do the dev URL switches work in this build? A dev build (the Vite dev server) or the owner preview. */
export const DEV_SWITCHES: boolean = import.meta.env.DEV || OWNER_PREVIEW;
