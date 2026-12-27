import { describe, expect, it } from 'vitest';
import { type ChunkFacts, installFirstProblems, staticImportOrder } from './installFirst';

const ROOT = '/repo/';
const RUNTIME = 'assets/rolldown-runtime-a.js';
const INSTALL = 'assets/ownerPreviewStorage-b.js';
const GAME = 'assets/i18n-c.js';

const runtime: ChunkFacts = { fileName: RUNTIME, isEntry: false, imports: [], moduleIds: ['\0rolldown/runtime.js'], code: 'var e=Object.create;export{e as n};' };
const install: ChunkFacts = {
  fileName: INSTALL,
  isEntry: false,
  imports: [],
  moduleIds: [`${ROOT}src/i18n/preview.en.json`, `${ROOT}src/app/ownerPreviewStorage.ts`],
  code: 'var e={preview:{}};export{e as t};',
};
const game: ChunkFacts = {
  fileName: GAME,
  isEntry: false,
  imports: [RUNTIME],
  moduleIds: [`${ROOT}src/i18n/index.ts`],
  code: 'import{n as e}from"./rolldown-runtime-a.js";localStorage.setItem(`x`,`1`);',
};
const entry = (imports: string[], code: string): ChunkFacts => ({ fileName: 'assets/index-d.js', isEntry: true, imports, moduleIds: [`${ROOT}src/app/main.tsx`], code });

const GOOD = entry(
  [RUNTIME, INSTALL, GAME],
  'const __vite__mapDeps=["assets/page-x.js"];import{n as e}from"./rolldown-runtime-a.js";import"./ownerPreviewStorage-b.js";' +
    'import{t}from"./i18n-c.js";const p=()=>import("./page-x.js");',
);

describe('the owner preview run-order guard', () => {
  it('passes when the entry imports only the runtime before the install chunk', () => {
    expect(installFirstProblems([runtime, install, game, GOOD])).toEqual([]);
  });

  it('fails when the install is folded into the entry chunk (the merge that moved it)', () => {
    const folded = { ...entry([RUNTIME, GAME], 'import"./rolldown-runtime-a.js";import"./i18n-c.js";'), moduleIds: [`${ROOT}src/app/main.tsx`, `${ROOT}src/app/ownerPreviewStorage.ts`] };
    const p = installFirstProblems([runtime, game, folded]);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/in the entry chunk/);
  });

  it('fails when a chunk of game code runs before the install chunk', () => {
    const late = entry([RUNTIME, INSTALL, GAME], 'import"./rolldown-runtime-a.js";import"./i18n-c.js";import"./ownerPreviewStorage-b.js";');
    expect(installFirstProblems([runtime, install, game, late])).toEqual([`${GAME} runs before the install chunk ${INSTALL}`]);
  });

  it('fails when a runtime-looking chunk before the install imports something', () => {
    const busyRuntime = { ...runtime, imports: [GAME] };
    expect(installFirstProblems([busyRuntime, install, game, GOOD])).toEqual([`${RUNTIME} runs before the install chunk ${INSTALL}`]);
  });

  it('fails when the install chunk imports anything or holds another module', () => {
    const importing = { ...install, imports: [GAME] };
    expect(installFirstProblems([runtime, importing, game, GOOD])).toEqual([`the install chunk ${INSTALL} imports ${GAME}`]);
    const crowded = { ...install, moduleIds: [...install.moduleIds, `${ROOT}src/save/defaults.ts`] };
    expect(installFirstProblems([runtime, crowded, game, GOOD])).toEqual([`the install chunk ${INSTALL} also holds ${ROOT}src/save/defaults.ts`]);
  });

  it('fails when the entry does not import the install chunk, or the install is missing', () => {
    const without = entry([RUNTIME, GAME], 'import"./rolldown-runtime-a.js";import"./i18n-c.js";');
    expect(installFirstProblems([runtime, install, game, without])[0]).toMatch(/does not import the install chunk/);
    expect(installFirstProblems([runtime, game, without])[0]).toMatch(/found 0/);
  });

  it('fails when the import statements it reads do not match the bundler list', () => {
    const odd = entry([RUNTIME, INSTALL, GAME], 'import"./rolldown-runtime-a.js";import"./ownerPreviewStorage-b.js";');
    expect(installFirstProblems([runtime, install, game, odd])[0]).toMatch(/do not match/);
  });

  it('reads static imports in code order and skips dynamic ones', () => {
    const code =
      'import{a as b}from"./one.js";import"./two.js";import * as ns from "../three.js";import def, {x} from \'./four.js\';' +
      'const l=()=>import("./lazy.js");x.import("./no.js");';
    expect(staticImportOrder(code)).toEqual(['./one.js', './two.js', '../three.js', './four.js']);
  });
});
