/**
 * A drop-3-shaped test content for GATES-3's tools (docs/signatures/PLAN-3.md 6.10), built on drop 2's content until
 * CONTENT-3's overlay (`raw/signatures/drop3.ts`, milestones C3a and C3b) lands: the drop-3 fields of A18.17.18 on the
 * cards the roster names (starting values), every Modern, Future and Cosmic card with the roster's family and a named
 * counter, and the variants (Flying `carpet`, Heal `repair` and `mend`, Summon `decoys` and `brood`).
 *
 * The merged Future does not exist yet (item 15's `merge15` overlay is not built), so the ex-Cosmic cards keep their
 * own age here: the Future's 40 cards are this fixture's Future plus its Cosmic. The tools work per age, so that
 * changes nothing for them; the variant count of the merged age is proved on hand-made rows in
 * `tests/integrity/signatures.test.ts`.
 *
 * It checks the tools' plumbing only: the sim reads these fields once K3a and K3b land, and the numbers come from the
 * real overlay. Hash `<drop 2 hash>~drop3fixture`.
 */
import type { AbilityDef, AttackDef, CardId, CompiledContent, SignatureDef, SignatureFamily, UnitDef } from '../../src/contracts';
import { contentFor } from '../../src/content/drops';

/** The roster's family per card (A18.17.18), with its variant where it has one. */
export const DROP3_FAMILIES: Readonly<Record<string, readonly [SignatureFamily, string?]>> = {
  // Modern: 20 cards over 19 families
  trench_raider: ['cleave'], rifleman: ['snag'], tankette: ['momentum'], bazooka_trooper: ['shatter'], radio_operator: ['callIn'],
  gyrocopter: ['flying'], behemoth_tank: ['hardened'], commando: ['raider'], sandbag_carrier: ['cover'], smg_squad: ['squad'],
  rifle_grenadier: ['lob'], assault_gun: ['shove'], mortar_team: ['longRange'], sticky_bomber: ['fuse'], combat_medic: ['heal'],
  bulldog_sergeant: ['frenzy'], dive_bomber: ['dive'], bulldozer: ['overrun'], ghillie_sniper: ['aimedShot'], sky_fortress: ['flying', 'carpet'],
  // the Future (the City)
  photon_knight: ['barrier'], pulse_trooper: ['snag'], walker_mech: ['reach'], rail_gunner: ['pierce'], repair_drone: ['heal', 'repair'],
  emp_saboteur: ['emp'], chrono_titan: ['daze'], android_pair: ['squad'], barrier_trooper: ['cover'], hover_bike: ['raider'],
  needle_gunner: ['shatter'], crab_mech: ['hardened'], arc_lobber: ['longRange'], plasma_lancer: ['burn'], overclock_engineer: ['aura'],
  holo_projector: ['summon', 'decoys'], jetpack_trooper: ['flying'], particle_cannon: ['aimedShot'], overload_android: ['frenzy'], drone_carrier: ['riders'],
  // the Future (the Fleet and the Moon; the Cosmic age until the merge)
  star_legionnaire: ['shove'], ion_ranger: ['ricochet'], hover_tank: ['momentum'], graviton_halberdier: ['hook'], starwarden: ['warCry'],
  warp_stalker: ['leap'], mothership: ['callIn'], crystal_guard: ['deathBlast'], void_skimmer: ['overrun'], moonlings: ['backstep'],
  nova_thrower: ['lob'], asteroid_golem: ['cleave'], star_mortar: ['volley'], antimatter_rifler: ['focus'], bio_weaver: ['heal', 'mend'],
  void_whisperer: ['dread'], star_fighter: ['dive'], swarm_matron: ['summon', 'brood'], gravity_sage: ['sunder'], star_leviathan: ['cone'],
};

/** The cards whose cycle waits for enemies to come close (A18.17.18 "Primed"). */
export const DROP3_PRIMED: readonly CardId[] = ['dive_bomber', 'star_fighter', 'emp_saboteur', 'chrono_titan', 'gravity_sage'];

