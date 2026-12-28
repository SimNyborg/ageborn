import { launch, openGame } from './lib.mjs';
const b = await launch();
const { page } = await openGame(b, { build: 'dev' });
const rows = await page.evaluate(async () => {
  const { detailCounterClasses, namedTroops } = await import('/src/ui/screens/model/cards.ts');
  const { unitClass } = await import('/src/core/cardClass.ts');
  const { contentFor } = await import('/src/content/drops.ts');
  const c = contentFor({ signatures: 2 });
  const t = (k) => window.__agebornDev.controller.services?.i18n?.t(k) ?? k;
  const out = [];
  for (const u of Object.values(c.units)) {
    if (!u.signature || !(['gunpowder', 'industrial'].includes(u.age) || ['mammoth_matriarch', 'hydra', 'lindworm'].includes(u.id))) continue;
    const d = detailCounterClasses(c, u, t);
    const weakNamed = [...new Set(u.signature.counters.map((x) => unitClass(c.units[x])))];
    const strongNamed = [...new Set(namedTroops(c, u, t(u.signature.strongKey), t).map((x) => unitClass(x)))];
    const flagW = d.weak.filter((k) => !weakNamed.includes(k));
    out.push(`${u.id.padEnd(18)} rows: strong[${d.strong.join(',')}] weak[${d.weak.join(',')}] | lines: strong[${strongNamed.join(',')}] weak[${weakNamed.join(',')}]${flagW.length ? '  <-- WEAK ROW NOT IN WEAK LINE: ' + flagW : ''}`);
  }
  return out;
});
console.log(rows.join('\n'));
await b.close();
