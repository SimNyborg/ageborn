/**
 * No JSX at module scope (MEM follow-up): Preact writes the DOM it renders into the vnode itself, so a vnode built once
 * at module level (a constant, or a map of icons) keeps the first screen that rendered it, with that screen's whole
 * tree, for the rest of the session. Build vnodes inside a function or component instead. Until a lint rule covers
 * this (docs/requests/wp0-module-scope-jsx.md), this scan does, over every .tsx under src wherever Preact renders it
 * (the UI and capsule screens, the app's hosts and entry, the dev pages).
 */
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

/** Every .tsx source under src (tests left out), as text. */
const SOURCES = import.meta.glob(['/src/**/*.tsx', '!**/*.test.tsx', '!**/test/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** `file:line` of every JSX element or fragment outside any function in a file. */
function moduleScopeJsx(file: string, text: string): string[] {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const out: string[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isFunctionLike(n) || ts.isClassStaticBlockDeclaration(n)) return;
    if (ts.isJsxElement(n) || ts.isJsxFragment(n) || ts.isJsxSelfClosingElement(n)) {
      out.push(`${file}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`);
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

describe('module-scope JSX', () => {
  it('scans the Preact code outside src/ui too', () => {
    const files = Object.keys(SOURCES);
    expect(files.length).toBeGreaterThan(100);
    for (const file of [
      '/src/app/main.tsx',
      '/src/app/capsules/CapsuleHost.tsx',
      '/src/app/screens/replay/ReplayScreen.tsx',
      '/src/capsule/CapsuleScreen.tsx',
      '/src/ui/screens/customize/icons.tsx',
    ]) {
      expect(files).toContain(file);
    }
    expect(files.some((f) => f.includes('/test/') || f.endsWith('.test.tsx'))).toBe(false);
  });

  it('no .tsx file builds a vnode outside a function', () => {
    expect(Object.entries(SOURCES).flatMap(([file, text]) => moduleScopeJsx(file, text))).toEqual([]);
  });
});