/** The named counters the fixture's scenarios read (A18.17.18's tables); other cards name the next card of their age. */
const COUNTERS: Readonly<Record<string, readonly CardId[]>> = {
  sticky_bomber: ['ghillie_sniper', 'trench_raider'],
  dive_bomber: ['rifleman', 'bazooka_trooper'],
  star_fighter: ['moonlings', 'nova_thrower'],
  barrier_trooper: ['emp_saboteur', 'needle_gunner', 'arc_lobber'],
  sandbag_carrier: ['rifle_grenadier', 'mortar_team'],
  crystal_guard: ['ion_ranger', 'nova_thrower'],
  void_skimmer: ['hover_tank', 'graviton_halberdier'],
  bulldozer: ['bazooka_trooper', 'tankette'],
  tankette: ['bazooka_trooper', 'sticky_bomber', 'smg_squad'],
  hover_tank: ['graviton_halberdier', 'star_legionnaire'],
  assault_gun: ['bazooka_trooper', 'gyrocopter'],
  star_mortar: ['void_skimmer', 'warp_stalker'],
  gravity_sage: ['star_mortar', 'warp_stalker'],
};

const DIVE_BOMB: AbilityDef = {
  kind: 'dive', everyMs: 6000, searchLu: 300, minTargets: 2, telegraphMs: 2000, shape: 'bomb', halfLu: 50, damage: 170,
  dmgType: 'blast', maxTargets: 6, sideLockoutMs: 2000, escortLu: 60,
};
const DIVE_STRAFE: AbilityDef = {
  kind: 'dive', everyMs: 8000, searchLu: 200, minTargets: 2, telegraphMs: 2000, shape: 'strafe', halfLu: 60, damage: 70,
  dmgType: 'laser', maxTargets: 4, sideLockoutMs: 2000,
};
const FUSE: NonNullable<AttackDef['fuse']> = { delayMs: 2000, nowBp: 3000, blastBp: 7000, radius: 40, needsPlanter: true };

let cached: CompiledContent | null = null;

