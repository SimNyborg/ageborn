/**
 * G7 (Safari memory): the unit sheets a battle holds. Per side its current age's deck with everything it
 * can field (summons, dismounting riders, a camp's levy, paradrops), its next age's from 70% of the evolve
 * bar or an Ascension (with the age's Vanguard), its queue and the units on the field; the battle view sends
 * that set to the provider's hold, again when it changes, and lets go when it is destroyed. Each visual
 * carries how soon it may be drawn (2026-10-18, the provider's memory governor plans HD by it): the lane,
 * then what appears within seconds (queues, what units on the lane bring on, an Ascension's Vanguard and
 * conversions, paradrops and levies), then the current age's deck, then the next age's.
 */
import type { AgeId, CardId, Loadout, MatchConfig, SideConfig } from '@/contracts';
import { unmergedContent } from '@/content/drops';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { createSim } from '@/sim';
import { describe, expect, it, vi } from 'vitest';
import { MANIFEST } from '@/visuals/manifest';
import { createArtProvider } from '@/visuals/provider';
import { SHEET_RANK } from '@/visuals/sheetBudget';
import { BASE_SWAP_FADE_MS, BattleView, EVOLVE_QUIET_AFTER_MS, OPENING_BASE_BUILD_WAIT_MS, OPENING_BASE_WAIT_MS, OPENING_SCREEN_FRAMES } from '../battleView';
import { ageOrder, xpThreshold } from '../hudModel';
import { cardVisual, handingOver, heldVisuals, HOLD_RANK, keptAges, nearEvolve, PARADROP_SOON_PPM, sideAgeCards, type HeldVisual } from '../matchArt';

// Eight ages by name (MERGE15 push 57): this test reads the tables as DESIGN lists them, the Cosmic Age's included;
// once the merge is live, `unmergedContent()` keeps them readable.
const content = unmergedContent();

const units = Object.values(content.units);
const summoner = units.find((u) => !u.hidden && u.abilities.some((a) => a.kind === 'summon'));
const rider = units.find((u) => !u.hidden && u.abilities.some((a) => a.kind === 'riders'));
const paradrop = Object.values(content.powers).find((p) => p.effect.kind === 'paradrop');
const forts = (content as unknown as { forts: Record<CardId, { id: CardId; age: AgeId; fortKind: string; camp?: { spawn: CardId } }> }).forts;
const camp = Object.values(forts).find((f) => f.fortKind === 'camp' && f.camp);

function loadout(age: AgeId, extra: Partial<Loadout> = {}): Loadout {
  const mine = units.filter((u) => u.age === age && !u.hidden).slice(0, 3);
  return { units: [...mine.map((u) => u.id), null, null, null, null], turrets: [null, null], powers: { home: null, field: null }, ...extra };
}

function config(o: { side0?: Partial<Record<AgeId, Loadout>>; skins?: Record<string, string> } = {}): MatchConfig {
  const ages: AgeId[] = ['stone', 'bronze', 'medieval'];
  const side = (label: string, los?: Partial<Record<AgeId, Loadout>>): SideConfig => ({
    label,
    isBot: true,
    loadouts: los ?? Object.fromEntries(ages.map((a) => [a, loadout(a)])),
    levels: {},
    skins: o.skins ?? {},
  });
  return { seed: 7, format: 'short', content, sides: [side('a', o.side0), side('b')] };
}

/**
 * Draws the frames that put a new battle view's screen on screen (`OPENING_SCREEN_FRAMES`, W4 review S2-1): the opening
 * bases' bound starts.
 */
function openingOnScreen(view: BattleView): void {
  for (let i = 0; i < OPENING_SCREEN_FRAMES; i++) view.render(1, 0);
}

/**
 * `ms` of the page's clock pass (fake timers with `performance`), then the view draws a frame (with no time of its
 * own, so a fade made in it starts at 0): the frames run the opening bases' wait (W4 review S2-1).
 */
function after(view: BattleView, ms: number): void {
  vi.advanceTimersByTime(ms);
  view.render(1, 0);
}

/** The fake clocks the opening bases' tests run on: the page's clock (`performance`) and timers. */
const OPENING_CLOCKS: Parameters<typeof vi.useFakeTimers>[0] = { toFake: ['setTimeout', 'clearTimeout', 'performance'] };

/** A battle view's base entries (private; the base swap tests). */
type BaseRoot = { destroyed: boolean; alpha: number; children: unknown[]; parent: unknown };
function baseEntries(view: BattleView): { view: { root: BaseRoot; mountPoints(): { x: number; y: number }[] }; pending?: true }[] {
  return (view as unknown as { bases: { view: { root: BaseRoot; mountPoints(): { x: number; y: number }[] }; pending?: true }[] }).bases;
}

describe('sideAgeCards (G7)', () => {
  it('follows summons, dismounting riders, a camp levy and paradrops; the Vanguard only for an age evolved into', () => {
    expect(summoner && rider && paradrop && camp).toBeTruthy();
    const empty: Loadout['units'] = [null, null, null, null, null, null, null];
    const one = (age: AgeId, lo: Partial<Loadout>): MatchConfig => config({ side0: { [age]: loadout(age, { units: empty, ...lo }) } });
    const summoned = summoner!.abilities.find((a) => a.kind === 'summon');
    expect(sideAgeCards(one(summoner!.age, { units: [summoner!.id, ...empty.slice(1)] }), 0, summoner!.age)).toEqual(
      expect.arrayContaining([summoner!.id, summoned?.kind === 'summon' ? summoned.card : '']),
    );
    const riders = rider!.abilities.find((a) => a.kind === 'riders');
    expect(sideAgeCards(one(rider!.age, { units: [rider!.id, ...empty.slice(1)] }), 0, rider!.age)).toEqual(
      expect.arrayContaining([rider!.id, riders?.kind === 'riders' ? riders.onDeathSpawn : '']),
    );
    const fx = paradrop!.effect;
    expect(sideAgeCards(one(paradrop!.age, { powers: { home: null, field: paradrop!.id } }), 0, paradrop!.age)).toEqual([fx.kind === 'paradrop' ? fx.card : '']);
    expect(sideAgeCards(one(camp!.age, { fort: camp!.id }), 0, camp!.age)).toEqual([camp!.id, camp!.camp!.spawn]);
    // the Vanguard: the age's Infantry Common, only when evolving into the age
    const vanguard = units.find((u) => u.age === 'bronze' && u.group === 'infantry' && u.rarity === 'common' && !u.hidden)!;
    const plain = config({ side0: { bronze: loadout('bronze', { units: [null, null, null, null, null, null, null] }) } });
    expect(sideAgeCards(plain, 0, 'bronze')).not.toContain(vanguard.id);
    expect(sideAgeCards(plain, 0, 'bronze', { vanguard: true })).toContain(vanguard.id);
    // the Vanguard is worked out once per content and age (a hold sync asks every frame): asked again, and for
    // another age of the same content, the answers are the same as worked out fresh
    const stoneVanguard = units.find((u) => u.age === 'stone' && u.group === 'infantry' && u.rarity === 'common' && !u.hidden)!;
    const plainStone = config({ side0: { stone: loadout('stone', { units: [null, null, null, null, null, null, null] }) } });
    const bronzeFirst = sideAgeCards(plain, 0, 'bronze', { vanguard: true });
    const stoneFirst = sideAgeCards(plainStone, 0, 'stone', { vanguard: true });
    expect(stoneFirst).toContain(stoneVanguard.id);
    expect(stoneFirst).not.toContain(vanguard.id);
    for (let i = 0; i < 3; i++) {
      expect(sideAgeCards(plain, 0, 'bronze', { vanguard: true })).toEqual(bronzeFirst);
      expect(sideAgeCards(plainStone, 0, 'stone', { vanguard: true })).toEqual(stoneFirst);
    }
  });

  it('a card draws its own visual with the side\'s skin', () => {
    const card = units.find((u) => u.age === 'stone' && !u.hidden)!;
    expect(cardVisual(config(), 0, card.id)).toEqual({ visualId: card.visualId });
    expect(cardVisual(config({ skins: { [card.id]: 'gold' } }), 0, card.id)).toEqual({ visualId: card.visualId, skin: 'gold' });
    expect(cardVisual(config(), 0, 'no_such_card')).toBeNull();
  });
});

