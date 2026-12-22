// REVIEW job 9: the Army screens on drop 1. node ui.mjs OUT [vw vh] [steps...]
// steps: click:<text> | sel:<css> | shot:<name> | wait:<ms> | eval:<js>
import fs from 'node:fs';
import { launch } from './game.mjs';
const [out, vw = '844', vh = '390', ...steps] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const { b, p, errs } = await launch({ vw: +vw, vh: +vh, dpr: 2 });
for (const s of steps) {
  const [k, ...rest] = s.split(':'); const v = rest.join(':');
  try {
    if (k === 'click') await p.getByText(v, { exact: false }).first().click({ timeout: 5000 });
    else if (k === 'sel') await p.locator(v).first().click({ timeout: 5000 });
    else if (k === 'shot') await p.screenshot({ path: `${out}/${v}.png` });
    else if (k === 'wait') await p.waitForTimeout(+v);
    else if (k === 'eval') console.log(JSON.stringify(await p.evaluate(v)));
    await p.waitForTimeout(k === 'shot' ? 0 : 700);
  } catch (e) { console.log('step failed', s, String(e).slice(0, 200)); }
}
console.log(JSON.stringify(errs.slice(0, 5)));
await b.close();
