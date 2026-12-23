/**
 * The copy lint (owner queue item 55, batch Q1; `docs/copy-guide.md`; the audit's section 4,
 * `docs/design-history/item55-ai-tells-audit.md`): every English string is checked for the tells a reader notices
 * first.
 *
 * - no em dash (U+2014);
 * - none of the copy guide's banned words, and "epic" and "legendary" only as the rarities;
 * - no chatbot residue, placeholders or raw keys;
 * - no model sentence shapes ("not just X, it's Y", "whether you're A or B");
 * - "!" only at a peak (Victory, a Legendary, NEW, the hit words, chat and emotes, a new age, the Generals' lines);
 * - one spelling of the armor family, the game's "Armored" tag's (REVIEW job 8: "Overtime Armour" beside "armored");
 * - every age named "<Name> Age", its short forms the same name without "Age" (REVIEW job 8: "Muskets");
 * - at most one card name with a "Star" and one with a "Void" stem per age;
 * - no two cards of different ages share a description (T-C2). Today's pairs sit in an allowlist that may only
 *   shrink: a pair that is fixed must leave it, and a new pair fails. The signature drops will empty it.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { SRC } from './helpers/source';

const I18N = path.join(SRC, 'i18n');

function flatten(value: unknown, prefix: string, out: Map<string, string>): void {
  if (typeof value === 'string') out.set(prefix, value);
  else if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  }
}

/** Every English string, by key. */
const EN = new Map<string, string>();
for (const f of readdirSync(I18N).filter((n) => n.endsWith('.en.json'))) {
  flatten(JSON.parse(readFileSync(path.join(I18N, f), 'utf8')), '', EN);
}
const entries = [...EN.entries()];