describe('heldVisuals (G7)', () => {
  it('holds each side\'s current age, the next one from 70% of the bar, the queue and the field', () => {
    const cfg = config();
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    const ids = (m: Map<string, HeldVisual>): string[] => [...m.values()].map((v) => v.visualId);
    const stoneDeck = (cfg.sides[0].loadouts.stone?.units ?? []).filter((c): c is CardId => c !== null).map((c) => content.units[c]!.visualId);
    const bronzeDeck = (cfg.sides[0].loadouts.bronze?.units ?? []).filter((c): c is CardId => c !== null).map((c) => content.units[c]!.visualId);
    let held = heldVisuals(cfg, sim.state, ages, []);
    expect(ids(held)).toEqual(expect.arrayContaining(stoneDeck));
    for (const v of bronzeDeck) expect(ids(held)).not.toContain(v);
    // 70% of the evolve bar: the next age comes in
    const need = xpThreshold(cfg, 0)!;
    const st = sim.state as unknown as { sides: { xp: number; queue: { card: CardId }[] }[]; tick: number };
    st.sides[0]!.xp = Math.ceil(need * 1000 * 0.69);
    expect(nearEvolve(sim.state, cfg, 0)).toBe(false);
    st.sides[0]!.xp = Math.ceil(need * 1000 * 0.7);
    expect(nearEvolve(sim.state, cfg, 0)).toBe(true);
    held = heldVisuals(cfg, sim.state, ages, []);
    expect(ids(held)).toEqual(expect.arrayContaining(bronzeDeck));
    // a unit on the field and a queued card of another age stay held
    const medieval = units.find((u) => u.age === 'medieval' && !u.hidden)!;
    const gunpowder = units.find((u) => u.age === 'gunpowder' && !u.hidden)!;
    st.sides[1]!.queue.push({ card: medieval.id, group: medieval.group, progress: 0, total: 1, waiting: false } as never);
    held = heldVisuals(cfg, sim.state, ages, [{ side: 1, card: gunpowder.id }]);
    expect(ids(held)).toEqual(expect.arrayContaining([medieval.visualId, gunpowder.visualId]));
  });

  it('the battle view sends the set to the provider\'s hold, resends it when it changes and lets go on destroy', () => {
    const cfg = config();
    const sim = createSim(cfg);
    const sets: string[][] = [];
    let released = 0;
    let resolve: (() => void) | null = null;
    const art = Object.assign(new FakeArtProvider(), {
      holdArt: () => ({
        set: (v: readonly HeldVisual[]) => {
          sets.push(v.map((x) => x.visualId).sort());
          return new Promise<void>((r) => (resolve = r));
        },
        release: () => {
          released += 1;
        },
      }),
    });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    expect(sets).toHaveLength(1);
    expect(view.artReady()).not.toBeNull();
    resolve!();
    // an unchanged set is not sent again
    view.onEvents([]);
    expect(sets).toHaveLength(1);
    // the bar passing 70% brings the next age in
    const need = xpThreshold(cfg, 0)!;
    (sim.state as unknown as { sides: { xp: number }[] }).sides[0]!.xp = need * 1000;
    view.onEvents([]);
    expect(sets).toHaveLength(2);
    const bronze = (cfg.sides[0].loadouts.bronze?.units ?? []).filter((c): c is CardId => c !== null).map((c) => content.units[c]!.visualId);
    expect(sets[1]).toEqual(expect.arrayContaining(bronze));
    view.destroy();
    expect(released).toBe(1);
  });

  it('ranks each visual by how soon it may be drawn: the lane, then within seconds, the deck, the next age', () => {
    const cfg = config();
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    const st = sim.state as unknown as { sides: { xp: number; ascendUntil: number; queue: { card: CardId; group: string }[] }[]; tick: number };
    const rankOf = (m: Map<string, HeldVisual>, visualId: string): number | undefined => [...m.values()].find((v) => v.visualId === visualId)?.priority;
    const deck = (cfg.sides[0].loadouts.stone?.units ?? []).filter((c): c is CardId => c !== null);
    const [a, b, c] = deck.map((id) => content.units[id]!);
    expect(a && b && c).toBeTruthy();
    st.sides[0]!.queue.push({ card: b!.id, group: b!.group } as never);
    let held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }]);
    expect(rankOf(held, a!.visualId)).toBe(HOLD_RANK.field);
    expect(rankOf(held, b!.visualId)).toBe(HOLD_RANK.soon);
    expect(rankOf(held, c!.visualId)).toBe(HOLD_RANK.deck);
    // near the evolve the next age comes in last, optional (HD where it fits, else no copy yet) but for its
    // Vanguard, which the age-up spawns; in the Ascension the Vanguard and the queue's conversion move up
    const need = xpThreshold(cfg, 0)!;
    st.sides[0]!.xp = Math.ceil(need * 1000 * 0.75);
    const bronze = (cfg.sides[0].loadouts.bronze?.units ?? []).filter((x): x is CardId => x !== null).map((x) => content.units[x]!);
    const vanguardOf = units.find((u) => u.age === 'bronze' && u.group === 'infantry' && u.rarity === 'common' && !u.hidden)!;
    held = heldVisuals(cfg, sim.state, ages, []);
    const optionalOf = (visualId: string): boolean | undefined => [...held.values()].find((v) => v.visualId === visualId)?.optional;
    for (const u of bronze) {
      expect(rankOf(held, u.visualId)).toBe(HOLD_RANK.next);
      expect(optionalOf(u.visualId)).toBe(u.visualId === vanguardOf.visualId ? undefined : true);
    }
    expect(rankOf(held, vanguardOf.visualId)).toBe(HOLD_RANK.next);
    expect(optionalOf(vanguardOf.visualId)).toBeUndefined();
    st.sides[0]!.xp = need * 1000;
    st.sides[0]!.ascendUntil = st.tick + 50;
    held = heldVisuals(cfg, sim.state, ages, []);
    const vanguard = units.find((u) => u.age === 'bronze' && u.group === 'infantry' && u.rarity === 'common' && !u.hidden)!;
    expect(rankOf(held, vanguard.visualId)).toBe(HOLD_RANK.soon);
    const converted = bronze.find((u) => u.group === b!.group);
    if (converted) expect(rankOf(held, converted.visualId)).toBe(HOLD_RANK.soon);
  });

  it('a unit on the lane holds what it brings on, also once its side has left its age', () => {
    expect(summoner).toBeTruthy();
    const summoned = summoner!.abilities.find((x) => x.kind === 'summon');
    const card = summoned?.kind === 'summon' ? summoned.card : '';
    const cfg = config();
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    // a summoner of an age no deck holds, still on the lane
    const held = heldVisuals(cfg, sim.state, ages, [{ side: 1, card: summoner!.id }]);
    const visual = content.units[card]!.visualId;
    expect([...held.values()].find((v) => v.visualId === visual)?.priority).toBe(HOLD_RANK.soon);
  });

  it('the battle view sends the set again when a rank moves (a card queued) and the provider sees the ranks', () => {
    const cfg = config();
    const sim = createSim(cfg);
    const sets: HeldVisual[][] = [];
    const art = Object.assign(new FakeArtProvider(), {
      holdArt: () => ({
        set: (v: readonly HeldVisual[]) => {
          sets.push([...v]);
          return Promise.resolve();
        },
        release: () => undefined,
      }),
    });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    expect(sets).toHaveLength(1);
    const card = (cfg.sides[0].loadouts.stone?.units ?? []).find((x): x is CardId => x !== null)!;
    (sim.state as unknown as { sides: { queue: { card: CardId; group: string }[] }[] }).sides[0]!.queue.push({ card, group: content.units[card]!.group } as never);
    view.onEvents([{ e: 'queueChanged', side: 0, tick: 1 } as never]);
    expect(sets).toHaveLength(2);
    expect(sets[1]!.find((v) => v.visualId === content.units[card]!.visualId)?.priority).toBe(HOLD_RANK.soon);
    view.destroy();
  });

  it('a deck card that stood on the lane lately ranks as soon to appear; a card of an age its side left gains nothing', () => {
    const cfg = config();
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    const card = (cfg.sides[0].loadouts.stone?.units ?? []).find((x): x is CardId => x !== null)!;
    const old = units.find((u) => u.age === 'cosmic' && !u.hidden)!;
    const rankOf = (m: Map<string, HeldVisual>, visualId: string): number | undefined => [...m.values()].find((v) => v.visualId === visualId)?.priority;
    expect(rankOf(heldVisuals(cfg, sim.state, ages, []), content.units[card]!.visualId)).toBe(HOLD_RANK.deck);
    const held = heldVisuals(cfg, sim.state, ages, [], [{ side: 0, card }, { side: 1, card: old.id }]);
    expect(rankOf(held, content.units[card]!.visualId)).toBe(HOLD_RANK.soon);
    expect(rankOf(held, old.visualId)).toBeUndefined();
  });
});

