/**
 * The foe gold estimator (DESIGN A7.1): bots never see the opponent's gold, so they estimate it from
 * time, the visible Economy research and kills, minus what they saw the opponent spend (units that
 * walked out, turrets, mounts implied by turrets, research items, which are public: A18.5.1).
 *
 * Everything comes from the observation stream, so a human watching the same screen could keep the
 * same tally:
 *
 * - income: passive gold (×2 in Overdrive and Siege) plus Economy research income (never doubled), A18.5.4;
 * - kills: 60% of the victim's cost, 30% while a foe power or Last Stand is hitting, +50% underdog
 *   when the victim's card age is above the foe's age and the foe's Evolve is not available;
 * - summons (Vanguard after an ageUp, Paratroopers after a paradrop telegraph, riders after their
 *   mount falls) cost nothing and pay no bounty, on either side (A2.3 "Summoned units");
 * - spending: research at list price, turrets (modernising gets 50% of the old price back), the mounts a
 *   turret implies, units that appear on the lane; a sold turret refunds 50%;
 * - turret paths (queue item 12 prototype): each rank a foe turret shows was paid at list price, a sold turret
 *   refunds half of its ranks too, and a foe that owns Levy pays its Commons' lower price;
 * - forts (A16.14): a fort or trap that appears was paid at its price; levies are free and pay nothing
 *   when they fall; a bot's own fort that falls with enemies at it pays the foe 50% of its price (a
 *   fort that crumbles alone pays nothing, and the owner never gets loss gold);
 * - the Mint (queue item 42): every payout seen on a foe Mint (its public purse falls by one) earns its gold, and a
 *   Mint that closes after its last payout pays that payout and no bounty; its price stays spent.
 *
 * The estimate over-counts gold sitting in the foe's (invisible) training queue; that is the honest
 * price of not seeing it. Daily modifiers are not observable and are not modelled.
 */
import type { CardId, Observation, RoleGroup } from '@/contracts';
import { BP, MILLI, TICKS_PER_SECOND, incomeMilliPerSec, researchCost, researchPick } from '@/core';
import { stopsShot, type CardBook, type UnitCard } from './book';
import { RankTally, trainCostWith } from './paths';
import type { SeenUnit, View } from './view';

/** Seconds after an ageUp during which new Infantry of that side is assumed to be the free Vanguard. */
const VANGUARD_WINDOW_TICKS = 3 * TICKS_PER_SECOND;
/** Paratroopers land at the telegraph's impact; units of the card this soon after it are summoned. */
const PARADROP_WINDOW_TICKS = 2 * TICKS_PER_SECOND;
/** Riders appear where their mount fell, in the same step. */
const RIDERS_WINDOW_TICKS = TICKS_PER_SECOND;
/** Own units lost this long after a damaging foe power's impact count as power kills (30%). */
const POWER_KILL_WINDOW_TICKS = 4 * TICKS_PER_SECOND;
/** Own units lost this long after the foe's Last Stand started charging count as Last Stand kills. */
const LAST_STAND_WINDOW_TICKS = 2 * TICKS_PER_SECOND;
/** An own fort with an enemy ground unit this close was being attacked: its fall pays the foe (A16.14.2). */
const FORT_CONTEST_MLU = 150 * MILLI;
/** A destroyed fort pays 50% of its price (A16.14.2 `bountyGoldBp`, the content default). */
const FORT_BOUNTY_BP = 5000;

/** A unit or fort seen alive last step. `mintLeft`/`mintDue`: a Mint's purse and the tick of its next payout (queue item 42). */
interface Alive {
  card: CardId;
  mine: boolean;
  contested: boolean;
  mintLeft?: number;
  mintDue?: number;
}

/** Units a side will get for free soon: a card, or any card of a role group. */
interface Expected {
  card: CardId | null;
  group: RoleGroup | null;
  left: number;
  until: number;
}

/** Free units each side is expecting, matched against the units that appear. */
class SummonWatch {
  private items: Expected[] = [];

  expect(e: Expected): void {
    if (e.left > 0) this.items.push(e);
  }

  /** True when a unit of `card` appearing at `tick` is an expected summon (and uses that slot). */
  take(card: UnitCard, tick: number): boolean {
    this.items = this.items.filter((e) => e.left > 0 && tick <= e.until);
    const hit = this.items.find((e) => e.card === card.id || (e.card === null && e.group === card.group));
    if (!hit) return false;
    hit.left -= 1;
    return true;
  }
}

