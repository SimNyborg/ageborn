**Done (ITEM61-WRAP, 2026-12-28):** `shellTabs` passes `wins: unlockWins(save)`; the next locked tab reads "1/2 wins" (unit test in `warPathModel.test.ts`).

# Request (item 61 P2 → the orchestrator, or whoever owns `src/ui/screens/warPath/shell.ts`): wins on the next locked tab

**From:** cloud builder ITEM61-P2, 2026-12-27. **To:** the owner of `src/ui/screens/warPath/shell.ts` (no item 61 package owns it).

Item 61 asks the next locked tab to show the player's progress, "2/4 wins", instead of a bare "4 wins" (plan P2, `ui.lock.winsProgress`). `TabBar` (`src/ui/components/Nav.tsx`, P2's file) now takes an optional `wins` on each `NavTab` and shows `{n}/{max} wins` on the tab marked `showLevel`; without `wins` it keeps the old "4 wins". A tap on a locked tab still says "Unlocks at 4 wins". Unit test: `src/ui/components/test/foundations.test.tsx` ("shows the wins so far on the next locked tab").

## Please change (one import and one line in `shellTabs`)

```ts
import { unlockWins } from '../model/warPath';
…
    return {
      id,
      hidden: !any,
      lockedUntil,
      showLevel: lockedUntil !== null && lockedUntil === next,
      wins: unlockWins(save),
      badge: badges[id] ?? null,
    };
```

`unlockWins(save)` is the count the locks already use (`max(beaten War Path levels, wins)`), so the tag and the lock can never disagree. `TabBar` clamps `n` to `max`.

## Check

`npx vitest run src/ui/components/test src/ui/screens/test/warPathModel.test.ts`, then the `home-unlock` gallery screen at 844x390: the next tab reads "1/2 wins" (or the numbers of the save).