describe('review fixes (2026-10-18)', () => {
  const rankOf = (m: Map<string, HeldVisual>, visualId: string): number | undefined => [...m.values()].find((v) => v.visualId === visualId)?.priority;
  const deckOf = (cfg: MatchConfig, age: AgeId): CardId[] => (cfg.sides[0].loadouts[age]?.units ?? []).filter((c): c is CardId => c !== null);

  it('the battle view and the provider rank alike (HOLD_RANK is visuals\' SHEET_RANK)', () => {
    expect(HOLD_RANK).toEqual(SHEET_RANK);
  });

  it('B1: an evolve lets go of the turret and fort sheets of ages both sides have left only', () => {
    const cfg: MatchConfig = { ...config(), format: 'standard' };
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    expect(ages).toEqual(['stone', 'bronze', 'medieval', 'gunpowder', 'industrial']);
    const st = sim.state as unknown as { sides: { ageIndex: number }[] };
    // side 0 three ages ahead: Medieval and Gunpowder still lie ahead of side 1
    st.sides[0]!.ageIndex = 4;
    st.sides[1]!.ageIndex = 1;
    expect(keptAges(ages, sim.state)).toEqual(['bronze', 'medieval', 'gunpowder', 'industrial']);
    // the battle view hands exactly those to the provider at an ageUp
    const kept: AgeId[][] = [];
    const art = Object.assign(new FakeArtProvider(), { releaseAges: (keep: readonly AgeId[]) => (kept.push([...keep]), 0) });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    view.onEvents([{ e: 'ageUp', side: 0, age: 'industrial', tick: 1 } as never]);
    expect(kept).toEqual([['bronze', 'medieval', 'gunpowder', 'industrial']]);
    view.destroy();
  });

  it('B1: a turret of an age only the leader has passed keeps its sheet, so one built later draws from it', async () => {
    const art = createArtProvider({ warn: () => {}, unitSheets: 'match' });
    const medieval = Object.values(MANIFEST).find((d) => d.kind === 'atlas' && /art\/turrets\/medieval\//.test(d.source))!;
    const stone = Object.values(MANIFEST).find((d) => d.kind === 'atlas' && /art\/turrets\/stone\//.test(d.source))!;
    const sheet = { animations: {}, luPerUnit: 1, meta: { heightLu: 50, pxPerLu: 1, clips: {} } };
    art.atlas.world.register(medieval.source, sheet);
    art.atlas.world.register(stone.source, sheet);
    const cfg: MatchConfig = { ...config(), format: 'standard' };
    const sim = createSim(cfg);
    const st = sim.state as unknown as { sides: { ageIndex: number }[] };
    st.sides[0]!.ageIndex = 4;
    st.sides[1]!.ageIndex = 1;
    art.releaseAges(keptAges(ageOrder(cfg), sim.state));
    // Stone is behind both sides; Medieval is still ahead of side 1
    expect(art.atlas.world.get(stone.source)).toBeUndefined();
    expect(art.atlas.world.get(medieval.source)).toBeDefined();
    expect(art.atlas.canDraw('turret', medieval)).toBe(true);
  });

  it('S3: a standing camp holds its levy as soon to appear, also once its side has left the camp\'s age', () => {
    const levy = camp!.camp!.spawn;
    const levyVisual = content.units[levy]!.visualId;
    const cfg = config();
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    // side 1 has moved on to Medieval; its Stone camp still stands on the lane
    (sim.state as unknown as { sides: { ageIndex: number }[] }).sides[1]!.ageIndex = 2;
    expect(content.units[camp!.id]?.fort?.kind).toBe('camp');
    const held = heldVisuals(cfg, sim.state, ages, [{ side: 1, card: camp!.id }]);
    expect(rankOf(held, levyVisual)).toBe(HOLD_RANK.soon);
  });

  it('N3: a camp not placed and a paradrop on cooldown are part of the deck; a reloaded paradrop is soon to appear', () => {
    const levy = camp!.camp!.spawn;
    const withCamp = config({ side0: { [camp!.age]: loadout(camp!.age, { fort: camp!.id }) } });
    const sim = createSim(withCamp);
    const ages = [camp!.age];
    expect(rankOf(heldVisuals(withCamp, sim.state, ages, []), content.units[levy]!.visualId)).toBe(HOLD_RANK.deck);
    const fx = paradrop!.effect;
    const trooper = fx.kind === 'paradrop' ? fx.card : '';
    const withDrop = config({ side0: { [paradrop!.age]: loadout(paradrop!.age, { units: [null, null, null, null, null, null, null], powers: { home: null, field: paradrop!.id } }) } });
    const sim2 = createSim(withDrop);
    const ppm = (sim2.state as unknown as { sides: { powerPpm: [number, number] }[] }).sides[0]!.powerPpm;
    ppm[1] = 0;
    expect(rankOf(heldVisuals(withDrop, sim2.state, [paradrop!.age], []), content.units[trooper]!.visualId)).toBe(HOLD_RANK.deck);
    ppm[1] = PARADROP_SOON_PPM;
    expect(rankOf(heldVisuals(withDrop, sim2.state, [paradrop!.age], []), content.units[trooper]!.visualId)).toBe(HOLD_RANK.soon);
  });

  it('S1: from 80% of the bar a side hands its HD over: the next age ranks as the deck (no longer optional; it may wait for memory until the Ascension), the current deck last but for the lane, the queue and what it fielded lately', () => {
    // five plain Stone troops (nothing they bring on), so two of them are neither on the lane, queued nor fielded lately
    const plain = units.filter((u) => u.age === 'stone' && !u.hidden && u.abilities.every((ab) => ab.kind !== 'summon' && ab.kind !== 'riders')).slice(0, 5);
    expect(plain).toHaveLength(5);
    const base = config({ side0: { stone: loadout('stone', { units: [...plain.map((u) => u.id), null, null] }), bronze: loadout('bronze'), medieval: loadout('medieval') } });
    // the other side fields nothing of its own (both default decks are alike)
    const empty = { units: [null, null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } } as Loadout;
    const cfg: MatchConfig = { ...base, sides: [base.sides[0], { ...base.sides[1], loadouts: { stone: empty, bronze: empty, medieval: empty } }] };
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    const st = sim.state as unknown as { sides: { xp: number; queue: { card: CardId; group: string }[] }[] };
    const [a, b, c] = deckOf(cfg, 'stone').map((id) => content.units[id]!);
    const bronze = deckOf(cfg, 'bronze').map((id) => content.units[id]!);
    st.sides[0]!.queue.push({ card: b!.id, group: b!.group } as never);
    const need = xpThreshold(cfg, 0)!;
    const optionalOf = (m: Map<string, HeldVisual>, visualId: string): boolean | undefined => [...m.values()].find((v) => v.visualId === visualId)?.optional;
    st.sides[0]!.xp = Math.ceil(need * 1000 * 0.79);
    expect(handingOver(sim.state, cfg, 0)).toBe(false);
    let held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }], [{ side: 0, card: c!.id }]);
    expect(rankOf(held, c!.visualId)).toBe(HOLD_RANK.soon);
    for (const u of bronze) expect(rankOf(held, u.visualId)).toBe(HOLD_RANK.next);
    expect(bronze.some((u) => optionalOf(held, u.visualId) === true)).toBe(true);
    st.sides[0]!.xp = Math.ceil(need * 1000 * 0.8);
    expect(handingOver(sim.state, cfg, 0)).toBe(true);
    held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }], [{ side: 0, card: c!.id }]);
    expect(rankOf(held, a!.visualId)).toBe(HOLD_RANK.field);
    expect(rankOf(held, b!.visualId)).toBe(HOLD_RANK.soon);
    // a card the side keeps fielding stays soon to appear until the evolve (no HD -> 1x -> HD before it)
    expect(rankOf(held, c!.visualId)).toBe(HOLD_RANK.soon);
    const vanguard = units.find((u) => u.age === 'bronze' && u.group === 'infantry' && u.rarity === 'common' && !u.hidden)!;
    const canWaitOf = (m: Map<string, HeldVisual>, visualId: string): boolean | undefined => [...m.values()].find((v) => v.visualId === visualId)?.canWait;
    for (const u of bronze) {
      expect(rankOf(held, u.visualId)).toBe(HOLD_RANK.deck);
      // every card gets a copy well before the age-up, but may wait while the governor frees memory; not the Vanguard
      expect(optionalOf(held, u.visualId)).toBeUndefined();
      expect(canWaitOf(held, u.visualId)).toBe(u.visualId === vanguard.visualId ? undefined : true);
    }
    // the rest of the current deck (not on the lane, queued or fielded lately) ranks last
    const rest = deckOf(cfg, 'stone').slice(3).map((id) => content.units[id]!);
    expect(rest).toHaveLength(2);
    for (const u of rest) expect(rankOf(held, u.visualId)).toBe(HOLD_RANK.next);
    // the Ascension: nothing waits any more (what it spawns loads now)
    (sim.state as unknown as { sides: { ascendUntil: number }[]; tick: number }).sides[0]!.ascendUntil = sim.state.tick + 50;
    held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }], [{ side: 0, card: c!.id }]);
    for (const u of bronze) {
      expect(optionalOf(held, u.visualId)).toBeUndefined();
      expect(canWaitOf(held, u.visualId)).toBeUndefined();
    }
    // the other side is not handing over
    expect(handingOver(sim.state, cfg, 1)).toBe(false);
  });

  it('S1: a side leaving its age keeps the cards of that age (and of ages it left) on their 1x copy, but for those on the lane (review 2 S-b); the other side\'s same card does not', () => {
    const plain = units.filter((u) => u.age === 'stone' && !u.hidden && u.abilities.every((ab) => ab.kind !== 'summon' && ab.kind !== 'riders')).slice(0, 3);
    const stone = loadout('stone', { units: [...plain.map((u) => u.id), null, null, null, null] });
    const base = config({ side0: { stone, bronze: loadout('bronze'), medieval: loadout('medieval') } });
    // the other side's decks hold nothing of these
    const empty = { units: [null, null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } } as Loadout;
    const cfg: MatchConfig = { ...base, sides: [base.sides[0], { ...base.sides[1], loadouts: { stone: empty, bronze: empty, medieval: empty } }] };
    const sim = createSim(cfg);
    const ages = ageOrder(cfg);
    const st = sim.state as unknown as { sides: { xp: number; ageIndex: number }[] };
    const noRaiseOf = (m: Map<string, HeldVisual>, visualId: string): boolean | undefined => [...m.values()].find((v) => v.visualId === visualId)?.noRaise;
    const leavingOf = (m: Map<string, HeldVisual>, visualId: string): boolean | undefined => [...m.values()].find((v) => v.visualId === visualId)?.leaving;
    const [a, b] = plain;
    const bronze = deckOf(cfg, 'bronze').map((id) => content.units[id]!);
    let held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }]);
    expect(noRaiseOf(held, a!.visualId)).toBeUndefined();
    expect(leavingOf(held, a!.visualId)).toBeUndefined();
    st.sides[0]!.xp = Math.ceil(xpThreshold(cfg, 0)! * 1000 * 0.8);
    held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }]);
    // in the deck (or queued, or fielded lately) it stays on a 1x copy it has; on the lane it is raised like any
    // unit there (it may stand through the evolve's camera push: review 2 S-b), in the governor's room for units of
    // an age being left (`leaving`); the next age does not stay and is not leaving
    expect(noRaiseOf(held, a!.visualId)).toBeUndefined();
    expect(leavingOf(held, a!.visualId)).toBe(true);
    expect(noRaiseOf(held, b!.visualId)).toBe(true);
    expect(leavingOf(held, b!.visualId)).toBe(true);
    for (const u of bronze) {
      expect(noRaiseOf(held, u.visualId)).toBeUndefined();
      expect(leavingOf(held, u.visualId)).toBeUndefined();
    }
    // queued (and fielded lately) but not on the lane: it stays
    const st2 = sim.state as unknown as { sides: { queue: { card: CardId; group: string }[] }[] };
    st2.sides[0]!.queue.push({ card: b!.id, group: b!.group } as never);
    held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }], [{ side: 0, card: b!.id }]);
    expect(noRaiseOf(held, b!.visualId)).toBe(true);
    st2.sides[0]!.queue.length = 0;
    // the other side, not leaving Stone, fields the same card: neither noRaise nor leaving
    const both = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: a!.id }, { side: 1, card: a!.id }]);
    expect(noRaiseOf(both, a!.visualId)).toBeUndefined();
    expect(leavingOf(both, a!.visualId)).toBeUndefined();
    // a unit of an age its side has left: it stays on a 1x copy it has, and is leaving
    st.sides[0]!.xp = 0;
    st.sides[0]!.ageIndex = 1;
    held = heldVisuals(cfg, sim.state, ages, [{ side: 0, card: b!.id }]);
    expect(noRaiseOf(held, b!.visualId)).toBe(true);
    expect(leavingOf(held, b!.visualId)).toBe(true);
  });

  it('S1: every evolve holds the big sheet uploads from its Ascension until a while after its age-up, at the game speed', () => {
    const cfg = config();
    const sim = createSim(cfg);
    const quiet: number[] = [];
    const art = Object.assign(new FakeArtProvider(), { quietUploads: (ms: number) => quiet.push(ms) });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    // the enemy's evolve too: its new base and Vanguard show on your screen
    view.onEvents([{ e: 'ascendStart', side: 1, age: 'bronze', tick: 1 } as never]);
    expect(quiet).toEqual([cfg.content.economy.ascendMs + EVOLVE_QUIET_AFTER_MS]);
    view.setSpeed(2);
    view.onEvents([{ e: 'ascendStart', side: 0, age: 'bronze', tick: 2 } as never]);
    expect(quiet[1]).toBe(cfg.content.economy.ascendMs / 2 + EVOLVE_QUIET_AFTER_MS);
    // at least 3 s past the age-up (the review's window) at any speed, counted from the age-up itself (a slow
    // device's sim runs behind real time, so the Ascension can last longer than its game time)
    expect(EVOLVE_QUIET_AFTER_MS).toBeGreaterThanOrEqual(3000);
    view.onEvents([{ e: 'ageUp', side: 0, age: 'bronze', tick: 3 } as never]);
    expect(quiet[2]).toBe(EVOLVE_QUIET_AFTER_MS);
    view.destroy();
  });

  it('W4 review: a base whose opening sheet is still loading waits for it unseen, no stand-in made, then fades in from its sheet; the battle\'s clock waits for it', async () => {
    const cfg = config();
    const sim = createSim(cfg);
    let land: () => void = () => undefined;
    let landed = false;
    const loading = new Promise<void>((r) => (land = r));
    const asked: AgeId[] = [];
    const replaced: unknown[] = [];
    const art = Object.assign(new FakeArtProvider(), {
      baseSheetReady: (age: AgeId): Promise<void> | null => (asked.push(age), landed ? null : loading),
      replacedStandIn: (v: unknown) => replaced.push(v),
    });
    const made = (): number => art.calls.filter((c) => c.method === 'createBase').length;
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    // each side's sheet is asked for before its base is made, and no base is made while it loads (the provider would
    // draw it by its code stand-in): an empty placeholder holds each base's place in the layer
    expect(asked).toEqual(['stone', 'stone']);
    expect(made()).toBe(0);
    const bases = baseEntries(view);
    const first = bases.map((b) => b.view);
    expect(bases.every((b) => b.pending === true)).toBe(true);
    expect(first.every((v) => v.root.children.length === 0 && v.root.parent !== null)).toBe(true);
    const layer = first[0]!.root.parent as { children: unknown[] };
    const slot = layer.children.indexOf(first[0]!.root);
    // frames before the battle runs keep waiting
    view.render(1, 16);
    expect(made()).toBe(0);
    const ready = view.artReady();
    expect(ready).not.toBeNull();
    let done = false;
    void ready!.then(() => (done = true));
    await Promise.resolve();
    expect(done).toBe(false);
    landed = true;
    land();
    await ready;
    expect(done).toBe(true);
    // each base made once, from its sheet: no stand-in was made or replaced
    expect(made()).toBe(2);
    expect(replaced).toEqual([]);
    const second = baseEntries(view);
    expect(second.some((b) => b.pending)).toBe(false);
    expect(first.every((v) => v.root.destroyed)).toBe(true);
    // in the placeholder's slot, fading in
    expect(layer.children.indexOf(second[0]!.view.root)).toBe(slot);
    expect(second.map((b) => b.view.root.alpha)).toEqual([0, 0]);
    view.render(1, 200);
    expect(second[0]!.view.root.alpha).toBeCloseTo(200 / BASE_SWAP_FADE_MS, 1);
    view.render(1, 250);
    expect(second.map((b) => b.view.root.alpha)).toEqual([1, 1]);
    expect(view.artReady()).toBeNull();
    view.destroy();
  });

  it('W4 review S2-b: a battle opens its match (`beginMatch`) before it asks for any art, then its bases\' sheets before the decks, turrets and damage bundles', () => {
    // the provider starts the opening bases at `beginMatch` and holds everything asked for after them until they are
    // in (visuals' `LoadGate`): that needs the view to open the match first
    const order: string[] = [];
    const art = Object.assign(new FakeArtProvider(), {
      beginMatch: () => order.push('beginMatch'),
      baseSheetReady: (age: AgeId): Promise<void> | null => (order.push(`base ${age}`), null),
      holdArt: () => ({ set: () => (order.push('hold'), Promise.resolve()), release: () => undefined }),
      preloadMatch: () => (order.push('preloadMatch'), Promise.resolve()),
      damageBundleReady: (age: AgeId): Promise<void> | null => (order.push(`damage ${age}`), null),
    });
    const createBackdrop = art.createBackdrop.bind(art);
    art.createBackdrop = (o) => (order.push('backdrop'), createBackdrop(o));
    const view = new BattleView({ sim: createSim(config()), art, audio: new FakeAudio() });
    expect(order[0]).toBe('beginMatch');
    const at = (k: string): number => order.indexOf(k);
    expect(at('base stone')).toBeGreaterThan(0);
    for (const later of ['hold', 'preloadMatch', 'damage stone']) expect(at(later), later).toBeGreaterThan(at('base stone'));
    view.destroy();
  });

  it('W4 review S1-a: a base whose opening sheet is not in 1.5 s after the battle screen is on screen shows its stand-in, fading in; the sheet\'s base cross-fades over it', async () => {
    vi.useFakeTimers(OPENING_CLOCKS);
    try {
      const cfg = config();
      let land: () => void = () => undefined;
      let landed = false;
      const loading = new Promise<void>((r) => (land = r));
      const replaced: unknown[] = [];
      const art = Object.assign(new FakeArtProvider(), {
        baseSheetReady: (_age: AgeId): Promise<void> | null => (landed ? null : loading),
        replacedStandIn: (v: unknown) => replaced.push(v),
      });
      const made = (): number => art.calls.filter((c) => c.method === 'createBase').length;
      const view = new BattleView({ sim: createSim(cfg), art, audio: new FakeAudio() });
      const slots = baseEntries(view).map((b) => b.view);
      const layer = slots[0]!.root.parent as { children: unknown[] };
      const slot = layer.children.indexOf(slots[0]!.root);
      // the wait runs from the battle screen on screen, not from the view's making: a slow phone's set-up holds the
      // page for most of a second after it
      vi.advanceTimersByTime(OPENING_BASE_WAIT_MS * 2);
      expect(made()).toBe(0);
      openingOnScreen(view);
      // the art wait and the countdown: a slow sheet keeps the slot empty for at most the bound (live drew the
      // stand-ins at once; the review's slow link left it empty for about 17 s); the frame past it makes the stand-ins
      after(view, OPENING_BASE_WAIT_MS - 1);
      expect(made()).toBe(0);
      after(view, 1);
      expect(made()).toBe(2);
      const standIns = baseEntries(view).map((b) => b.view);
      expect(baseEntries(view).some((b) => b.pending)).toBe(false);
      expect(slots.every((v) => v.root.destroyed)).toBe(true);
      // in the placeholder's slot, fading in (the clock has not run: no battle yet)
      expect(layer.children.indexOf(standIns[0]!.root)).toBe(slot);
      expect(standIns.map((v) => v.root.alpha)).toEqual([0, 0]);
      view.render(1, 200);
      expect(standIns[0]!.root.alpha).toBeCloseTo(200 / BASE_SWAP_FADE_MS, 1);
      view.render(1, 250);
      expect(standIns.map((v) => v.root.alpha)).toEqual([1, 1]);
      expect(view.artReady()).not.toBeNull();
      // the sheet lands: its bases go under the stand-ins, which fade out over them and go
      landed = true;
      land();
      await loading;
      await Promise.resolve();
      expect(made()).toBe(4);
      expect(replaced).toEqual(standIns);
      const real = baseEntries(view).map((b) => b.view);
      expect(real.map((v) => v.root.alpha)).toEqual([1, 1]);
      expect(layer.children.indexOf(real[0]!.root)).toBeLessThan(layer.children.indexOf(standIns[0]!.root));
      view.render(1, 200);
      expect(standIns[0]!.root.alpha).toBeCloseTo(1 - 200 / BASE_SWAP_FADE_MS, 1);
      view.render(1, 250);
      expect(standIns.every((v) => v.root.destroyed)).toBe(true);
      expect(view.artReady()).toBeNull();
      view.destroy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('W4 review S1-a: a sheet in before the bound keeps the clean fade-in (no stand-in, ever); one landing while its stand-in fades in takes the fade over', async () => {
    vi.useFakeTimers(OPENING_CLOCKS);
    try {
      const cfg = config();
      // fast: the sheet lands within the bound; the bound passing later makes nothing
      let land: () => void = () => undefined;
      let landed = false;
      const loading = new Promise<void>((r) => (land = r));
      const fast = Object.assign(new FakeArtProvider(), { baseSheetReady: (_age: AgeId): Promise<void> | null => (landed ? null : loading) });
      const view = new BattleView({ sim: createSim(cfg), art: fast, audio: new FakeAudio() });
      openingOnScreen(view);
      after(view, OPENING_BASE_WAIT_MS / 2);
      landed = true;
      land();
      await loading;
      await Promise.resolve();
      expect(fast.calls.filter((c) => c.method === 'createBase')).toHaveLength(2);
      const real = baseEntries(view).map((b) => b.view);
      after(view, OPENING_BASE_WAIT_MS * 2);
      expect(fast.calls.filter((c) => c.method === 'createBase')).toHaveLength(2);
      expect(baseEntries(view).every((b, i) => b.view === real[i])).toBe(true);
      expect(real.map((v) => v.root.alpha)).toEqual([0, 0]);
      view.destroy();
      // a view gone before the bound draws nothing more
      const gone = Object.assign(new FakeArtProvider(), { baseSheetReady: (_age: AgeId): Promise<void> | null => new Promise<void>(() => undefined) });
      const v2 = new BattleView({ sim: createSim(cfg), art: gone, audio: new FakeAudio() });
      openingOnScreen(v2);
      v2.destroy();
      vi.advanceTimersByTime(OPENING_BASE_WAIT_MS * 2);
      expect(gone.calls.filter((c) => c.method === 'createBase')).toHaveLength(0);
      // the sheet lands 150 ms into the stand-ins' fade-in: the sheet's bases go on from the same alpha, the stand-ins at once
      let land3: () => void = () => undefined;
      let landed3 = false;
      const loading3 = new Promise<void>((r) => (land3 = r));
      const replaced: unknown[] = [];
      const late = Object.assign(new FakeArtProvider(), {
        baseSheetReady: (_age: AgeId): Promise<void> | null => (landed3 ? null : loading3),
        replacedStandIn: (v: unknown) => replaced.push(v),
      });
      const v3 = new BattleView({ sim: createSim(cfg), art: late, audio: new FakeAudio() });
      openingOnScreen(v3);
      after(v3, OPENING_BASE_WAIT_MS);
      const standIns = baseEntries(v3).map((b) => b.view);
      v3.render(1, 150);
      const mid = standIns[0]!.root.alpha;
      expect(mid).toBeCloseTo(150 / BASE_SWAP_FADE_MS, 2);
      landed3 = true;
      land3();
      await loading3;
      await Promise.resolve();
      const real3 = baseEntries(v3).map((b) => b.view);
      expect(real3.some((v, i) => v === standIns[i])).toBe(false);
      expect(replaced).toEqual(standIns);
      expect(standIns.every((v) => v.root.destroyed)).toBe(true);
      expect(real3.map((v) => v.root.alpha)).toEqual([mid, mid]);
      v3.render(1, 100);
      expect(real3[0]!.root.alpha).toBeCloseTo(250 / BASE_SWAP_FADE_MS, 2);
      v3.render(1, 250);
      expect(real3.map((v) => v.root.alpha)).toEqual([1, 1]);
      v3.destroy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('W4 review S2-1: the bound counts from the battle screen on screen (the frame after the first), not from the view\'s first frame', async () => {
    vi.useFakeTimers(OPENING_CLOCKS);
    try {
      const art = Object.assign(new FakeArtProvider(), { baseSheetReady: (_age: AgeId): Promise<void> | null => new Promise<void>(() => undefined) });
      const made = (): number => art.calls.filter((c) => c.method === 'createBase').length;
      const view = new BattleView({ sim: createSim(config()), art, audio: new FakeAudio() });
      // the first frame is drawn while the page still paints the screen before over it: on a slow phone it reaches the
      // screen about half a second later, with the battle screen's own first paint
      view.render(1, 0);
      vi.advanceTimersByTime(OPENING_BASE_WAIT_MS * 2);
      expect(made()).toBe(0);
      // a live match's catch-up step ages the scene but is not a drawn frame
      view.render(1, 16, true);
      vi.advanceTimersByTime(OPENING_BASE_WAIT_MS * 2);
      expect(made()).toBe(0);
      // the next frame: the battle screen is on screen, and the bound runs from here
      view.render(1, 16);
      after(view, OPENING_BASE_WAIT_MS - 1);
      expect(made()).toBe(0);
      after(view, 1);
      expect(made()).toBe(2);
      view.destroy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('W4 review S2-1: at the bound a base whose sheet\'s bytes are in waits up to OPENING_BASE_BUILD_WAIT_MS more for its base (no stand-in flash); one still on the network shows its stand-in', async () => {
    vi.useFakeTimers(OPENING_CLOCKS);
    try {
      const cfg = config();
      /** A provider whose base sheet lands and whose bytes arrive when the test says. */
      const provider = (o: { arrived: boolean }) => {
        let land: () => void = () => undefined;
        const s = { landed: false, arrived: o.arrived, replaced: [] as unknown[], land: () => undefined as void, loading: new Promise<void>((r) => (land = r)) };
        s.land = () => {
          s.landed = true;
          land();
        };
        const art = Object.assign(new FakeArtProvider(), {
          baseSheetReady: (_age: AgeId): Promise<void> | null => (s.landed ? null : s.loading),
          baseSheetArrived: (_age: AgeId): boolean => s.arrived,
          replacedStandIn: (v: unknown) => s.replaced.push(v),
        });
        const made = (): number => art.calls.filter((c) => c.method === 'createBase').length;
        return { s, art, made };
      };
      // the PNG is in just before the bound: the device decodes it, parses the sheet and makes the base meanwhile
      const a = provider({ arrived: false });
      const view = new BattleView({ sim: createSim(cfg), art: a.art, audio: new FakeAudio() });
      openingOnScreen(view);
      after(view, OPENING_BASE_WAIT_MS - 200);
      a.s.arrived = true;
      after(view, 200);
      expect(a.made()).toBe(0);
      after(view, OPENING_BASE_BUILD_WAIT_MS - 1);
      expect(a.made()).toBe(0);
      expect(baseEntries(view).every((b) => b.pending)).toBe(true);
      // made just inside the build wait: the clean fade-in, no stand-in ever
      a.s.land();
      await a.s.loading;
      await Promise.resolve();
      expect(a.made()).toBe(2);
      expect(a.s.replaced).toEqual([]);
      const real = baseEntries(view).map((b) => b.view);
      expect(real.map((v) => v.root.alpha)).toEqual([0, 0]);
      after(view, OPENING_BASE_BUILD_WAIT_MS * 2);
      expect(a.made()).toBe(2);
      expect(baseEntries(view).every((b, i) => b.view === real[i])).toBe(true);
      view.destroy();
      // bytes in, but the base still not made OPENING_BASE_BUILD_WAIT_MS after the bound: its stand-in fades in then
      const b = provider({ arrived: true });
      const v2 = new BattleView({ sim: createSim(cfg), art: b.art, audio: new FakeAudio() });
      const slots = baseEntries(v2).map((e) => e.view);
      openingOnScreen(v2);
      after(v2, OPENING_BASE_WAIT_MS);
      after(v2, OPENING_BASE_BUILD_WAIT_MS - 1);
      expect(b.made()).toBe(0);
      after(v2, 1);
      expect(b.made()).toBe(2);
      expect(slots.every((v) => v.root.destroyed)).toBe(true);
      expect(baseEntries(v2).map((e) => e.view.root.alpha)).toEqual([0, 0]);
      v2.destroy();
      // still on the network at the bound: the stand-ins then, as before; the bytes arriving later change nothing
      const c = provider({ arrived: false });
      const v3 = new BattleView({ sim: createSim(cfg), art: c.art, audio: new FakeAudio() });
      openingOnScreen(v3);
      after(v3, OPENING_BASE_WAIT_MS);
      expect(c.made()).toBe(2);
      const standIns = baseEntries(v3).map((e) => e.view);
      c.s.arrived = true;
      after(v3, OPENING_BASE_BUILD_WAIT_MS * 2);
      expect(c.made()).toBe(2);
      // and the sheet's bases cross-fade over them when it lands
      c.s.land();
      await c.s.loading;
      await Promise.resolve();
      expect(c.made()).toBe(4);
      expect(c.s.replaced).toEqual(standIns);
      v3.destroy();
      // each side by its own sheet: a side opening in Bronze whose sheet is still on the network shows its stand-in at
      // the bound, while the Stone side whose bytes are in waits on
      const d = provider({ arrived: false });
      const ages: AgeId[] = [];
      d.art.baseSheetArrived = (age: AgeId): boolean => (ages.push(age), age === 'stone');
      const sim4 = createSim(cfg);
      (sim4.state as unknown as { sides: { ageIndex: number }[] }).sides[1]!.ageIndex = 1;
      const v4 = new BattleView({ sim: sim4, art: d.art, audio: new FakeAudio() });
      openingOnScreen(v4);
      after(v4, OPENING_BASE_WAIT_MS);
      expect(ages.sort()).toEqual(['bronze', 'stone']);
      expect(baseEntries(v4).map((e) => e.pending === true)).toEqual([true, false]);
      after(v4, OPENING_BASE_BUILD_WAIT_MS);
      expect(baseEntries(v4).some((e) => e.pending)).toBe(false);
      expect(d.made()).toBe(2);
      v4.destroy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('W4 review: a base still waiting for its sheet when the battle runs is drawn by its stand-in, and made again from the sheet once it lands', async () => {
    const cfg = config();
    const sim = createSim(cfg);
    let land: () => void = () => undefined;
    let landed = false;
    const loading = new Promise<void>((r) => (land = r));
    const replaced: unknown[] = [];
    const art = Object.assign(new FakeArtProvider(), {
      baseSheetReady: (_age: AgeId): Promise<void> | null => (landed ? null : loading),
      replacedStandIn: (v: unknown) => replaced.push(v),
    });
    const made = (): number => art.calls.filter((c) => c.method === 'createBase').length;
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    expect(made()).toBe(0);
    // the app's art wait gave up: the battle runs, and its bases show (by their stand-ins, the sheet still loading)
    view.setPaused(false);
    view.render(1, 16);
    expect(made()).toBe(2);
    const standIns = baseEntries(view).map((b) => b.view);
    expect(baseEntries(view).some((b) => b.pending)).toBe(false);
    // (a frame counts at most 250 ms)
    view.render(1, 250);
    view.render(1, 250);
    expect(standIns.map((v) => v.root.alpha)).toEqual([1, 1]);
    landed = true;
    land();
    await loading;
    await Promise.resolve();
    expect(made()).toBe(4);
    // the stand-ins fade out over the new bases, then go; the provider hears they no longer stand in (review 2 S-c)
    expect(replaced).toEqual(standIns);
    view.render(1, 200);
    expect(standIns[0]!.root.alpha).toBeCloseTo(1 - 200 / BASE_SWAP_FADE_MS, 1);
    view.render(1, 250);
    expect(standIns.every((v) => v.root.destroyed)).toBe(true);
    view.destroy();
  });

  it('W4 review: a view made mid-match (a turret built) draws its bases by their stand-ins at once, its turrets on their mounts', async () => {
    const cfg = config();
    const sim = createSim(cfg);
    const card = Object.keys(content.turrets).find((id) => content.turrets[id]!.age === 'stone')!;
    (sim.state as unknown as { sides: { turrets: unknown[] }[] }).sides[1]!.turrets[0] = { card, age: 'stone', level: 1, state: 'active', readyTick: 0, attack: { targetId: 0, impactTick: 0, nextAttackTick: 0, lastAttackTick: 0 } };
    let land: () => void = () => undefined;
    let landed = false;
    const loading = new Promise<void>((r) => (land = r));
    const art = Object.assign(new FakeArtProvider(), { baseSheetReady: (_age: AgeId): Promise<void> | null => (landed ? null : loading), turretSheetReady: (): Promise<void> | null => null });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    expect(art.calls.filter((c) => c.method === 'createBase')).toHaveLength(2);
    const bases = baseEntries(view);
    expect(bases.some((b) => b.pending)).toBe(false);
    const turret = (view as unknown as { turrets: Map<string, { view: { root: { x: number; y: number } } }> }).turrets.get('1:0')!;
    const mount = bases[1]!.view.mountPoints()[0]!;
    expect([turret.view.root.x, turret.view.root.y]).toEqual([mount.x, mount.y]);
    landed = true;
    land();
    await loading;
    await Promise.resolve();
    expect(art.calls.filter((c) => c.method === 'createBase')).toHaveLength(4);
    view.destroy();
  });

  it('S2: a stand-in base that evolved before its sheet came in is made again from its new age\'s sheet', async () => {
    const cfg = config();
    const sim = createSim(cfg);
    let land: () => void = () => undefined;
    const stone = new Promise<void>((r) => (land = r));
    const asked: AgeId[] = [];
    // Stone's sheet is slow; Bronze's is in
    const art = Object.assign(new FakeArtProvider(), { baseSheetReady: (age: AgeId): Promise<void> | null => (asked.push(age), age === 'stone' ? stone : null) });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    // the battle runs before Stone's sheet is in: the bases are drawn by their stand-ins
    view.setPaused(false);
    view.render(1, 16);
    const first = (view as unknown as { bases: { view: unknown; age: AgeId; pending?: true }[] }).bases[0]!;
    expect(first.pending).toBeUndefined();
    (sim.state as unknown as { sides: { ageIndex: number }[] }).sides[0]!.ageIndex = 1;
    view.onEvents([{ e: 'ageUp', side: 0, age: 'bronze', tick: 1 } as never]);
    expect(first.age).toBe('bronze');
    land();
    await stone;
    await Promise.resolve();
    const now = (view as unknown as { bases: { view: unknown; age: AgeId }[] }).bases[0]!;
    expect(now.view).not.toBe(first.view);
    expect(now.age).toBe('bronze');
    expect(asked).toContain('bronze');
    view.destroy();
  });

  it('review 2 S-c: a turret drawn by its stand-in is made again from its sheet once that is in, at its mount, under the fading stand-in', async () => {
    const cfg = config();
    const sim = createSim(cfg);
    const card = Object.keys(content.turrets).find((id) => content.turrets[id]!.age === 'stone')!;
    const st = sim.state as unknown as { sides: { turrets: unknown[] }[] };
    st.sides[1]!.turrets[0] = { card, age: 'stone', level: 1, state: 'active', readyTick: 0, attack: { targetId: 0, impactTick: 0, nextAttackTick: 0, lastAttackTick: 0 } };
    let land: () => void = () => undefined;
    const loading = new Promise<void>((r) => (land = r));
    let landed = false;
    const asked: string[] = [];
    const replaced: unknown[] = [];
    const art = Object.assign(new FakeArtProvider(), {
      baseSheetReady: (): Promise<void> | null => null,
      turretSheetReady: (o: { visualId: string }): Promise<void> | null => (asked.push(o.visualId), landed ? null : loading),
      replacedStandIn: (v: unknown) => replaced.push(v),
    });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    const entry = (): { view: { root: { destroyed: boolean; alpha: number; x: number; y: number; scale: { x: number }; parent: unknown } }; outdated: boolean } =>
      (view as unknown as { turrets: Map<string, never> }).turrets.get('1:0')!;
    const first = entry().view;
    expect(asked).toEqual([content.turrets[card]!.visualId]);
    expect(art.calls.filter((c) => c.method === 'createTurret')).toHaveLength(1);
    landed = true;
    land();
    await loading;
    await Promise.resolve();
    const second = entry().view;
    expect(second).not.toBe(first);
    expect(art.calls.filter((c) => c.method === 'createTurret')).toHaveLength(2);
    // the provider hears the stand-in no longer stands in (its live count drops as the fade starts)
    expect(replaced).toEqual([first]);
    // the same mount and facing; the new view goes under the stand-in, which fades out, then goes
    expect([second.root.x, second.root.y, second.root.scale.x]).toEqual([first.root.x, first.root.y, first.root.scale.x]);
    const layer = second.root.parent as { children: unknown[] };
    expect(layer.children.indexOf(second.root)).toBeLessThan(layer.children.indexOf(first.root));
    view.render(1, 200);
    expect(first.root.alpha).toBeCloseTo(1 - 200 / BASE_SWAP_FADE_MS, 1);
    expect(first.root.destroyed).toBe(false);
    view.render(1, 250);
    expect(first.root.destroyed).toBe(true);
    expect(second.root.destroyed).toBe(false);
    view.destroy();
  });

  it('review 2 S-c: a turret whose sheet failed keeps its stand-in; one sold meanwhile is not made again', async () => {
    const cfg = config();
    const sim = createSim(cfg);
    const card = Object.keys(content.turrets).find((id) => content.turrets[id]!.age === 'stone')!;
    const st = sim.state as unknown as { sides: { turrets: unknown[] }[] };
    st.sides[0]!.turrets[0] = { card, age: 'stone', level: 1, state: 'active', readyTick: 0, attack: { targetId: 0, impactTick: 0, nextAttackTick: 0, lastAttackTick: 0 } };
    // the sheet failed: it settles, but is still not in
    const art = Object.assign(new FakeArtProvider(), { baseSheetReady: (): Promise<void> | null => null, turretSheetReady: (): Promise<void> | null => Promise.resolve() });
    const view = new BattleView({ sim, art, audio: new FakeAudio() });
    for (let i = 0; i < 5; i++) await Promise.resolve();
    expect(art.calls.filter((c) => c.method === 'createTurret')).toHaveLength(1);
    view.destroy();
    // in: but the turret is being sold, so it keeps its view
    let land: () => void = () => undefined;
    const loading = new Promise<void>((r) => (land = r));
    let landed = false;
    const art2 = Object.assign(new FakeArtProvider(), { baseSheetReady: (): Promise<void> | null => null, turretSheetReady: (): Promise<void> | null => (landed ? null : loading) });
    const sim2 = createSim(cfg);
    (sim2.state as unknown as { sides: { turrets: unknown[] }[] }).sides[0]!.turrets[0] = { card, age: 'stone', level: 1, state: 'selling', readyTick: 0, attack: { targetId: 0, impactTick: 0, nextAttackTick: 0, lastAttackTick: 0 } };
    const v2 = new BattleView({ sim: sim2, art: art2, audio: new FakeAudio() });
    landed = true;
    land();
    await loading;
    await Promise.resolve();
    expect(art2.calls.filter((c) => c.method === 'createTurret')).toHaveLength(1);
    v2.destroy();
  });

  it('S2: with Reduce motion a base made from a pending one shows at once and a replaced stand-in goes at once; a base already in asks for nothing', async () => {
    const cfg = config();
    // the sheet failed: it settles, but is still not in (asked again, it loads again)
    const art = Object.assign(new FakeArtProvider(), { baseSheetReady: (_age: AgeId): Promise<void> | null => Promise.resolve() });
    const view = new BattleView({ sim: createSim(cfg), art, audio: new FakeAudio(), settings: { reduceMotion: true } });
    const first = baseEntries(view).map((b) => b.view);
    await view.artReady();
    expect(first.every((v) => v.root.destroyed)).toBe(true);
    expect(baseEntries(view).map((b) => [b.pending ?? false, b.view.root.alpha])).toEqual([
      [false, 1],
      [false, 1],
    ]);
    view.destroy();
    let land: () => void = () => undefined;
    let landed = false;
    const loading = new Promise<void>((r) => (land = r));
    const late = Object.assign(new FakeArtProvider(), { baseSheetReady: (_age: AgeId): Promise<void> | null => (landed ? null : loading) });
    const v3 = new BattleView({ sim: createSim(cfg), art: late, audio: new FakeAudio(), settings: { reduceMotion: true } });
    v3.setPaused(false);
    v3.render(1, 16);
    const standIns = baseEntries(v3).map((b) => b.view);
    expect(standIns.map((v) => v.root.alpha)).toEqual([1, 1]);
    landed = true;
    land();
    await loading;
    await Promise.resolve();
    expect(standIns.every((v) => v.root.destroyed)).toBe(true);
    v3.destroy();
    const plain = Object.assign(new FakeArtProvider(), { baseSheetReady: (): Promise<void> | null => null });
    const v2 = new BattleView({ sim: createSim(cfg), art: plain, audio: new FakeAudio() });
    expect(plain.calls.filter((c) => c.method === 'createBase')).toHaveLength(2);
    expect(baseEntries(v2).some((b) => b.pending)).toBe(false);
    v2.destroy();
  });
});