const BANNED = /\b(unleash\w*|elevate\w*|embark\w*|ultimate\w*|forge your|testament|realms?|tapestry|delve\w*|immers\w*|seamless\w*|vital role)\b/i;
/** The rarity words are fine; as adjectives they are not ("an epic battle"). */
const RARITY_ADJECTIVE = /\b(epic|legendary)\b/;
/** Keys that may use a rarity word as an adjective: a chat line punning on the rarity. */
const RARITY_PUN = new Set(['cosmetic.quote.legendary.text']);
const RESIDUE = /\b(as an ai|certainly|i'?m sorry|i apologi[sz]e|lorem ipsum|todo|fixme|tbd)\b|\{\{|\}\}|\bundefined\b|\bNaN\b|\[object /i;
const KEY_SHAPE = /^[a-z][\w-]*(\.[\w-]+){2,}$/;
const SHAPES = /\bnot just\b[^.]*\b(it'?s|but)\b|\bwhether you'?re\b/i;

/** Where "!" belongs (the copy guide, "Wording"): peaks, chat and the comic words; never a routine toast or hint. */
const PEAKS = [
  'chat.',
  'cosmetic.quote.',
  'cosmetic.emote.',
  'moment.word.',
  'capsule.strike.',
  'capsule.newBang',
  'capsule.foilUnlocked',
  'general.',
  'narrator.',
  'hud.banner.',
  'hud.ageReached',
  'hud.evolveReady',
  'tutorial.m1.evolve',
  'tutorial.m1.future',
  'tutorial.hint.heaviesStopInfantry',
  'tutorial.upgrade.done',
  'app.fight',
  'app.victory',
  'app.reward.arena',
  'ui.result.codexUp',
  'ui.result.newArena',
  'ui.parents.noChat',
  'cosmetic.flagAtlas.worldDone',
  'warPath.ui.regionDone',
];

/** Today's pairs of cards of different ages with one description (ids sorted, `a=b`); fix one and delete its row. */
const SHARED_DESCRIPTIONS_ALLOWED = ['field_surgeon=friar'];

describe('copy lint (item 55 Q1)', () => {
  it('has no em dash', () => {
    expect(entries.filter(([, s]) => s.includes('\u2014')).map(([k]) => k)).toEqual([]);
  });

  it('uses none of the banned words, and "epic" and "legendary" only as the rarities', () => {
    expect(entries.filter(([, s]) => BANNED.test(s)).map(([k, s]) => `${k}: ${s}`)).toEqual([]);
    expect(entries.filter(([k, s]) => RARITY_ADJECTIVE.test(s) && !RARITY_PUN.has(k)).map(([k, s]) => `${k}: ${s}`)).toEqual([]);
  });

  it('carries no chatbot residue, placeholders or raw keys', () => {
    expect(entries.filter(([, s]) => RESIDUE.test(s) || KEY_SHAPE.test(s)).map(([k, s]) => `${k}: ${s}`)).toEqual([]);
  });

  it('has no model sentence shapes', () => {
    expect(entries.filter(([, s]) => SHAPES.test(s)).map(([k, s]) => `${k}: ${s}`)).toEqual([]);
  });

  it('spells the armor family one way, as the game\'s "Armored" tag does', () => {
    expect(entries.filter(([, s]) => /\barmou?r/i.test(s) && /armou/i.test(s)).map(([k, s]) => `${k}: ${s}`)).toEqual([]);
  });

  it('keeps "!" for the peaks', () => {
    const peak = (k: string): boolean => PEAKS.some((p) => (p.endsWith('.') ? k.startsWith(p) : k === p || k.startsWith(`${p}.`)));
    const loud = entries.filter(([k, s]) => s.includes('!') && !peak(k));
    expect(loud.map(([k, s]) => `${k}: ${s}`)).toEqual([]);
  });
});

describe('age names (the copy guide\'s one pattern)', () => {
  it('names every age "<Name> Age" and shortens it by dropping "Age" alone', () => {
    const off: string[] = [];
    for (const age of content.order.ages) {
      const full = EN.get(`age.${age}.name`) ?? '';
      if (!/^\S+ Age$/.test(full)) off.push(`age.${age}.name: ${full}`);
      const short = full.replace(/ Age$/, '');
      for (const key of [`warPath.region.${age}`]) if (EN.get(key) !== full) off.push(`${key}: ${EN.get(key) ?? '(missing)'}`);
      for (const key of [`ui.army.ageShort.${age}`, `warPath.regionShort.${age}`]) if (EN.get(key) !== short) off.push(`${key}: ${EN.get(key) ?? '(missing)'}`);
    }
    expect(off).toEqual([]);
  });
});

describe('card names and descriptions (item 55, T-C1 and T-C2)', () => {
  const cards = [
    ...Object.values(content.units).filter((u) => !u.fort),
    ...Object.values(content.turrets),
    ...Object.values(content.powers),
    ...Object.values(content.forts),
  ];
  const text = (key: string): string => EN.get(key) ?? '';

  it('gives an age at most one "Star" and one "Void" card name', () => {
    const over: string[] = [];
    for (const age of content.order.ages) {
      const names = cards.filter((c) => c.age === age).map((c) => text(c.nameKey));
      for (const stem of ['Star', 'Void']) {
        const hits = names.filter((n) => new RegExp(`\\b${stem}`).test(n));
        if (hits.length > 1) over.push(`${age} ${stem}: ${hits.join(', ')}`);
      }
    }
    expect(over).toEqual([]);
  });

  it('shares no description between cards of different ages, beyond the shrinking allowlist', () => {
    const byText = new Map<string, { id: string; age: string }[]>();
    for (const c of cards) {
      const d = text(c.descKey);
      byText.set(d, [...(byText.get(d) ?? []), { id: c.id, age: c.age }]);
    }
    const pairs: string[] = [];
    for (const group of byText.values()) {
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) {
          if (group[i]!.age !== group[j]!.age) pairs.push([group[i]!.id, group[j]!.id].sort().join('='));
        }
      }
    }
    expect(pairs.filter((p) => !SHARED_DESCRIPTIONS_ALLOWED.includes(p)), 'new cross-age pairs').toEqual([]);
    expect(SHARED_DESCRIPTIONS_ALLOWED.filter((p) => !pairs.includes(p)), 'fixed pairs to delete from the allowlist').toEqual([]);
  });
});
