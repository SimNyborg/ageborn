/**
 * Level marks manifest entries (P3 phase 1, DESIGN B5 swap point): one `marks.<age>` entry per age that ships a marks
 * kit, whose source is the age's kit sheet (`art/marks/<age>.kit.json`; the HD sheet next to it). The level marks'
 * store reads the source from here (`provider.ts`), so a kit can be swapped like any other visual. These entries are
 * data for the marks only: the atlas adapter never loads them as unit or world sheets (`isMarksSource`).
 */
import type { VisualDef } from '@/contracts/art';
import { MARKS_AGES, marksKitSource } from './levelMarks/store';

const ZERO = { x: 0, y: 0 };

export const MARKS_OVERRIDES: Readonly<Record<string, VisualDef>> = Object.fromEntries(
  MARKS_AGES.map((age): [string, VisualDef] => [
    `marks.${age}`,
    {
      kind: 'atlas',
      source: marksKitSource(age),
      anchors: { feet: ZERO, head: ZERO, muzzle: ZERO, hitCenter: ZERO },
      heightLu: 0,
      team: { kind: 'zones', zones: [] },
      clips: {},
      events: { attack: { impactAt: 0 } },
    },
  ]),
);
