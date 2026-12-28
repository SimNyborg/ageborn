import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Unit, integrity and benchmark tests run in Node. Playwright specs (tests/e2e) are excluded. */
export default defineConfig({
  // the owner preview's build flag (vite.config.ts, src/app/devSwitches.ts): the tests run as the live game does
  define: { __AGEBORN_OWNER_PREVIEW__: 'false' },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}', 'tools/**/*.test.ts'],
    exclude: ['node_modules/**', 'dist/**', 'tests/e2e/**'],
    // Many sim and AI tests play whole matches. On a loaded CI runner a 1-3 s test can pass 5 s (the default), which
    // turned CI red on 9df68050 and 4acc4b59 with no code fault. 30 s still catches a real hang; the long batch
    // tests keep their own explicit timeouts.
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // switched-off code a build loads lazily (R4 follow-up D14), loaded up front for the tests
    setupFiles: ['tests/setup/lazyPacks.ts'],
    benchmark: {
      include: ['src/**/*.bench.ts', 'tests/**/*.bench.ts'],
      exclude: ['node_modules/**', 'tests/e2e/**'],
    },
  },
});
