#!/usr/bin/env python3
"""Review job 9 item 7: drill-downs behind analyse.py (charges spoiled by stance, short stance gaps by cause, flag
reversals with the brain's reason, a phalanx life example). Usage: detail.py <cards.json> <file.jsonl> [tier]"""
import json, sys
from collections import Counter, defaultdict
cards = json.load(open(sys.argv[1]))
want_tier = int(sys.argv[3]) if len(sys.argv) > 3 else None
spoil = Counter(); gapcause = Counter(); flagr = Counter(); ex = defaultdict(list); phal = []
holdcharger = Counter()
for line in open(sys.argv[2]):
    r = json.loads(line)
    if want_tier is not None and r['tier'] != want_tier:
        continue
    ev, cmds = r['ev'], r['cmds']
    unit = {d['id']: (d['side'], d['card']) for t, k, d in ev if k == 'unitSpawned'}
    stance_at = {0: [(0, 'charge')], 1: [(0, 'charge')]}
    for t, k, d in ev:
        if k == 'stanceChanged':
            stance_at[d['side']].append((t, d['stance']))
    def st(s, t):
        m = 'charge'
        for tt, mm in stance_at[s]:
            if tt <= t: m = mm
        return m
    swings = {(d['id'], t) for t, k, d in ev if k == 'attackStarted' and d.get('charge')}
    on = {}
    for t, k, d in ev:
        if k == 'charged':
            if d['on']: on[d['id']] = t
            elif d['id'] in on:
                on.pop(d['id']); s = unit[d['id']][0]
                landed = (d['id'], t) in swings or (d['id'], t + 1) in swings
                spoil[(st(s, t), 'landed' if landed else 'spoiled')] += 1
    siege = next((t for t, k, d in ev if k == 'phaseChanged' and d['phase'] == 'siege'), 10**9)
    for s in (0, 1):
        sc = [c for c in cmds if c['s'] == s and c['c'] == 'stance']
        reason = {c['t']: c.get('r') for c in sc}
        ch = [(t, d['stance']) for t, k, d in ev if k == 'stanceChanged' and d['side'] == s]
        modes = []; m = 'charge'
        for t, mm in ch:
            if mm != m: modes.append((t, m, mm)); m = mm
        for i in range(1, len(modes)):
            gap = modes[i][0] - modes[i-1][0]
            if gap <= 100:
                cause = 'siege' if modes[i][0] >= siege else ('prevMistake' if str(reason.get(modes[i-1][0])).startswith('mistake') else ('thisMistake' if str(reason.get(modes[i][0])).startswith('mistake') else 'other'))
                gapcause[(cause, f"{modes[i-1][2]}->{modes[i][2]}")] += 1
                if cause == 'other' and len(ex['gap']) < 6:
                    ex['gap'].append(f"s{r['seed']} {r['gens']} T{r['tier']} side{s} {modes[i-1]} {reason.get(modes[i-1][0])} -> {modes[i]} {reason.get(modes[i][0])} siege@{siege}")
        fl = [(t, d['holdP']) for t, k, d in ev if k == 'stanceChanged' and d['side'] == s and d['stance'] == 'hold']
        for i in range(2, len(fl)):
            (t0, p0), (t1, p1), (t2, p2) = fl[i-2], fl[i-1], fl[i]
            if t2 - t1 <= 60 and (p1 - p0) * (p2 - p1) < 0:
                flagr[str(reason.get(t2))] += 1
                if len(ex['flag']) < 6:
                    ex['flag'].append(f"s{r['seed']} {r['gens']} T{r['tier']} side{s} t{t0}:{p0} t{t1}:{p1} t{t2}:{p2}")
    if len(phal) < 3:
        cur = {}
        for t, k, d in ev:
            if k in ('formed', 'unformed') and d['kind'] == 'phalanx':
                phal.append((r['seed'], t, k, d['ids'], [unit.get(i, ('?', '?'))[1] for i in d['ids']]))
                if len(phal) > 14: break
print('charge end by own stance:', dict(spoil))
print('stance changes <=5 s apart by cause:', dict(gapcause))
print('flag reversal <=3 s, reason of the last move:', dict(flagr))
for k, v in ex.items():
    print(k); [print('   ', x) for x in v]
print('phalanx events (first match):'); [print('   ', x) for x in phal[:14]]
