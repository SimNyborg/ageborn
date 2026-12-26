/**
 * Item 60: one rule says when the game is upright. The splash's upright state in index.html (the "turn your screen"
 * cover, CSS) and `UPRIGHT_QUERY` (the pause under it, JS) must name the same media query, or a battle could pause
 * without a cover, or run on under one.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { UPRIGHT_QUERY } from '../../src/ui/components/upright';
import { ROOT } from './helpers/source';

describe('the upright rule (item 60)', () => {
  it('index.html shows the cover by the same media query that pauses the game', () => {
    const html = readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(html).toContain(`@media ${UPRIGHT_QUERY} {`);
  });

  it('there is one cover: the old app and screen-host covers are gone', () => {
    const app = readFileSync(path.join(ROOT, 'src/app/ui/AppRoot.tsx'), 'utf8');
    const host = readFileSync(path.join(ROOT, 'src/ui/screens/ScreenHost.tsx'), 'utf8');
    expect(app).not.toMatch(/ab-rotate/);
    expect(host).not.toMatch(/RotateOverlay/);
  });
});
