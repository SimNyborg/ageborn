#!/usr/bin/env python3
"""Item 61 Step 0: compares item61/baseline.jsonl (this build, chrome/tiles/text) with the audit's metrics.jsonl
(all controls), screen by screen, and checks the plan's baseline column. Usage: python3 -I compare-baseline.py"""
import json, sys

ITEM61 = '/tmp/claude-0/s/448263306536/scratchpad/item61'

def load(path):
    out = {}
    for line in open(path):
        line = line.strip()
        if not line:
            continue
        try:
            j = json.loads(line)
        except ValueError:
            continue
        out[(j['name'], j['vp'])] = j  # the last shot of a name wins
    return out

audit = load(f'{ITEM61}/metrics.jsonl')
base = load(sys.argv[1] if len(sys.argv) > 1 else f'{ITEM61}/baseline.jsonl')

rows = []
for key in sorted(set(audit) | set(base)):
    a = audit.get(key)
    b = base.get(key)
    rows.append((key, a['controls'] if a else None, b['controls'] if b else None, b.get('chrome') if b else None, b.get('tiles') if b else None, b.get('text') if b else None, b.get('roots', {}) if b else {}))

print(f"{'screen':42} {'vp':5} {'audit':>5} {'now':>5} {'chrome':>6} {'tiles':>5} {'text':>5}  roots")
for (name, vp), ac, bc, ch, ti, tx, roots in rows:
    r = ' '.join(f"{k}={v['chrome']}/{v['tiles']}" for k, v in roots.items())
    flag = '' if ac is None or bc is None or ac == bc else f'  (controls {bc - ac:+d})'
    print(f"{name:42} {vp:5} {ac if ac is not None else '-':>5} {bc if bc is not None else '-':>5} {ch if ch is not None else '-':>6} {ti if ti is not None else '-':>5} {tx if tx is not None else '-':>5}  {r}{flag}")

missing = [k for k in audit if k not in base]
extra = [k for k in base if k not in audit]
print(f"\naudit screens {len(audit)}, baseline screens {len(base)}, missing from baseline {len(missing)}, new {len(extra)}")
for k in missing:
    print('  missing', k)
