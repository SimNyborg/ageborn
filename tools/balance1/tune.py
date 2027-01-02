#!/usr/bin/env python3
"""BALANCE-WINDOW-1: search one or two numbers per card toward a per-card row of 0 on drop 2's content.

For each card whose read is outside +-3 points: probe HP 10% in the right direction, then step by the secant (HP
rounded to 5), at most 25% from today's HP (the orchestrator's rule). If 25% of HP does not reach the band, the
attack damage (every attack, rounded to whole points) moves too, again by the secant and at most 25%. Each probe is
`sim-cli balance --signatures 2` at 800 matches on seed 1 in the card's one-age window (its row: the card in its slot
against the baseline card it replaces). Confirmation on fresh seeds is a separate step.

  python3 tools/balance1/tune.py reports/bw/units-d2.json reports/bw/read-all.txt reports/bw/tune [--jobs 4] [--only a,b]

`units-d2.json`: drop 2's compiled units (hp, attacks); `read-all.txt`: lines `card age rate row [lo, hi]`.
Writes `<out>/<card>.json` (every probe and the pick) and prints a line per card.
"""
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

units_file, read_file, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
jobs = int(sys.argv[sys.argv.index('--jobs') + 1]) if '--jobs' in sys.argv else 4
only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
units = json.load(open(units_file))
os.makedirs(out_dir, exist_ok=True)
CAP = 0.25
BAND = 3.0


def read_rows():
    rows = {}
    for line in open(read_file):
        p = line.split()
        if len(p) >= 4 and re.fullmatch(r'-?[\d.]+', p[3]):
            rows[p[0]] = (p[1], float(p[3]))
    return rows


def probe(card, age, patch, tag):
    pf = os.path.join(out_dir, f'{tag}.patch.json')
    json.dump({'units': {card: patch}}, open(pf, 'w'))
    od = os.path.join(out_dir, f'run-{tag}')
    subprocess.run(['npx', 'tsx', 'tools/sim-cli.ts', 'balance', '--signatures', '2', '--mode', 'full', '--no-mirror', '--no-scenarios',
                    '--cards', card, '--card-format', f'w1.{age}', '--matches', '800', '--seed', '1', '--workers', '1', '--no-gate',
                    '--patch', pf, '--out', od], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
    md = open(os.path.join(od, 'balance.md')).read()
    m = re.search(r'^\| ' + re.escape(card) + r' \|.*?\| ([\d.]+)% \| (-?[\d.]+) \[(-?[\d.]+), (-?[\d.]+)\]', md, re.M)
    return float(m.group(2)) if m else None


def with_damage(card, f):
    atks = []
    for a in units[card]['attacks']:
        b = dict(a)
        b['damage'] = max(1, round(a['damage'] * f))
        atks.append(b)
    return atks


def secant(x0, y0, x1, y1):
    if y1 == y0:
        return x1
    return x1 - y1 * (x1 - x0) / (y1 - y0)


def tune(card, age, r0):
    hp0 = units[card]['hp']
    log = {'card': card, 'age': age, 'read': r0, 'hp': hp0, 'probes': []}
    sign = -1 if r0 > 0 else 1

    def hp_at(f):
        return max(5, int(round(hp0 * f / 5.0)) * 5)

    # HP: factor 1.0 reads r0; probe 10% in the right direction, then secant steps inside the cap
    pts = [(1.0, r0)]
    f = 1.0 + sign * 0.10
    for step in range(3):
        f = min(1 + CAP, max(1 - CAP, f))
        r = probe(card, age, {'hp': hp_at(f)}, f'{card}-hp{step}')
        log['probes'].append({'hp': hp_at(f), 'row': r})
        if r is None:
            break
        pts.append((f, r))
        if abs(r) <= BAND:
            log['pick'] = {'hp': hp_at(f), 'row': r}
            return log
        nf = secant(pts[-2][0], pts[-2][1], pts[-1][0], pts[-1][1])
        if abs(nf - 1) > CAP and abs(f - 1) >= CAP - 1e-9:
            break
        f = nf
    # HP at the cap in the right direction, then damage by the secant inside its cap
    fh = 1 + sign * CAP
    rh = next((r for (x, r) in pts if abs(x - fh) < 1e-9), None)
    if rh is None:
        rh = probe(card, age, {'hp': hp_at(fh)}, f'{card}-hpcap')
        log['probes'].append({'hp': hp_at(fh), 'row': rh})
    dpts = [(1.0, rh)]
    g = 1.0 + sign * 0.10
    for step in range(3):
        g = min(1 + CAP, max(1 - CAP, g))
        patch = {'hp': hp_at(fh), 'attacks': with_damage(card, g)}
        r = probe(card, age, patch, f'{card}-dmg{step}')
        log['probes'].append({'hp': hp_at(fh), 'damage': [a['damage'] for a in patch['attacks']], 'row': r})
        if r is None:
            break
        dpts.append((g, r))
        if abs(r) <= BAND:
            log['pick'] = {'hp': hp_at(fh), 'damage': [a['damage'] for a in patch['attacks']], 'row': r}
            return log
        ng = secant(dpts[-2][0], dpts[-2][1], dpts[-1][0], dpts[-1][1])
        if abs(ng - 1) > CAP and abs(g - 1) >= CAP - 1e-9:
            break
        g = ng
    log['pick'] = None
    return log


def run(item):
    card, (age, r0) = item
    res = tune(card, age, r0)
    json.dump(res, open(os.path.join(out_dir, f'{card}.json'), 'w'), indent=1)
    p = res.get('pick')
    print(f"{card} ({age}) read {r0:+.1f}: " + (f"pick {json.dumps({k: v for k, v in p.items()})}" if p else f"no pick inside 25% + 25%; probes {json.dumps(res['probes'])}"), flush=True)


rows = read_rows()
todo = [(c, v) for c, v in rows.items() if abs(v[1]) > BAND and (only is None or c in only)]
with ThreadPoolExecutor(max_workers=jobs) as ex:
    list(ex.map(run, todo))
