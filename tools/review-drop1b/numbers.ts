/** REVIEW job 9b: prints the drop-1 numbers a player's strings name (compiled content, drop 1). */
import { contentFor } from '@/content/drops';
const c = contentFor({ signatures: 1 }) as any;
const ids = ['bonker','hoplite','belly_bowman','crossbowman','elk_chieftain','aulos_piper','herald','kennel_master','beast_caller','war_hound','cave_pup','brigand','torch_runner','thracian_raider','scorpion','mangonel_cart','ursa_paladin','woolly_rhino','war_elephant','bolas_thrower','longbowman','flailman','boulder_hurler','legion','tuskback','war_chariot','destrier_knight','hunting_wolves','siege_belfry','wooden_horse','bronze_colossus','mammoth_matriarch','hide_shield','shield_bearer','footman','squire_pair','spear_hunter','phalangite','pikeman','lindworm'];
const units = c.units as Record<string, any>;
for (const id of ids) {
  const u = units[id];
  if (!u) { console.log(id, 'MISSING'); continue; }
  const a = u.attacks?.map((x: any) => ({ dmg: x.damage, int: x.intervalMs, wu: x.windupPct, rng: x.range, min: x.minRange, air: x.hitsAir, gnd: x.hitsGround, type: x.dmgType, base: x.vsBaseDamage, pierce: x.pierce, splash: x.splash ?? x.splashLu, cleave: x.cleave, shove: x.shove, mods: x.mods, onHit: x.onHit, sfx: x.sfx, shatter: x.shatter, coverPass: x.coverPass }));
  console.log(JSON.stringify({ id, cost: u.cost, hp: u.hp, speed: u.speed, pop: u.pop, rel: u.released, ab: u.abilities, a, riders: u.riders, squad: u.squad }));
}
