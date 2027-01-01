/**
 * Level marks are measured on the frames they ride (P3 phase 1; p3-marks round 4, N2). The probe measures every mark
 * spot on the unit's rendered frames, so a re-render that moves the body (a new idle, hit or die) leaves the old
 * marks floating unless they are measured again. Every entry in `public/art/marks/<age>.json` carries `sheet`, the
 * hash `art/blender/ageborn_art/levelmarks.py` (`sheet_hash`) took of the installed sheets when it measured them:
 * sha256 over the bytes of `<slug>.json`, `<slug>.x.json` when present, then the 1x pose sheets `<slug>.sig*.x.json`
 * sorted by file name (motion-b45 R5 N1: the probe measures the pose clips too), first 16 hex digits. A changed sheet
 * whose marks were not measured again fails here; the fix is `anchors_only.py --units <slug> --marks` (a render's
 * install does it already).
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MARKS = path.join(ROOT, 'public/art/marks');
const UNITS = path.join(ROOT, 'public/art/units');

interface Bundle { v: number; units: Record<string, { sheet?: unknown }> }

const ages = fs
  .readdirSync(MARKS)
  .filter((f: string) => /^[a-z]+\.json$/.test(f))
  .map((f: string) => f.slice(0, -'.json'.length))
  .sort();

/** The 1x pose sheets of a unit, sorted by file name (code-point order, as `levelmarks.sheet_files` sorts). */
function poseSheets(dir: string, slug: string): string[] {
  const esc = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^${esc}\\.sig[0-9]*\\.x\\.json$`);
  return fs
    .readdirSync(dir)
    .filter((n: string) => re.test(n))
    .sort((a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0));
}

/** Mirrors `levelmarks.sheet_hash`; `read` lets the self-test hash a mutated copy without touching the tree. */
function sheetHash(
  age: string,
  slug: string,
  read: (file: string) => Buffer = (file) => fs.readFileSync(file),
): string | null {
  const dir = path.join(UNITS, age);
  const core = path.join(dir, `${slug}.json`);
  if (!fs.existsSync(core)) return null;
  const h = createHash('sha256');
  h.update(read(core));
  const extras = path.join(dir, `${slug}.x.json`);
  if (fs.existsSync(extras)) h.update(read(extras));
  for (const n of poseSheets(dir, slug)) h.update(read(path.join(dir, n)));
  return h.digest('hex').slice(0, 16);
}

describe('level marks bundles are measured on the installed sheets', () => {
  it('finds the eight ages', () => {
    expect(ages).toEqual(['bronze', 'cosmic', 'future', 'gunpowder', 'industrial', 'medieval', 'modern', 'stone']);
  });

  for (const age of ages) {
    it(`${age}: every entry's sheet hash matches its unit's installed sheet`, () => {
      const bundle = JSON.parse(fs.readFileSync(path.join(MARKS, `${age}.json`), 'utf8')) as Bundle;
      const stale: string[] = [];
      for (const [slug, e] of Object.entries(bundle.units)) {
        const now = sheetHash(age, slug);
        if (now === null) stale.push(`${slug}: no installed sheet`);
        else if (typeof e.sheet !== 'string') stale.push(`${slug}: no sheet hash (measure it again)`);
        else if (e.sheet !== now) stale.push(`${slug}: sheet changed since its marks were measured (${e.sheet} -> ${now})`);
      }
      expect(stale).toEqual([]);
    });
  }

  it('a pose sheet change makes the hash stale (N1)', () => {
    const age = 'cosmic';
    const slug = 'void_skimmer';
    const pose = path.join(UNITS, age, `${slug}.sig3.x.json`);
    expect(fs.existsSync(pose)).toBe(true);
    const bundle = JSON.parse(fs.readFileSync(path.join(MARKS, `${age}.json`), 'utf8')) as Bundle;
    expect(bundle.units[slug]?.sheet).toBe(sheetHash(age, slug));
    const mutated = (file: string): Buffer => {
      const b = fs.readFileSync(file);
      if (file !== pose) return b;
      const j = JSON.parse(b.toString('utf8')) as { frames?: Record<string, { frame: { x: number } }> };
      const first = Object.values(j.frames ?? {})[0];
      expect(first).toBeDefined();
      if (first) first.frame.x += 1;
      return Buffer.from(JSON.stringify(j));
    };
    expect(sheetHash(age, slug, mutated)).not.toBe(bundle.units[slug]?.sheet);
  });
});
