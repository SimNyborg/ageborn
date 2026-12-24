/**
 * Every troop a battle tray can hold shows its name, or its short tray name, in the tightest tray on every screen from
 * 800 x 360 up and on every notched iPhone in landscape (REVIEW job 10, S2: the tray is all names or none, and one name
 * that could not fit switched every name off, so a deck became a row of nameless heads; Track POLISH jobs 9 and 10).
 * The test walks every troop of every age and size class through the tray's own fitter (`nameFit.ts`: two lines
 * between words, an even shrink to the 11 px floor, one hyphen, never squeezed) with the shipped text face's real
 * widths, so no deck can switch the names off.
 *
 * The name boxes are hud.spec's tightest tray (seven troops, both powers and the Fort button), measured in Chromium:
 * 73 px at 1280 x 720 from 12 px; 43 px at 844 x 390 and 844 x 340 and 40 px at 800 x 360 from the 11 px floor; with a
 * notched iPhone's safe-area insets (the tray's sides keep 14 px there) 40 px at 812 x 375 (iPhone X to 11 Pro, 12 and
 * 13 mini), 41 at 844 x 390 (iPhone 12 to 14), 42 at 852 x 393 (iPhone 14 Pro to 16), 45 or more on the larger ones.
 * Every name is fitted to 39 px, a pixel under the smallest box, so a pixel of layout or font rendering on another
 * engine cannot switch them off; hud.spec checks the boxes stay at 39 px or more and that the names show. The face's
 * widths come from `fixtures/ageborn-text-700.metrics.json` (`tools/fonts/face_metrics.py`; within 0.3 px of Chrome's
 * canvas, erring wide); the tray's names are weight 800, which the face's 700 file draws.
 */
import { describe, expect, it } from 'vitest';
import { content } from '@/content';
import { i18n } from '@/i18n';
import { fitTrayName, trayNames, trayNamesHidden, type MeasureText } from '../nameFit';
import metrics from './fixtures/ageborn-text-700.metrics.json';

const FACE = new URL('../../../../public/fonts/ageborn-text-700.woff2', import.meta.url);
/** Node's modules without Node's types in the app's tsconfig (as `src/visuals/test/worldHd.test.ts` does). */
const nodeMod = async <T>(name: string): Promise<T> => (await import(/* @vite-ignore */ ['node', name].join(':'))) as T;
const advance: Record<string, number> = metrics.advance;
const kern: Record<string, number> = metrics.kern;

const measure: MeasureText = (text, px) => {
  let units = 0;
  for (let i = 0; i < text.length; i++) {
    const a = advance[text[i]!];
    if (a === undefined) throw new Error(`no width for ${JSON.stringify(text[i])} in "${text}"`);
    units += a + (kern[text.slice(i, i + 2)] ?? 0);
  }
  return (units * px) / metrics.unitsPerEm;
};

const t = (key: string): string => i18n.t(key);
const troops = Object.values(content.units).filter((u) => !u.hidden && !u.summon && !u.levy && !u.fort);
const SIZES = [
  { vp: 'the fitted floor, a pixel under the smallest box', avail: 39, base: 11 },
  { vp: '812 x 375 on a notched iPhone, and 800 x 360', avail: 40, base: 11 },
  { vp: '844 x 390 on a notched iPhone', avail: 41, base: 11 },
  { vp: '852 x 393 on a notched iPhone', avail: 42, base: 11 },
  { vp: '844 x 390', avail: 43, base: 11 },
  { vp: '1280 x 720', avail: 73, base: 12 },
] as const;
/** The fitted floor: a short name is for a name that cannot fit it. */
const TIGHT = SIZES[0];

describe("the battle tray's names (REVIEW job 10)", () => {
  it('measures with the shipped text face', async () => {
    const fs = await nodeMod<{ readFileSync(path: URL): Uint8Array }>('fs');
    const crypto = await nodeMod<{ createHash(alg: string): { update(b: Uint8Array): { digest(enc: string): string } } }>('crypto');
    const sha = crypto.createHash('sha256').update(fs.readFileSync(FACE)).digest('hex');
    expect(sha, 'the face changed: regenerate the metrics with tools/fonts/face_metrics.py').toBe(metrics.sha256);
  });

  it('walks every troop of every age and size class', () => {
    expect(new Set(troops.map((u) => u.age))).toEqual(new Set(content.order.ages));
    expect(new Set(troops.map((u) => u.size))).toEqual(new Set(Object.values(content.units).map((u) => u.size)));
    expect(troops.length).toBeGreaterThan(150);
  });

  for (const s of SIZES) {
    it(`fits every troop's tray name in a ${s.avail} px box (${s.vp}), so no deck turns the names off`, () => {
      expect(trayNamesHidden(troops, t, measure, s.avail, s.base)).toEqual([]);
    });
  }

  it("gives a short tray name only to a name that cannot fit the fitted floor, and makes it of the name's own words", () => {
    const shortOnes = troops.map((u) => [u, trayNames(t, u)] as const).filter(([, names]) => names[1] !== null);
    expect(shortOnes.length).toBeGreaterThan(0);
    for (const [u, [full, short]] of shortOnes) {
      // dead copy: a short name the tray would never draw
      expect(fitTrayName([full, null], measure, TIGHT.avail, TIGHT.base).hidden, `${u.id}: "${full}" fits, so "${short}" never shows`).toBe(true);
      // recognisably the same card: shorter, every word a word of the name or the start of one ("Elk Chief")
      expect(short!.length, u.id).toBeLessThan(full.length);
      const words = full.split(' ');
      for (const w of short!.split(' ')) expect(words.some((fw) => fw.startsWith(w)), `${u.id}: "${w}" is not from "${full}"`).toBe(true);
    }
  });

  it('never gives a card the name another card of its age goes by (a deck is one age)', () => {
    const byAge = new Map<string, Map<string, string>>();
    for (const u of troops) {
      const seen = byAge.get(u.age) ?? new Map<string, string>();
      byAge.set(u.age, seen);
      for (const label of new Set(trayNames(t, u).filter((x): x is string => x !== null))) {
        expect(seen.get(label), `${u.id}: "${label}" is also ${seen.get(label)}'s`).toBeUndefined();
        seen.set(label, u.id);
      }
    }
  });

  it('keeps every tray name to letters a player reads as a name (no abbreviations or dots)', () => {
    for (const u of troops) {
      const short = trayNames(t, u)[1];
      if (short) expect(short, u.id).toMatch(/^[A-Z][A-Za-z]+( [A-Z][A-Za-z]+)*$/);
    }
  });
});
