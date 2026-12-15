/**
 * Items 51/52's signature and formation poses (`art/blender/ageborn_art/pipeline.py` POSE_CLIPS) are rendered with
 * their unit into its extras sheet, and nothing plays them until those items ship. The visuals test that checks what an
 * extras sheet may hold (`src/visuals/test/unitSheets.test.ts`) and the manifest generator
 * (`art/blender/gen_unit_manifest.mjs`, which registers them in the unit's manifest entry) list the same names; this
 * keeps the three lists equal, so a pose added to the pipeline cannot slip past those checks or go unregistered.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from './helpers/source';

const read = (rel: string): string => readFileSync(path.join(ROOT, rel), 'utf8');
/** The quoted names inside the first match of `re`'s group 1, sorted. */
const names = (src: string, re: RegExp): string[] =>
  [...(re.exec(src)?.[1] ?? '').matchAll(/["']([a-z_]+)["']/g)].map((m) => m[1] as string).sort();

describe('pose clips (items 51/52)', () => {
  it("the visuals test's POSE_CLIPS list is the pipeline's", () => {
    const py = names(read('art/blender/ageborn_art/pipeline.py'), /^POSE_CLIPS\s*=\s*\(([^)]*)\)/m);
    const ts = names(read('src/visuals/test/unitSheets.test.ts'), /const POSE_CLIPS = \[([^\]]*)\]/);
    expect(py.length).toBeGreaterThan(0);
    expect(ts).toEqual(py);
  });

  it("the manifest generator's POSE_CLIPS list is the pipeline's", () => {
    // gen_unit_manifest.mjs lists the pose clips of an extras sheet in the unit's summary (and so its manifest entry)
    const py = names(read('art/blender/ageborn_art/pipeline.py'), /^POSE_CLIPS\s*=\s*\(([^)]*)\)/m);
    const gen = names(read('art/blender/gen_unit_manifest.mjs'), /export const POSE_CLIPS = \[([^\]]*)\]/);
    expect(gen).toEqual(py);
  });
});