/** Drop 2's content with drop 3's fields (see the module doc). */
export function drop3Fixture(): CompiledContent {
  if (cached) return cached;
  // drop 2's eight ages by name (MERGE15 push 57): the fixture keeps the Future and Cosmic as two ages
  const base = contentFor({ signatures: 2, unmerged: true });
  const units: Record<CardId, UnitDef> = { ...base.units };
  for (const age of ['modern', 'future', 'cosmic'] as const) {
    const cards = Object.values(base.units).filter((u) => u.age === age && u.hidden !== true && u.group !== 'fort');
    cards.forEach((u, i) => {
      const fam = DROP3_FAMILIES[u.id];
      if (!fam) throw new Error(`drop3Fixture: no family for ${age} card ${u.id}`);
      const next = cards[(i + 1) % cards.length] as UnitDef;
      const signature: SignatureDef = {
        family: fam[0],
        strongKey: `card.${u.id}.strong`,
        weakKey: `card.${u.id}.weak`,
        counters: [...(COUNTERS[u.id] ?? [next.id])],
        ...(fam[1] === undefined ? {} : { variant: fam[1] }),
        ...(DROP3_PRIMED.includes(u.id) ? { primed: true as const } : {}),
      };
      units[u.id] = { ...u, signature };
    });
  }
  const set = (id: CardId, f: (u: UnitDef) => UnitDef): void => {
    const u = units[id];
    if (!u) throw new Error(`drop3Fixture: no unit ${id}`);
    units[id] = f(u);
  };
  const attack0 = (f: (a: AttackDef) => AttackDef) => (u: UnitDef): UnitDef => ({ ...u, attacks: u.attacks.map((a, i) => (i === 0 ? f(a) : a)) });
  const addAbility = (ab: AbilityDef) => (u: UnitDef): UnitDef => ({ ...u, abilities: [...u.abilities, ab] });
  // Fuse and Dive (K3a)
  set('sticky_bomber', attack0((a) => ({ ...a, fuse: FUSE })));
  set('dive_bomber', addAbility(DIVE_BOMB));
  set('star_fighter', addAbility(DIVE_STRAFE));
  // The EMP switch, heal tags, the pulse status, the volley row, the splash stagger (K3b)
  set('sandbag_carrier', (u) => ({ ...u, formation: 'cover', abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['bullet', 'pierce'] }] }));
  set('barrier_trooper', (u) => ({
    ...u,
    formation: 'cover',
    abilities: [...u.abilities.filter((a) => a.kind !== 'resist'), { kind: 'cover', behindLu: 60, bp: 2500, stops: ['laser', 'bullet', 'pierce'], hardlight: true }],
  }));
  set('emp_saboteur', (u) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'emp' ? { ...a, everyMs: 8000, triggerRadius: 120, radius: 120, stunMs: 1500, hardlightOffMs: 3000 } : a)) }));
  set('repair_drone', (u) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, tags: ['mech'] } : a)) }));
  set('bio_weaver', (u) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, tags: ['bio'] } : a)) }));
  set('gravity_sage', (u) => ({
    ...u,
    abilities: u.abilities.map((a) =>
      a.kind === 'timeStop' ? { ...a, everyMs: 14000, radius: 120, freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'mark', magnitudeBp: 2000, durationMs: 4000 }] } : a,
    ),
  }));
  set('star_mortar', attack0((a) => ({ ...a, damage: 47, volley: 3, volleyStepLu: 40, splashRadius: 25 })));
  set('assault_gun', attack0((a) => ({ ...a, damage: 79, shove: { every: 3, knockback: 0 } })));
  // Drop-1 and drop-2 families on drop-3 cards; the Long Shot's Snag (item 51 7.7)
  set('pulse_trooper', attack0((a) => ({ ...a, onHit: [...(a.onHit ?? []), { kind: 'slow', magnitudeBp: 2000, durationMs: 1000 }] })));
  for (const id of ['tankette', 'hover_tank']) {
    set(id, (u) => ({ ...u, abilities: [...u.abilities.filter((a) => a.kind !== 'firstHitBonus'), { kind: 'firstHitBonus', multBp: 20000, knockback: 0, idleResetMs: 0, runUpLu: 120, chargeSpeedBp: 5000 }] }));
  }
  for (const id of ['commando', 'hover_bike']) set(id, addAbility({ kind: 'raider' }));
  set('bulldozer', addAbility({ kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 }));
  set('void_skimmer', addAbility({ kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }));
  set('moonlings', addAbility({ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }));
  set('crystal_guard', (u) => ({ ...u, abilities: [...u.abilities.filter((a) => a.kind !== 'onDeathExplode'), { kind: 'onDeathExplode', damage: 120, radius: 60 }] }));
  set('plasma_lancer', attack0((a) => ({ ...a, onHit: [...(a.onHit ?? []), { kind: 'burn', magnitudeBp: 1500, durationMs: 3000 }] })));
  set('antimatter_rifler', attack0((a) => ({ ...a, focus: { stepBp: 3000, maxBp: 25000, resetMs: 2000 } })));
  set('behemoth_tank', addAbility({ kind: 'hardened', perHit: 17 }));
  set('crab_mech', addAbility({ kind: 'hardened', perHit: 16 }));
  set('bazooka_trooper', attack0((a) => ({ ...a, shatter: true })));
  set('needle_gunner', attack0((a) => ({ ...a, shatter: true })));
  set('ghillie_sniper', attack0((a) => ({ ...a, windupPct: 70, aim: true })));
  // Formations (A18.17.18): cover Sandbag Carrier and Barrier Trooper (above); shove Deckhand; reach Walker Mech and
  // Can Opener; beast Swarmling
  set('star_legionnaire', (u) => ({ ...u, formation: 'shove', attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, shove: { every: 3, knockback: 0 } } : a)) }));
  for (const id of ['walker_mech', 'graviton_halberdier']) set(id, (u) => ({ ...u, formation: 'reach' }));
  set('swarmling', (u) => ({ ...u, formation: 'beast' }));
  cached = Object.freeze({ ...base, units, hash: `${base.hash}~drop3fixture` }) as CompiledContent;
  return cached;
}
