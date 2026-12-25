/**
 * The lists the gate batches play (`tools/gates/run.sh`), printed comma-separated from the tree, so a card CONTENT
 * changes or a proxy SIG-AI adds is measured without editing the script.
 *
 *   npx tsx tools/gates/lists.ts ages [drop]            the drop's own ages (one G6 batch each; the camps)
 *   npx tsx tools/gates/lists.ts changedages [drop]     the ages where the drop changed a card (one G1 batch each)
 *   npx tsx tools/gates/lists.ts changed <age> [drop]   the cards the drop changed in one age (baseline cards too)
 *   npx tsx tools/gates/lists.ts g1 <age> [drop]        the changed cards with a G1 row (outside the baseline plan)
 *   npx tsx tools/gates/lists.ts g5 [drop]              the drop's exploit proxies (G5)
 *   npx tsx tools/gates/lists.ts g5formats [drop]       G5's formats beyond Short and Standard (drop 2: short.medieval)
 *   npx tsx tools/gates/lists.ts b12 [drop]             the live exploit proxies (G7's B12 rows) and the drop's extra
 *                                                       held balls (`DROP_G7_PROXIES`: drop 1's `line_ball`)
 *   npx tsx tools/gates/lists.ts formations [drop]      the formations the drop switches on (G6)
 *   npx tsx tools/gates/lists.ts formed <age> [drop]    the formations with member cards in one age (G6 per age)
 *   npx tsx tools/gates/lists.ts probes [drop]          G1's probes as card:age[:today|:self] (A18.17.14's G1 note)
 *   npx tsx tools/gates/lists.ts liveread <live|liveRules> [drop]  the G5 proxies read against the live content
 *   npx tsx tools/gates/lists.ts anchor [drop]          a baseline card of the first age (a mirror-only balance run)
 *
 * `drop` defaults to 1. An empty list is an error (exit 1), so a batch never starts on nothing. Drop n is measured
 * against drop n-1 (`referenceContent`: the live content for drop 1), so a later drop lists only its own changes.
 */
import { AGE_ORDER } from '../../src/content';
import { contentFor } from '../../src/content/drops';
import type { AgeId, CardId } from '../../src/contracts';
import { DROP_FORMATS, DROP_G7_PROXIES } from '../exploits';
import { baselinePlan } from '../lib/plans';
import { referenceContent } from '../lib/signatures';
import { EXPLOIT_PROXIES, signatureProxies } from '../proxies';
import { baselineProbes, changedCards } from '../signatures/cards';
import { activeFormations, memberTests } from '../signatures/formations';
import { g1Probes, LIVE_READ_PROXIES } from '../signatures/report';
import { signatureAges } from '../signatures/roles';

export function gateList(args: readonly string[]): string[] {
  const [what, a, b] = args;
  const drop = (x: string | undefined): number => (x === undefined ? 1 : Number.parseInt(x, 10));
  switch (what) {
    case 'ages': {
      const before = new Set(signatureAges(referenceContent(drop(a))));
      return signatureAges(contentFor({ signatures: drop(a) })).filter((x) => !before.has(x));
    }
    case 'changedages': {
      const changed = changedCards(referenceContent(drop(a)), contentFor({ signatures: drop(a) }));
      return AGE_ORDER.filter((x) => changed.some((c) => c.age === x));
    }
    case 'changed':
      if (a === undefined) throw new Error('changed needs an age');
      return changedCards(referenceContent(drop(b)), contentFor({ signatures: drop(b) }), [a as AgeId]).map((c) => c.card);
    case 'g1': {
      if (a === undefined) throw new Error('g1 needs an age');
      const content = contentFor({ signatures: drop(b) });
      const base = baselinePlan(content)[a as AgeId]?.units ?? [];
      return changedCards(referenceContent(drop(b)), content, [a as AgeId]).map((c) => c.card).filter((c) => !base.includes(c));
    }
    case 'g5':
      return [...signatureProxies(drop(a))];
    case 'g5formats':
      return Object.entries(DROP_FORMATS).flatMap(([d, fs]) => (Number(d) <= drop(a) ? [...fs] : []));
    case 'b12':
      return [...EXPLOIT_PROXIES, ...(DROP_G7_PROXIES[drop(a)] ?? [])];
    case 'formations':
      return activeFormations(contentFor({ signatures: drop(a) }));
    case 'formed': {
      if (a === undefined) throw new Error('formed needs an age');
      const content = contentFor({ signatures: drop(b) });
      return activeFormations(content).filter((k) => memberTests(content, k, [a as AgeId]).length > 0);
    }
    case 'probes': {
      const content = contentFor({ signatures: drop(a) });
      const changed = changedCards(referenceContent(drop(a)), content, drop(a) <= 1 ? signatureAges(content) : undefined);
      const picks = drop(a) >= 2 ? baselineProbes(content, baselinePlan(content), changed, [...new Set(changed.map((c) => c.age))]) : [];
      return g1Probes(drop(a), picks).map((p) => `${p.probe}:${content.units[p.probe as CardId]?.age ?? '?'}${p.self === true ? ':self' : p.today === true ? ':today' : ''}`);
    }
    case 'liveread':
      if (a !== 'live' && a !== 'liveRules') throw new Error('liveread needs live or liveRules');
      return Object.entries(LIVE_READ_PROXIES)
        .filter(([, r]) => r.against === a)
        .map(([id]) => id)
        .filter((id) => signatureProxies(drop(b)).includes(id as never));
    case 'anchor': {
      const content = contentFor({ signatures: drop(a) });
      const first = signatureAges(content)[0];
      const card = first === undefined ? undefined : baselinePlan(content)[first]?.units.find((u) => u !== null);
      return card ? [card] : [];
    }
    default:
      throw new Error(`unknown list "${what ?? ''}" (ages, changedages, changed <age>, g1 <age>, g5, g5formats, b12, formations, formed <age>, probes, liveread <live|liveRules>, anchor)`);
  }
}

if (process.argv[1]?.endsWith('lists.ts') === true) {
  const list = gateList(process.argv.slice(2));
  if (list.length === 0) throw new Error(`empty list: ${process.argv.slice(2).join(' ')}`);
  console.log(list.join(','));
}
