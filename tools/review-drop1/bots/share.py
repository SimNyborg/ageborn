#!/usr/bin/env python3
"""Review job 9 item 7: per General and tier, the share of trains by card family per age (raider/cover/charger/crier),
and the top-card share. Usage: share.py <cards.json> <file.jsonl> [general]"""
import json, sys
from collections import Counter, defaultdict
cards = json.load(open(sys.argv[1])); only = sys.argv[3] if len(sys.argv) > 3 else None
fam = lambda c: ('raider' if (cards[c]['sig'] or {}).get('raider') else 'cover' if (cards[c]['sig'] or {}).get('cover') else 'charger' if (cards[c]['sig'] or {}).get('momentum') else 'crier' if cards[c]['warCry'] else 'legion' if (cards[c]['sig'] or {}).get('testudo') else 'other')
tot = defaultdict(Counter); top = defaultdict(list)
for line in open(sys.argv[2]):
    r = json.loads(line)
    fa = {'short': ['stone', 'bronze', 'medieval']}.get(r['format'], [r['format'][3:]])
    for s in (0, 1):
        g = r['gens'][s]
        if only and g != only: continue
        ages = [(0, fa[0])] + [(t, d['age']) for t, k, d in r['ev'] if k == 'ageUp' and d['side'] == s]
        per = defaultdict(Counter)
        for c in r['cmds']:
            if c['s'] != s or c['c'] != 'train': continue
            ag = [a for t, a in ages if t <= c['t']][-1]
            cid = r['trays'][s][ag]['units'][c['d']['slot']]
            tot[(r['tiers'][s], g, ag)][fam(cid)] += 1; per[ag][cid] += 1
        for ag, cn in per.items():
            n = sum(cn.values())
            if n >= 8: top[(r['tiers'][s], g, ag)].append(cn.most_common(1)[0][1] / n)
for k in sorted(tot):
    n = sum(tot[k].values()); ts = top[k]
    print(k, n, ' '.join(f"{f} {100*v/n:.0f}%" for f, v in tot[k].most_common()), f"| top-card share mean {100*sum(ts)/max(1,len(ts)):.0f}%")
