/**
 * Vitest setup (R4 follow-up D14; drop 3's view since the R5 review): code that a production build loads with a dynamic import behind its switch is
 * loaded up front here, so every unit test meets it exactly as the app does once the switch is on (the app loads it
 * before the first screen; `src/app/lazyPacks.ts`). The packs' own tests check the lazy path itself.
 */
import { loadDrop3View } from '@/app/lazyPacks';
import { loadFounderUi } from '@/ui/screens/founder/lazy';

await Promise.all([loadDrop3View(), loadFounderUi()]);
