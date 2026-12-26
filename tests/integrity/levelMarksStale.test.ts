/**
 * Level marks are measured on the frames they ride (P3 phase 1; p3-marks round 4, N2). The probe measures every mark
 * spot on the unit's rendered frames, so a re-render that moves the body (a new idle, hit or die) leaves the old
 * marks floating unless they are measured again. Every entry in `public/art/marks/<age>.json` carries `sheet`, the
 * hash `art/blender/ageborn_art/levelmarks.py` (`sheet_hash`) took of the installed sheet when it measured it: sha256
 * over the bytes of `<slug>.json` and, when present, `<slug>.x.json`, first 16 hex digits. A changed sheet whose marks
 * were not measured again fails here; the fix is `anchors_only.py --units <slug> --marks` (a render's install does it
 * already).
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

function sheetHash(age: string, slug: string): string | null {
  const core = path.join(UNITS, age, `${slug}.json`);
  if (!fs.existsSync(core)) return null;
  const h = createHash('sha256');
  h.update(fs.readFileSync(core));
  const extras = path.join(UNITS, age, `${slug}.x.json`);
  if (fs.existsSync(extras)) h.update(fs.readFileSync(extras));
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
});