export class FoeGoldEstimator {
  /** Estimated foe gold, milli. */
  gold: number;
  /** Total income and spending seen so far (milli), for the dev viewer. */
  income = 0;
  spent = 0;
  private lastTick = 0;
  private readonly seen = new Set<number>();
  /** Own summoned units: they pay the foe no bounty. */
  private readonly mySummons = new Set<number>();
  private alive = new Map<number, Alive>();
  /** Foe traps already paid for. */
  private readonly foeTraps = new Set<number>();
  private readonly summons: [SummonWatch, SummonWatch] = [new SummonWatch(), new SummonWatch()];
  private readonly telegraphs = new Set<string>();
  /** Foe research items seen starting (research is public, A18.5.1). */
  private readonly foeResearch = new Set<string>();
  private foeTurrets: (CardId | null)[] = [];
  /** Turret paths (queue item 12 prototype): each foe mount's rank seen and the list price its ranks cost (milli). */
  private readonly foeRanks = new RankTally();
  /** Mounts the foe must own, implied by the highest mount holding a turret (mount 0 is free). */
  private foeMounts = 1;
  private ages: [number, number] = [0, 0];
  /** Until this tick, own losses are foe power or Last Stand kills (30%). */
  private powerKillUntil = -1000000;

  constructor(private readonly book: CardBook) {
    this.gold = book.econ.startGold;
  }

  /** Folds one observation into the estimate. Call once per new observation tick, in order. */
  observe(obs: Observation): void {
    const b = this.book;
    const me = obs.side;
    const foe = me === 0 ? 1 : 0;
    const dt = obs.tick - this.lastTick;
    if (dt > 0) {
      let perSec = b.econ.passiveGoldPerSec;
      if (obs.phase === 'overdrive' || obs.phase === 'siege') perSec = Math.trunc((perSec * b.econ.overdriveGoldBp) / BP);
      // Economy research income, never doubled (A18.5.4).
      perSec += incomeMilliPerSec(b.content, obs.foe.research?.owned ?? []);
      this.earn(Math.trunc((perSec * dt) / TICKS_PER_SECOND));
      this.lastTick = obs.tick;
    }

    // Power telegraphs (both sides): paradrops announce summons; foe powers make kills pay 30%.
    for (const t of obs.telegraphs) {
      const key = `${t.side}:${t.power}:${t.impactTick}`;
      if (this.telegraphs.has(key)) continue;
      this.telegraphs.add(key);
      const def = b.powers[t.power];
      const fx = def?.effect;
      const damaging = fx?.kind === 'barrage' || fx?.kind === 'sweep' || fx?.kind === 'stampede' || fx?.kind === 'field' || fx?.kind === 'strike';
      if (t.side !== me && damaging) this.powerKillUntil = Math.max(this.powerKillUntil, t.impactTick + POWER_KILL_WINDOW_TICKS);
      // A2.9.2: every foe cast was paid in gold (list price; Power Hour and research discounts ignored).
      if (t.side !== me && def) this.spend(def.cost * MILLI);
      if (fx?.kind === 'paradrop') {
        this.summons[t.side].expect({ card: fx.card, group: null, left: fx.count, until: t.impactTick + PARADROP_WINDOW_TICKS });
      }
    }
    if (obs.foe.lastStand === 'charging') this.powerKillUntil = Math.max(this.powerKillUntil, obs.tick + LAST_STAND_WINDOW_TICKS);

    // ageUps: the next Vanguard Infantry of that side are free (A2.4).
    const ages: [number, number] = me === 0 ? [obs.me.ageIndex, obs.foe.ageIndex] : [obs.foe.ageIndex, obs.me.ageIndex];
    for (const s of [0, 1] as const) {
      if (ages[s] > this.ages[s]) {
        this.summons[s].expect({ card: null, group: 'infantry', left: b.econ.vanguardCount, until: obs.tick + VANGUARD_WINDOW_TICKS });
      }
    }
    this.ages = ages;

    // Research started (public, A18.5.1), at list price; the −20% underdog discount is ignored.
    const cur = obs.foe.research?.current ?? null;
    for (const id of [...(obs.foe.research?.owned ?? []), ...(cur ? [cur] : [])]) {
      if (this.foeResearch.has(id)) continue;
      this.foeResearch.add(id);
      const p = researchPick(b.content, id);
      if (p) this.spend(researchCost(b.content, p) * MILLI);
    }

    // Turrets built, modernised or sold, and the mounts they imply.
    obs.foe.turrets.forEach((t, m) => {
      const prev = this.foeTurrets[m] ?? null;
      const card = t?.card ?? null;
      if (card === prev) {
        this.spend(this.foeRanks.seen(b.content, m, t?.rank ?? 0));
        return;
      }
      this.foeTurrets[m] = card;
      const prevCost = prev ? (b.turrets[prev]?.cost ?? 0) : 0;
      const credit = Math.trunc((prevCost * b.econ.sellRefundBp) / BP);
      if (!card) {
        this.earn(credit + this.foeRanks.sold(b.content, m));
        return;
      }
      // A Modernise keeps the path; a new turret starts unranked (or shows the ranks it was bought with since).
      this.spend(this.foeRanks.seen(b.content, m, t?.rank ?? 0));
      this.spend(Math.max(0, (b.turrets[card]?.cost ?? 0) - credit));
      while (this.foeMounts <= m) {
        this.spend(b.econ.mountCosts[this.foeMounts] ?? 0);
        this.foeMounts += 1;
      }
    });

    // Traps are always visible (A16.14.3): a new foe trap was paid at its price.
    for (const t of obs.traps ?? []) {
      if (t.side === me || this.foeTraps.has(t.id)) continue;
      this.foeTraps.add(t.id);
      this.spend(b.forts[t.card]?.cost ?? 0);
    }

    // Losses first, so riders that fall off a dead mount this step are expected before they appear.
    const nowAlive = new Map<number, Alive>();
    for (const u of obs.units) {
      if (u.hp <= 0) continue;
      const mine = u.side === me;
      // An own fort with an enemy ground unit at it is under attack; one crumbling alone pays nothing.
      const contested = mine && u.fort !== undefined && obs.units.some((e) => e.side !== me && e.hp > 0 && !e.air && e.fort === undefined && Math.abs(e.p - u.p) <= FORT_CONTEST_MLU);
      const a: Alive = { card: u.card, mine, contested };
      if (u.mintLeft !== undefined) {
        a.mintLeft = u.mintLeft;
        a.mintDue = obs.tick + (u.mintInTicks ?? 0);
        // The foe's Mint paid out since the last look: its purse is public.
        const prev = this.alive.get(u.id)?.mintLeft;
        if (!mine && prev !== undefined && u.mintLeft < prev) this.earn((prev - u.mintLeft) * this.mintPayout(u.card));
      }
      nowAlive.set(u.id, a);
    }
    for (const [id, u] of this.alive) {
      if (nowAlive.has(id)) continue;
      // A Mint gone on its last payout's tick closed: that payout went to its owner, and nobody got a bounty.
      if (u.mintLeft === 1 && u.mintDue !== undefined && obs.tick >= u.mintDue) {
        if (!u.mine) this.earn(this.mintPayout(u.card));
        continue;
      }
      const card = b.units[u.card];
      if (!card) continue;
      if (card.riders) {
        this.summons[u.mine ? me : foe].expect({ card: card.riders.card, group: null, left: card.riders.count, until: obs.tick + RIDERS_WINDOW_TICKS });
      }
      if (!u.mine || this.mySummons.delete(id)) continue;
      if (card.fort) {
        if (u.contested) this.earn(Math.trunc((card.cost * FORT_BOUNTY_BP) / BP));
        continue;
      }
      this.earn(this.bounty(card, obs));
    }
    this.alive = nowAlive;

    // New units: the foe paid for its own unless they are summons; own summons are remembered.
    for (const u of obs.units) {
      if (u.hp <= 0 || this.seen.has(u.id)) continue;
      this.seen.add(u.id);
      const card = b.units[u.card];
      if (!card) continue;
      // Levies are free summons (A16.14.3): no gold spent, no bounty when they fall.
      const free = card.levy || this.summons[u.side].take(card, obs.tick);
      if (u.side === me) {
        if (free) this.mySummons.add(u.id);
      } else if (!free) {
        // A squad member is its share of the card's price (X0 M1); Levy lowers a Common's (queue item 12 prototype).
        this.spend(trainCostWith(b.content, obs.foe.research?.owned ?? [], card.id, card.memberCost));
      }
    }
  }

