/**
 * Items 51/52's signature and formation poses (`charge`, `shield_lock`, `spear_set`, `pike_set`, `aim`, ...; the
 * pipeline's POSE_CLIPS) are rendered into a unit's drop-only pose sheets (ART-2: `<slug>.sig<N>.x.json`, out of the
 * extras sheet live battles load) and registered in its manifest entry, so the view can see which poses a unit has
 * (DESIGN A18.17.10; `docs/signatures/art-1.md`). Nothing plays them until a drop ships.
 */
import { describe, expect, it } from 'vitest';
import { MANIFEST } from '../manifest';
import { SKIN_SHEETS } from '../skinSheets.gen';
import { UNIT_SHEETS } from '../unitSheets.gen';
import { POSE_CLIPS } from '../../../art/blender/gen_unit_manifest.mjs';

interface ClipMeta {
  durationMs?: number;
  durationsMs?: number[];
  loop?: boolean;
  sequence?: number[];
  loopFrom?: number;
}
interface SheetJson {
  animations: Record<string, string[]>;
  meta: { ageborn: { clips: Record<string, ClipMeta> } };
}
/** The installed extras and pose sheets (1x), read at test time. */
const X_SHEETS = import.meta.glob<SheetJson>('/public/art/units/*/*.x.json', { eager: true, import: 'default' });
/** A sheet's 1x pose sheets (`<slug>.sig<N>.x.json`) as one: every pose clip's meta, from whichever holds it. */
function poseSheetsOf(age: string, slug: string): SheetJson['meta']['ageborn']['clips'] {
  const out: SheetJson['meta']['ageborn']['clips'] = {};
  for (const [path, x] of Object.entries(X_SHEETS)) if (path.startsWith(`/public/art/units/${age}/${slug}.sig`) && /\.sig\d*\.x\.json$/.test(path)) Object.assign(out, x.meta.ageborn.clips);
  return out;
}

describe('pose clips in the manifest (items 51/52)', () => {
  it('every pose clip of an installed pose sheet is listed in its unit summary and manifest entry with its timing', () => {
    let n = 0;
    for (const s of [...UNIT_SHEETS, ...SKIN_SHEETS]) {
      const clips = poseSheetsOf(s.age, s.slug);
      const poses = Object.keys(clips).filter((c) => POSE_CLIPS.includes(c));
      for (const name of poses) {
        const meta = clips[name];
        // (a pose that shoots, the Firing Line's kneeling shot of drop 2, also carries its impact and aim data, as every
        // shot clip does: tests/integrity/aimData.test.ts checks those)
        const got = s.clips[name];
        const shot = Object.fromEntries((['impactAt', 'aimDeg', 'release'] as const).filter((k) => got?.[k] !== undefined).map((k) => [k, got?.[k]]));
        expect(got, `${s.slug} ${name}`).toEqual({ durationMs: meta?.durationMs, loop: meta?.loop === true, ...shot, pose: true, sheet: got?.sheet });
        expect(got?.sheet, `${s.slug} ${name}`).toMatch(/^sig\d*$/);
        if (got?.aimDeg !== undefined || got?.release !== undefined) expect(name, `${s.slug} ${name}: aim data on a pose that does not shoot`).toBe('kneel_shot');
        const def = MANIFEST[s.visualId];
        expect(def?.clips[name], `${s.visualId} ${name}`).toEqual({ kind: 'atlas', ref: name, durationMs: meta?.durationMs, loop: meta?.loop === true });
        n++;
      }
      // a summary never flags a clip the sheets do not hold as a pose
      for (const [name, c] of Object.entries(s.clips)) if (c.pose) expect(poses, `${s.slug} ${name}`).toContain(name);
    }
    expect(n).toBeGreaterThan(0);
  });

  it('a pose with a lock before its loop (`loopFrom`) loops a whole held part that starts on a real step', () => {
    for (const [path, x] of Object.entries(X_SHEETS)) {
      for (const [name, c] of Object.entries(x.meta.ageborn.clips)) {
        if (!POSE_CLIPS.includes(name) || c.loopFrom === undefined) continue;
        const steps = c.durationsMs ?? [];
        expect(c.loop, `${path} ${name}`).toBe(true);
        expect(Number.isInteger(c.loopFrom) && c.loopFrom > 0 && c.loopFrom < steps.length - 1, `${path} ${name} loopFrom ${c.loopFrom}`).toBe(true);
        expect(x.animations[name]?.length, `${path} ${name}`).toBe(steps.length);
      }
    }
  });
});
