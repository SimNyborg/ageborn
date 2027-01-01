/**
 * No top-level `await` in `src` (POLISH-PERF, the D14 review's nit 3): one module with a top-level `await`, a dev page
 * included, turns Rolldown's chunk merging off for the whole build, which put about 12 kB gzip back on the eager JS
 * (more than D14 took off). Await inside a function instead (dev pages: in their effect or a `ready` promise).
 */
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { isTestFile, parse, rel, SRC, walk } from './helpers/source';

/** The top-level awaits of a file (`await x`, `for await`), not counting those inside functions. */
function topLevelAwaits(sf: ts.SourceFile): number[] {
  const lines: number[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isFunctionLike(n) || ts.isClassStaticBlockDeclaration(n)) return;
    if (ts.isAwaitExpression(n) || (ts.isForOfStatement(n) && n.awaitModifier)) lines.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1);
    ts.forEachChild(n, visit);
  };
  ts.forEachChild(sf, visit);
  return lines;
}

describe('no top-level await', () => {
  it('finds one where there is one, and none inside functions', () => {
    const sf = (code: string): ts.SourceFile => ts.createSourceFile('x.ts', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    expect(topLevelAwaits(sf('const a = await f();\nfor await (const x of y) g(x);'))).toEqual([1, 2]);
    expect(topLevelAwaits(sf('async function f() { await g(); }\nconst h = async () => { for await (const x of y) x; };\nclass C { async m() { await 1; } }'))).toEqual([]);
  });

  it('holds for every module the build can bundle (src, tests aside: Vitest runs those, not Rolldown)', () => {
    const found = walk(SRC)
      .filter((f) => !isTestFile(f))
      .flatMap((f) => topLevelAwaits(parse(f)).map((line) => `${rel(f)}:${line}`));
    expect(found).toEqual([]);
    // Parsing all of src takes about 3 s alone and far more on a busy runner; the 5 s default would flake.
  }, 30_000);
});
