/**
 * Free looks (item 15, design 3.7; behind its switch): a scene or base an age shows beside its own classic one, owned
 * by everyone like a classic and drawn from another art family's classic (the merged Future's Basalt Moon and Star
 * Ark). They are no items: no rarity, no pool, no count. They equip under the item keys' shapes, `scene.<id>` in
 * `equipped.scenes[age]` and `baseSkin.<id>` in `equipped.baseSkins[age]`, so every reader of a look (the match look,
 * VS, the battle, the Customize previews) handles them as it handles a scene or a base skin; the visuals draw them
 * from the art family their manifest entries name. Pure.
 */
import type { AgeId } from '@/contracts/ids';
import type { Content, FreeLook } from './types';

/** What a free look's key names: its slot, its age and the look. */
export interface FreeLookRef {
  slot: 'scene' | 'baseSkin';
  age: AgeId;
  look: FreeLook;
}

/** The equip key of a free look (`scene.<id>` or `baseSkin.<id>`). */
export function freeLookKey(slot: FreeLookRef['slot'], id: string): string {
  return `${slot}.${id}`;
}

/** The free look a key names, or undefined (an item key, another key, or content without free looks). */
export function freeLookOf(c: Pick<Content, 'cosmetics'>, key: string | null | undefined): FreeLookRef | undefined {
  const free = c.cosmetics.freeLooks;
  if (!free || !key) return undefined;
  const dot = key.indexOf('.');
  const head = key.slice(0, dot);
  const id = key.slice(dot + 1);
  if (head !== 'scene' && head !== 'baseSkin') return undefined;
  const prefix: FreeLookRef['slot'] = head;
  const table = prefix === 'scene' ? free.scenes : free.bases;
  for (const [age, looks] of Object.entries(table) as [AgeId, FreeLook[] | undefined][]) {
    const look = looks?.find((x) => x.id === id);
    if (look) return { slot: prefix, age, look };
  }
  return undefined;
}

/** The free looks of an age in one slot, in content order (empty without any). */
export function freeLooksOf(c: Pick<Content, 'cosmetics'>, slot: FreeLookRef['slot'], age: AgeId): FreeLook[] {
  const free = c.cosmetics.freeLooks;
  return [...((slot === 'scene' ? free?.scenes : free?.bases)?.[age] ?? [])];
}