  /** The foe's bounty for one of the bot's units (A2.3): 60%, 30% for power kills, +50% underdog. */
  private bounty(card: UnitCard, obs: Observation): number {
    const e = this.book.econ;
    // Bounty Hunters raise the foe's bounty rate (A18.5.4).
    let rate = e.bountyGoldBp;
    for (const id of obs.foe.research?.owned ?? []) {
      for (const fx of researchPick(this.book.content, id)?.effects ?? []) if (fx.kind === 'bounty') rate += fx.addBp;
    }
    let gold = Math.trunc((card.memberCost * (obs.tick <= this.powerKillUntil ? e.powerKillGoldBp : rate)) / BP);
    // The foe's Evolve is available from a full XP bar (in its final age no card can out-age it).
    const foeAge = obs.ages?.[obs.foe.ageIndex];
    const foeAgeIndex = foeAge ? this.book.ageOrder.indexOf(foeAge) : obs.foe.ageIndex;
    if (card.ageIndex > foeAgeIndex && obs.foe.xpBp < BP) gold = Math.trunc((gold * (BP + e.underdogBp)) / BP);
    return gold;
  }

  /** One payout of a Mint card, milli-gold (0 for any other card). */
  private mintPayout(card: CardId): number {
    return (this.book.content.forts[card]?.mint?.goldPerPayout ?? 0) * MILLI;
  }

