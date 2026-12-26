/**
 * The owner preview's run-order guard (docs/decisions.md, "Owner preview, run order"). The preview's storage views
 * (`src/app/ownerPreviewStorage.ts`) keep the live save safe only if they are in place before any other module of the
 * game runs: a module that read or wrote storage while it loaded, or kept a reference to `localStorage`, would reach
 * the owner's live save. Where the install lands in the bundle is up to the bundler, and a merge has already moved it
 * once (into the body of the entry chunk, after 53 chunks of game code). So `vite.config.ts` gives the install a chunk
 * of its own in the preview build, and this guard fails the preview build unless the result holds:
 *
 * - one chunk holds the install, with only the install and its string table in it, and it imports nothing;
 * - the entry chunk imports it, and every chunk it imports before it is a bundler runtime chunk (only the bundler's
 *   own virtual helpers, importing nothing), so nothing of the game runs first.
 *
 * ES modules run their imports in the order the import statements stand in the code, so the order is read from the
 * entry chunk's code, and checked against the bundler's own list of its imports. A failed preview build only leaves
 * the preview out of the deploy (`.github/workflows/pages.yml`); the live build never runs this.
 */
import type { Plugin } from 'vite';

/** The install module and the one module it may share its chunk with, as paths ending the module id. */
export const INSTALL_MODULE = 'src/app/ownerPreviewStorage.ts';
export const INSTALL_STRINGS = 'src/i18n/preview.en.json';

/** The part of an output chunk the guard reads. */
export interface ChunkFacts {
  fileName: string;
  isEntry: boolean;
  imports: readonly string[];
  moduleIds: readonly string[];
  code: string;
}

const norm = (id: string): string => id.replace(/\\/g, '/');
const isModule = (id: string, path: string): boolean => norm(id).endsWith(`/${path}`);
/** A bundler helper: a virtual module (its id starts with a NUL), never game code. */
const isVirtual = (id: string): boolean => id.startsWith('\0');
/** A list for a message, cut after a few names. */
const few = (names: readonly string[]): string => (names.length > 4 ? `${names.slice(0, 4).join(', ')} and ${names.length - 4} more` : names.join(', '));

/**
 * The relative specifiers of a chunk's static imports, in the order they stand in the code. Dynamic `import(...)`
 * calls do not run at load and are skipped. Matches the bundler's output form (`import{a as b}from"./x.js"`,
 * `import"./x.js"`, `import * as x from "./x.js"`).
 */
export function staticImportOrder(code: string): string[] {
  const out: string[] = [];
  const re = /(?<![\w$.])import\s*(?:(?:[\w$]+\s*,?\s*)?(?:\{[^}]*\}|\*\s*as\s+[\w$]+)?\s*from\s*)?(["'`])(\.{1,2}\/[^"'`]+)\1/g;
  for (let m = re.exec(code); m !== null; m = re.exec(code)) out.push(m[2] ?? '');
  return out;
}

/** Resolves a relative specifier against the importing chunk's file name, as the bundle names chunks. */
function resolveFrom(fileName: string, spec: string): string {
  const parts = norm(fileName).split('/').slice(0, -1);
  for (const p of spec.split('/')) {
    if (p === '.' || p === '') continue;
    if (p === '..') parts.pop();
    else parts.push(p);
  }
  return parts.join('/');
}

/** What is wrong with the bundle's run order (empty when the install runs first). */
export function installFirstProblems(chunks: readonly ChunkFacts[]): string[] {
  const problems: string[] = [];
  const byName = new Map(chunks.map((c) => [c.fileName, c]));
  const holders = chunks.filter((c) => c.moduleIds.some((id) => isModule(id, INSTALL_MODULE)));
  const install = holders[0];
  if (install === undefined || holders.length !== 1) return [`expected one chunk with ${INSTALL_MODULE}, found ${holders.length}`];
  if (install.isEntry) return [`${INSTALL_MODULE} is in the entry chunk ${install.fileName}, after everything that chunk imports, not in a chunk of its own`];
  const extra = install.moduleIds.filter((id) => !isModule(id, INSTALL_MODULE) && !isModule(id, INSTALL_STRINGS));
  if (extra.length > 0) problems.push(`the install chunk ${install.fileName} also holds ${few(extra.map(norm))}`);
  if (install.imports.length > 0) problems.push(`the install chunk ${install.fileName} imports ${few(install.imports)}`);

  const entries = chunks.filter((c) => c.isEntry);
  const entry = entries[0];
  if (entry === undefined || entries.length !== 1) return [...problems, `expected one entry chunk, found ${entries.length}`];
  const order = staticImportOrder(entry.code).map((s) => resolveFrom(entry.fileName, s));
  const listed = [...entry.imports].sort();
  if (JSON.stringify([...new Set(order)].sort()) !== JSON.stringify(listed)) {
    problems.push(`the entry chunk's import statements (${few(order)}) do not match the bundler's list (${few(listed)})`);
    return problems;
  }
  const at = order.indexOf(install.fileName);
  if (at < 0) return [...problems, `the entry chunk ${entry.fileName} does not import the install chunk ${install.fileName}`];
  for (const name of order.slice(0, at)) {
    const c = byName.get(name);
    const runtime = c !== undefined && c.imports.length === 0 && c.moduleIds.length > 0 && c.moduleIds.every(isVirtual);
    if (!runtime) problems.push(`${name} runs before the install chunk ${install.fileName}`);
  }
  return problems;
}

/** The preview build's plugin: fails the build when {@link installFirstProblems} finds anything. */
export function installFirstGuard(): Plugin {
  return {
    name: 'ageborn-preview-install-first',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const chunks: ChunkFacts[] = [];
      for (const o of Object.values(bundle)) {
        if (o.type === 'chunk') chunks.push({ fileName: o.fileName, isEntry: o.isEntry, imports: o.imports, moduleIds: o.moduleIds, code: o.code });
      }
      const problems = installFirstProblems(chunks);
      if (problems.length > 0) this.error(`owner preview: the storage install does not run first.\n- ${problems.join('\n- ')}`);
    },
  };
}
