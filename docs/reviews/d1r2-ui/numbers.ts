/**
 * REVIEW D1R2-UI: every number in a drop-1 card text, Strong/Weak line, keyword rule and caption, against the
 * compiled drop-1 content. Run from the repo root: `npx tsx --tsconfig tsconfig.json docs/reviews/d1r2-ui/numbers.ts`.
 * Review evidence only (not part of the build or the test suite).
 */
import { contentFor } from '@/content/drops';
import contentEn from '@/i18n/content.en.json';
import tutorialEn from '@/i18n/tutorial.en.json';

type Flat = Record<string, string>;
function flatten(o: unknown, p = '', out: Flat = {}): Flat {
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    const key = p ? `${p}.${k}` : k;
    if (typeof v === 'string') out[key] = v;
    else flatten(v, key, out);
  }
  return out;
}
const S = { ...flatten(contentEn), ...flatten(tutorialEn) };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const c: any = contentFor({ signatures: 1 });
const AGES = new Set(['stone', 'bronze', 'medieval']);

let fails = 0;
let checks = 0;
const rows: string[] = [];
function check(id: string, what: string, text: number, data: number, tol = 0): void {
  checks++;
  const ok = Math.abs(text - data) <= tol;
  if (!ok) fails++;
  rows.push(`${ok ? 'PASS' : 'FAIL'}  ${id.padEnd(20)} ${what.padEnd(34)} text ${text}  data ${data}`);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
for (const u of Object.values<any>(c.units)) {
  if (!AGES.has(u.age) || !u.signature || u.released === false) continue;
  const desc = S[u.descKey] ?? '';
  const a0 = u.attacks[0] ?? {};
  const ab = (k: string) => u.abilities.find((x: { kind: string }) => x.kind === k);
  const slow = (a0.onHit ?? []).find((x: { kind: string }) => x.kind === 'slow');
  const num = (re: RegExp) => {
    const m = desc.match(re);
    return m ? Number(m[1]) : null;
  };
  let n: number | null;
  // "every N s": the card's periodic ability
  if ((n = num(/[Ee]very (\d+) s/)) !== null) {
    const per = ab('summon') ?? ab('timeStop') ?? ab('periodicShieldAura') ?? ab('callStrike');
    check(u.id, 'every N s', n, per ? per.everyMs / 1000 : NaN);
  }
  if (slow && (n = num(/slows? by (\d+)%/)) !== null) check(u.id, 'slow %', n, slow.magnitudeBp / 100);
  if (slow && (n = num(/% for ([\d.]+) s/)) !== null) check(u.id, 'slow seconds', n, slow.durationMs / 1000);
  if ((n = num(/is (\d+) weaker/)) !== null) check(u.id, 'Hardened per hit', n, ab('hardened')?.perHit ?? NaN);
  if ((n = num(/steals (\d+) gold/)) !== null) check(u.id, 'plunder gold', n, ab('raider')?.plunderGold ?? NaN);
  if ((n = num(/about ([\d.]+) s/)) !== null) check(u.id, 'aim time (interval × windup)', n, (a0.intervalMs * a0.windupPct) / 100000, 0.06);
  if ((n = num(/closer than (\d+)/)) !== null) check(u.id, 'minimum range', n, a0.minRange ?? NaN);
  if ((n = num(/within (\d+)/)) !== null) check(u.id, 'search range', n, ab('callStrike')?.searchRange ?? NaN);
  if ((n = num(/up to (\d+) in a row/)) !== null) check(u.id, 'pierce count', n, a0.pierce?.count ?? NaN);
  if ((n = num(/stuns nearby enemies for (\d+) s/)) !== null) check(u.id, 'stun seconds', n, ab('timeStop').freezeMs / 1000);
  if ((n = num(/(\d+)% harder against armou?red/)) !== null) {
    const m = (a0.mods ?? []).find((x: { vs: string }) => x.vs === 'armored');
    check(u.id, 'vs armored bonus %', n, m ? m.bp / 100 - 100 : NaN);
  }
  if ((n = num(/\+(\d+)% attack speed/)) !== null) check(u.id, 'aura attack speed %', n, ab('aura').status.magnitudeBp / 100);
  if ((n = num(/\+(\d+)% damage/)) !== null) check(u.id, 'aura damage %', n, ab('aura').status.magnitudeBp / 100);
  if ((n = num(/move (\d+)% (?:slower|faster)/)) !== null) {
    const a = ab('aura') ?? ab('periodicShieldAura');
    check(u.id, 'move % (aura or cry)', n, (a.status?.magnitudeBp ?? a.statuses[0].magnitudeBp) / 100);
  }
  if ((n = num(/for (\d+) s\b(?!.*every)/)) !== null && ab('periodicShieldAura')) check(u.id, 'cry seconds', n, ab('periodicShieldAura').durationMs / 1000);
  if ((n = num(/for (\d+) HP per second/)) !== null) check(u.id, 'heal per second', n, ab('heal').hpPerSec);
  if (ab('frenzy') && (n = num(/(\d+)% more damage/)) !== null) check(u.id, 'frenzy damage %', n, ab('frenzy').damageBp / 100);
  const mark = (a0.onHit ?? []).find((x: { kind: string }) => x.kind === 'mark');
  if (mark && (n = num(/takes (\d+)% more damage/)) !== null) check(u.id, 'sunder %', n, mark.magnitudeBp / 100);
  if (mark && (n = num(/more damage for (\d+) s/)) !== null) check(u.id, 'sunder seconds', n, mark.durationMs / 1000);
  if ((n = num(/(\d+)% less damage/)) !== null) check(u.id, 'testudo cut %', n, ab('testudo').bp / 100);
  if (/sweep two|cleaves two/.test(desc)) check(u.id, 'cleave count', 2, a0.cleave?.count ?? NaN);
  if (/deals double|deal double/.test(desc) && ab('firstHitBonus')) check(u.id, 'charge ×', 2, ab('firstHitBonus').multBp / 10000);
  if (/where its \w+ deals double|there deals double/.test(desc)) check(u.id, 'base damage ×', 2, a0.vsBaseDamage / a0.damage, 0.15);
  if (/Quarter damage to bases/.test(desc)) check(u.id, 'base share', 0.25, a0.vsBaseDamage / a0.damage, 0.03);
  if (/[Hh]alf damage to bases/.test(desc)) check(u.id, 'base share', 0.5, a0.vsBaseDamage / a0.damage, 0.03);
  if (/two at a time/.test(desc)) check(u.id, 'summons alive', 2, ab('summon').maxAlive);
}
// the War Cry keyword rule's range against the criers of drop 1
const cries = Object.values<any>(c.units).filter((u) => AGES.has(u.age) && u.abilities.some((x: { kind: string }) => x.kind === 'periodicShieldAura')).map((u) => u.abilities.find((x: { kind: string }) => x.kind === 'periodicShieldAura').everyMs / 1000);
const wc = S['kw.warCry.rule']!.match(/Every (\d+)-(\d+) s/);
if (wc) {
  check('kw.warCry.rule', 'range low (drop-1 criers)', Number(wc[1]), Math.min(...cries));
  check('kw.warCry.rule', 'range high (drop-1 criers)', Number(wc[2]), Math.max(...cries));
}
console.log(rows.join('\n'));
console.log(`\n${checks} checks, ${fails} fail`);