  private earn(milli: number): void {
    this.income += milli;
    this.gold += milli;
  }

  private spend(milli: number): void {
    this.spent += milli;
    this.gold = Math.max(0, this.gold - milli);
  }
}

// ---------------------------------------------------------------------------------------------
// Threats (DESIGN A18.17.11 "Threats", docs/signatures/ai-1.md task 2)
//
// How much a seen enemy threatens, read from the public lane: a charging troop's next hit is the charge, a raider
// runs past the bot's shooters for its base, and a closed testudo shrugs off shots its shields stop. Only drop-1
// cards and the observation fields the sim reports for them (`charging`, `testudo`) move a weight off ×1, so on live
// content every threat is the unit's card value, as before (A18.17.13).

/** A charging troop counts double: its next hit is the charge (×2 and a knockback, A18.17.3). */
export const CHARGE_THREAT_BP = 20000;
/** A closing or closed testudo counts this much more while the bot's answers near it are ranged-only (A18.17.6). */
export const SHELL_THREAT_BP = 15000;
/** Own troops this close to a shell are its answers. */
export const SHELL_ANSWER_MLU = 300 * MILLI;

/**
 * The bot's answers near a shell are ranged-only: it has ground troops within {@link SHELL_ANSWER_MLU} of the
 * shell and the shell's shields stop every one's shot (no melee to open it, no blast, fire, laser or siege bolt).
 */
export function rangedOnlyAnswers(shell: SeenUnit, mine: readonly SeenUnit[]): boolean {
  const t = shell.def?.sig?.testudo;
  if (!t) return false;
  let any = false;
  for (const m of mine) {
    if (m.air || (m.p > shell.p ? m.p - shell.p : shell.p - m.p) > SHELL_ANSWER_MLU) continue;
    if (!stopsShot(t.shield, m.def?.shot ?? null)) return false;
    any = true;
  }
  return any;
}

/** A seen enemy's threat weight, bp of its card value (10,000 for every unit of live content). */
export function threatBp(u: SeenUnit, mine: readonly SeenUnit[]): number {
  if (u.charging) return CHARGE_THREAT_BP;
  if ((u.testudo === 'closing' || u.testudo === 'closed') && rangedOnlyAnswers(u, mine)) return SHELL_THREAT_BP;
  return BP;
}

/** A seen enemy's card value weighted by its threat (whole gold). */
export function threatValue(u: SeenUnit, mine: readonly SeenUnit[]): number {
  const bp = threatBp(u, mine);
  return bp === BP ? u.value : Math.trunc((u.value * bp) / BP);
}

/**
 * A raider nothing stops before the bot's gate (A18.17.3, A18.17.11): it is a raider, on the ground, and no own
 * melee troop (`UnitCard.melee`) and no built own wall, tower or camp stands between it and the gate. Own ranked
 * troops and supports never block it, so it runs past them for the base.
 */
export function raiderUnblocked(u: SeenUnit, v: Pick<View, 'mine' | 'myForts'>): boolean {
  if (u.air || u.def?.sig?.raider !== true) return false;
  for (const m of v.mine) if (!m.air && m.def?.melee === true && m.p <= u.p) return false;
  for (const f of v.myForts) if (!f.scaffold && f.p <= u.p) return false;
  return true;
}

/**
 * The enemy value that threatens the bot's gate now (A7.2 f_pressure's "enemy value within 480 lu of own gate"),
 * weighted by threat: every enemy within `radius` at its threat value. Live content: the plain value sum.
 */
export function gateThreat(v: Pick<View, 'foes' | 'mine'>, radius: number): number {
  let sum = 0;
  for (const u of v.foes) if (u.p >= 0 && u.p <= radius) sum += threatValue(u, v.mine);
  return sum;
}

/**
 * Raiders are base threats (A18.17.11): every unblocked raider in the bot's half beyond `radius` (up to `mid`,
 * milli-lu) counts at its card value wherever it stands, since its run ends at the base. The brain reads it for the
 * base's own defence (turrets and mounts), not as urgency: measured on drop 1, raider urgency made the bot spend
 * every coin at once and trickle lone blockers into the raid (see docs/signatures/reports/ai.md). 0 on live content.
 */
export function raidThreat(v: Pick<View, 'foes' | 'mine' | 'myForts'>, radius: number, mid: number): number {
  let sum = 0;
  for (const u of v.foes) if (u.p > radius && u.p <= mid && raiderUnblocked(u, v)) sum += u.value;
  return sum;
}
