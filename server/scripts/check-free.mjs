// check:free (item 41 design 2.1): the board Worker's config may use only Workers Free products. Fails on anything
// outside the allow-list: R2, Queues, AI, Vectorize, Hyperdrive, Browser Rendering, Logpush, custom domains or routes
// (a domain costs money), CPU-limit settings (paid only), `new_classes` (the paid Durable Object storage), and any key
// this check does not know (a new binding type is refused until someone has checked it is free).
// Usage: node scripts/check-free.mjs [board.wrangler.toml]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = process.argv[2] ?? fileURLToPath(new URL('../board.wrangler.toml', import.meta.url));
const text = readFileSync(file, 'utf8');

/** A minimal TOML reader for what a wrangler config uses: tables, arrays of tables, strings, booleans, numbers, arrays. */
function parse(src) {
  const root = {};
  let cur = root;
  const lines = src.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    let line = lines[i].replace(/^\s+/, '');
    if (!line || line.startsWith('#')) continue;
    let m;
    if ((m = /^\[\[([^\]]+)\]\]\s*(#.*)?$/.exec(line))) {
      const keys = m[1].split('.').map((k) => k.trim().replace(/^"|"$/g, ''));
      let t = root;
      for (const k of keys.slice(0, -1)) t = t[k] ??= {};
      const last = keys.at(-1);
      (t[last] ??= []).push((cur = {}));
      continue;
    }
    if ((m = /^\[([^\]]+)\]\s*(#.*)?$/.exec(line))) {
      cur = root;
      for (const k of m[1].split('.').map((k) => k.trim().replace(/^"|"$/g, ''))) cur = cur[k] ??= {};
      continue;
    }
    if ((m = /^("?[\w.-]+"?)\s*=\s*(.*)$/.exec(line))) {
      let value = m[2];
      // a multi-line array
      while (value.trim().startsWith('[') && (value.match(/\[/g) || []).length > (value.match(/\]/g) || []).length) value += lines[++i];
      cur[m[1].replace(/^"|"$/g, '')] = value.replace(/\s+#.*$/, '').trim();
      continue;
    }
    throw new Error(`check:free: cannot read line ${i + 1}: ${line}`);
  }
  return root;
}

const cfg = parse(text);
const problems = [];
const ALLOWED_TOP = new Set(['name', 'main', 'compatibility_date', 'compatibility_flags', 'tsconfig', 'workers_dev', 'preview_urls', 'vars', 'alias', 'durable_objects', 'migrations', 'observability', 'keep_vars', 'minify', 'send_metrics']);
const PAID = {
  r2_buckets: 'R2',
  queues: 'Queues',
  ai: 'Workers AI',
  vectorize: 'Vectorize',
  hyperdrive: 'Hyperdrive',
  browser: 'Browser Rendering',
  logpush: 'Logpush',
  tail_consumers: 'Tail Workers',
  routes: 'routes',
  route: 'a route',
  limits: 'CPU-limit settings (paid only)',
  analytics_engine_datasets: 'Analytics Engine',
  unsafe: 'unsafe bindings',
  services: 'service bindings',
  d1_databases: 'D1',
  kv_namespaces: 'KV',
  dispatch_namespaces: 'Workers for Platforms',
  mtls_certificates: 'mTLS',
  workflows: 'Workflows',
  containers: 'Containers',
  placement: 'Smart Placement',
  triggers: 'cron triggers (nothing runs on a schedule)',
  env: 'environments (one config, checked here)',
};
for (const k of Object.keys(cfg)) {
  if (PAID[k]) problems.push(`${k}: ${PAID[k]} is not allowed on the board`);
  else if (!ALLOWED_TOP.has(k)) problems.push(`${k}: not on the allow-list (check it is free, then add it here)`);
}
if (cfg.workers_dev !== undefined && cfg.workers_dev !== 'true') problems.push('workers_dev must be true: the free workers.dev address is the only one');
for (const b of cfg.durable_objects?.bindings ?? []) {
  for (const k of Object.keys(b)) if (!['name', 'class_name'].includes(k)) problems.push(`durable_objects.bindings.${k}: only name and class_name (no script_name, no other Worker)`);
}
const sqlite = new Set();
for (const m of cfg.migrations ?? []) {
  for (const k of Object.keys(m)) {
    if (k === 'new_classes') problems.push('migrations.new_classes: the paid Durable Object storage; use new_sqlite_classes');
    else if (!['tag', 'new_sqlite_classes', 'renamed_classes', 'deleted_classes'].includes(k)) problems.push(`migrations.${k}: not on the allow-list`);
  }
  for (const c of (m.new_sqlite_classes ?? '').match(/"([^"]+)"/g) ?? []) sqlite.add(c.slice(1, -1));
}
for (const b of cfg.durable_objects?.bindings ?? []) {
  const cls = String(b.class_name ?? '').replace(/^"|"$/g, '');
  if (!sqlite.has(cls)) problems.push(`durable object ${cls}: not created by new_sqlite_classes`);
}
for (const [k, v] of Object.entries(cfg.vars ?? {})) {
  if (k === 'DEV') problems.push('vars.DEV: local development only (it lets a request set the clock); never deployed');
  if (/secret|key|token|password/i.test(k)) problems.push(`vars.${k}: secrets never go in the config (wrangler secret put)`);
  if (k === 'ALLOWED_ORIGINS' && !/^"https:\/\/[^"\s]+"$/.test(v)) problems.push('vars.ALLOWED_ORIGINS must be https origins');
}
if (problems.length) {
  console.error(`check:free FAILED (${file}):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`check:free ok: ${file} uses Workers and SQLite Durable Objects only (${sqlite.size} classes).`);
