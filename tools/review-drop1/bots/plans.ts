import { contentFor } from '@/content/drops';
import { generalPlan } from '../../signatures/rows';
const c = contentFor({ signatures: 1 });
for (const g of ['echo','pip','kettle','moss','ledger','boomsworth','twins','rook','tempest','warden']) {
  const p = generalPlan(c, g);
  console.log(g, p ? ['stone','bronze','medieval'].map(a => a + ':' + (p as any)[a].units.join(',')).join(' | ') : 'null (baseline)');
}
