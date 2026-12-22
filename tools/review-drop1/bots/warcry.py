#!/usr/bin/env python3
"""Review job 9 item 7: War Cry timing. For each Hold->Charge release with an own crier alive: is a cry ready (its
period passed since that crier's last cry), and does a cry follow within 6 s? By tier. Usage: warcry.py cards.json f..."""
import json, sys
from collections import defaultdict, Counter
cards = json.load(open(sys.argv[1]))
A = defaultdict(Counter)
for fn in sys.argv[2:]:
    for line in open(fn):
        r = json.loads(line); ev = r['ev']
        unit = {d['id']: (d['side'], d['card'], t) for t, k, d in ev if k == 'unitSpawned'}
        died = {d['id']: t for t, k, d in ev if k == 'died'}
        cries = defaultdict(list)
        for t, k, d in ev:
            if k == 'abilityUsed' and d['ability'] == 'periodicShieldAura': cries[d['id']].append(t)
        for s in (0, 1):
            key = (fn.split('/')[-1].split('.')[0] + '.' + r['format'], r['tiers'][s])
            mode = 'charge'
            for t, k, d in ev:
                if k != 'stanceChanged' or d['side'] != s: continue
                if d['stance'] == mode: continue
                prev, mode = mode, d['stance']
                if not (prev == 'hold' and mode == 'charge'): continue
                criers = [i for i, (sd, cd, st) in unit.items() if sd == s and cards[cd]['warCry'] > 0 and st <= t and died.get(i, 10**9) > t]
                if not criers: continue
                A[key]['releases'] += 1
                left = []
                for i in criers:
                    last = max([c for c in cries[i] if c <= t], default=None)
                    ready = 0 if last is None else max(0, last + cards[unit[i][1]]['warCry'] - t)
                    left.append(ready)
                m = min(left)
                A[key]['ready' if m == 0 else ('ready<=4s' if m <= 80 else 'notReady')] += 1
                if any(t <= c <= t + 120 for i in criers for c in cries[i]): A[key]['cry<=6s'] += 1
            A[key]['cries'] += sum(len(v) for i, v in cries.items() if unit.get(i, (None,))[0] == s)
for k in sorted(A):
    a = A[k]; n = a['releases']
    print(k, f"releases with a crier {n}: cry ready {a['ready']}, ready within 4 s {a['ready<=4s']}, not ready {a['notReady']}; a cry within 6 s after {a['cry<=6s']} ({100*a['cry<=6s']/max(1,n):.0f}%); cries {a['cries']}")
