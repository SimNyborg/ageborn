#!/usr/bin/env python3
"""Review job 9, item 7: analyses the JSONL files written by run.ts (bot-vs-bot on drop-1 content).

    python3 tools/review-drop1/bots/analyse.py <cards.json> <m.short.jsonl> [more.jsonl ...]

Prints per-tier (and per-General where it matters) tables for: Cover before shooters, formations and their life,
charges landed/spoiled, War Cry use and push timing, raids, the testudo, stances (Hold, Charge, Back, flag moves),
flicker counts with the worst examples, answers to Legion/Cover/chargers/raiders, a telepathy timing check and
human-likeness checks (card spam, cancels, shots into a closed testudo).
"""
import json
import sys
from collections import Counter, defaultdict

cards = json.load(open(sys.argv[1]))
files = sys.argv[2:]

TPS = 20


def shooter(cid):
    c = cards.get(cid)
    return bool(c) and (not c['melee']) and c['group'] != 'support' and c['range'] >= 100


def cls(cid):
    c = cards.get(cid)
    s = (c or {}).get('sig') or {}
    if s.get('testudo'):
        return 'legion'
    if s.get('cover'):
        return 'cover'
    if s.get('momentum'):
        return 'charger'
    if s.get('raider'):
        return 'raider'
    return None


def pct(a, b):
    return f"{100.0 * a / b:5.1f}% ({a}/{b})" if b else "   -   (0/0)"


A = defaultdict(lambda: defaultdict(float))  # A[key][metric]
L = defaultdict(lambda: defaultdict(list))  # lists
WORST = defaultdict(list)


def add(key, m, v=1):
    A[key][m] += v


def lst(key, m, v):
    L[key][m].append(v)


matches = 0
for fn in files:
    tag = fn.split('/')[-1].replace('.jsonl', '')
    for line in open(fn):
        r = json.loads(line)
        matches += 1
        fmt, seed, gens, tiers = r['format'], r['seed'], r['gens'], r['tiers']
        ages = list(r['trays'][0].keys())
        fmt_ages = {'short': ['stone', 'bronze', 'medieval'], 'w1.stone': ['stone'], 'w1.bronze': ['bronze'], 'w1.medieval': ['medieval']}[fmt]
        ev = r['ev']
        cmds = r['cmds']
        mid = f"{tag} s{seed} {gens[0]}T{tiers[0]}-v-{gens[1]}T{tiers[1]}"
        # --- unit table and ages
        unit = {}
        age_changes = {0: [(0, fmt_ages[0])], 1: [(0, fmt_ages[0])]}
        for t, k, d in ev:
            if k == 'unitSpawned':
                unit[d['id']] = (d['side'], d['card'], t, d['summoned'])
            elif k == 'ageUp':
                age_changes[d['side']].append((t, d['age']))

        def age_at(s, t):
            a = fmt_ages[0]
            for tt, ag in age_changes[s]:
                if tt <= t:
                    a = ag
            return a

        def tray(s, t):
            return r['trays'][s][age_at(s, t)]['units']

        died = {}
        for t, k, d in ev:
            if k == 'died':
                died[d['id']] = t

        def alive(s, t, pred):
            return any(sd == s and st <= t and died.get(i, 10 ** 9) > t and pred(cd) for i, (sd, cd, st, sm) in unit.items())

        for s in (0, 1):
            key = (tag, tiers[s])
            gkey = (tag, tiers[s], gens[s])
            add(key, 'sides')
            add(gkey, 'sides')
            add(key, 'ticks', r['ticks'])
            # trains
            trains = []
            for c in cmds:
                if c['s'] != s:
                    continue
                if c['c'] == 'train':
                    cid = tray(s, c['t'])[c['d']['slot']]
                    trains.append((c['t'], cid, c.get('r')))
                elif c['c'] == 'cancelTrain':
                    add(key, 'cancelTrain')
            add(key, 'trains', len(trains))
            # 1. cover before shooters, per burst (gap <= 3 s)
            bursts, cur = [], []
            for tr in trains:
                if cur and tr[0] - cur[-1][0] > 60:
                    bursts.append(cur)
                    cur = []
                cur.append(tr)
            if cur:
                bursts.append(cur)
            for b in bursts:
                t0 = b[0][0]
                tr_cards = tray(s, t0)
                if not any(cls(x) == 'cover' for x in tr_cards if x):
                    continue
                shooters = [i for i, x in enumerate(b) if shooter(x[1])]
                if len(b) < 3 or not shooters:
                    continue
                covers = [i for i, x in enumerate(b) if cls(x[1]) == 'cover']
                cover_alive = alive(s, t0, lambda cd: cls(cd) == 'cover')
                add(key, 'burstShooterCoverInTray')
                add(gkey, 'burstShooterCoverInTray')
                if covers and covers[0] < shooters[0]:
                    add(key, 'burstCoverFirst')
                    add(gkey, 'burstCoverFirst')
                elif covers and not cover_alive:
                    add(key, 'burstShooterThenCover')
                    add(gkey, 'burstShooterThenCover')
                    WORST[(key, 'coverlate')].append((0, f"{mid} side{s} t{t0}: " + ' '.join(x[1] for x in b)))
                elif covers:
                    add(key, 'burstShooterThenCoverAlive')
                elif cover_alive:
                    add(key, 'burstNoCoverButAlive')
                else:
                    add(key, 'burstNoCoverNoneAlive')
                    add(gkey, 'burstNoCoverNoneAlive')
            # 10. spam: per age segment
            seg = defaultdict(list)
            for tr in trains:
                seg[age_at(s, tr[0])].append(tr[1])
            for ag, lst_ in seg.items():
                if len(lst_) >= 8:
                    top, n = Counter(lst_).most_common(1)[0]
                    add(key, 'segs')
                    lst(key, 'topShare', n / len(lst_))
                    if n / len(lst_) > 0.5:
                        add(key, 'segsSpam50')
                        WORST[(key, 'spam')].append((n / len(lst_), f"{mid} side{s} {ag}: {top} {n}/{len(lst_)}"))
            # 7. stances (commands and accepted changes)
            st_cmds = [c for c in cmds if c['s'] == s and c['c'] == 'stance']
            rej = [d for t, k, d in ev if k == 'commandRejected' and d['side'] == s]
            for d in rej:
                add(key, 'rej:' + d['t'] + ':' + d['reason'])
            changes = [(t, d['stance'], d['holdP']) for t, k, d in ev if k == 'stanceChanged' and d['side'] == s]
            mode = 'charge'
            modechanges = []
            flagmoves = []
            prevp = None
            for t, m, p in changes:
                if m != mode:
                    modechanges.append((t, mode, m))
                    mode = m
                elif m == 'hold':
                    flagmoves.append((t, prevp, p))
                prevp = p
            for t, a, b in modechanges:
                add(key, f'to:{b}')
                add(gkey, f'to:{b}')
            add(key, 'flagMoves', len(flagmoves))
            # flag reversals: a move back toward where it was within 3 s
            for i in range(1, len(flagmoves)):
                t1, a1, b1 = flagmoves[i - 1]
                t2, a2, b2 = flagmoves[i]
                if t2 - t1 <= 60 and a1 is not None and (b1 - a1) * (b2 - a2) < 0:
                    add(key, 'flagReversal3s')
                    WORST[(key, "flag")].append(((t2 - t1), f"{mid} side{s} t{t1}-{t2}: {a1}->{b1}->{b2}"))
            # A-B-A ping-pong of modes within 20 s, and fallback<->charge cycles
            for i in range(2, len(modechanges)):
                (t0, _, m0), (t1, _, m1), (t2, _, m2) = modechanges[i - 2], modechanges[i - 1], modechanges[i]
                if m0 == m2 and t2 - t0 <= 400:
                    add(key, 'abaWithin20s')
                    add(key, f'aba:{m0}-{m1}')
                    WORST[(key, "aba")].append(((t2 - t0), f"{mid} side{s} t{t0}:{m0} t{t1}:{m1} t{t2}:{m2}"))
            for i in range(1, len(modechanges)):
                if modechanges[i][0] - modechanges[i - 1][0] < 60:
                    add(key, 'modeChangeUnder3s')
            siege_t = next((t for t, k, d in ev if k == 'phaseChanged' and d['phase'] == 'siege'), 10 ** 9)
            mist = {c['t'] for c in cmds if c['s'] == s and c['c'] == 'stance' and str(c.get('r', '')).startswith('mistake')}
            for i in range(2, len(modechanges)):
                (t0, _, m0), (t1, _, m1), (t2, _, m2) = modechanges[i - 2], modechanges[i - 1], modechanges[i]
                if m0 == m2 and t2 - t0 <= 200:
                    add(key, 'abaWithin10s')
                    if t1 in mist or t0 in mist:
                        add(key, 'aba10:mistake')
                    elif t1 >= siege_t or t2 >= siege_t:
                        add(key, 'aba10:siege')
                    else:
                        add(key, 'aba10:other')
                    WORST[(key, 'aba10')].append((t2 - t0, f"{mid} side{s} t{t0}:{m0} t{t1}:{m1}{'(mistake)' if t1 in mist else ''} t{t2}:{m2} siege@{siege_t}"))
            # runs of alternation between two modes, each gap <= 10 s, length >= 4 changes
            run_ = 1
            for i in range(2, len(modechanges)):
                if modechanges[i][2] == modechanges[i - 2][2] and modechanges[i][0] - modechanges[i - 1][0] <= 200 and modechanges[i - 1][0] - modechanges[i - 2][0] <= 200:
                    run_ += 1
                else:
                    if run_ >= 3:
                        add(key, 'altRuns4+')
                    run_ = 1
            if run_ >= 3:
                add(key, 'altRuns4+')
            add(key, 'modeChanges', len(modechanges))
            for i in range(1, len(modechanges)):
                lst(key, 'modeGapSec', (modechanges[i][0] - modechanges[i - 1][0]) / TPS)
            # holds: durations and what follows
            for i, (t, a, b) in enumerate(modechanges):
                if b != 'hold':
                    continue
                end = modechanges[i + 1][0] if i + 1 < len(modechanges) else r['ticks']
                nxt = modechanges[i + 1][2] if i + 1 < len(modechanges) else 'end'
                lst(key, 'holdSec', (end - t) / TPS)
                add(key, f'holdThen:{nxt}')
                formed_in = any(k == 'formed' and d['side'] == s and t <= tt <= end for tt, k, d in ev)
                if nxt == 'charge':
                    add(key, 'holdToCharge')
                    if formed_in:
                        add(key, 'holdFormedCharge')
            # 2. formations: per unit episodes
            curf = {}
            for t, k, d in ev:
                if k == 'formed' and d['side'] == s:
                    add(key, f'formed:{d["kind"]}')
                    add(gkey, f'formed:{d["kind"]}')
                    for i in d['ids']:
                        if curf.get(i, (None,))[0] != d['kind']:
                            curf[i] = (d['kind'], t)
                elif k == 'unformed' and d['side'] == s:
                    for i in d['ids']:
                        if i in curf and curf[i][0] == d['kind']:
                            kind, st = curf.pop(i)
                            lst(key, f'life:{kind}', (t - st))
                            if t - st < 20:
                                add(key, f'flickerLife<1s:{kind}')
                            lst(key, '_left', (i, kind, t))
            # re-joins within 20 ticks of leaving (same id, same kind)
            left = {}
            for t, k, d in ev:
                if d.get('side') != s:
                    continue
                if k == 'unformed':
                    for i in d['ids']:
                        left[(i, d['kind'])] = t
                elif k == 'formed':
                    for i in d['ids']:
                        lt = left.get((i, d['kind']))
                        if lt is not None and t - lt <= 20:
                            add(key, f'rejoin<1s:{d["kind"]}')
                            left.pop((i, d['kind']))
            per_match_flick = A[key].get('_tmp', 0)
            # 3. charges
            on = {}
            swings = {(d['id'], t): d['targetId'] for t, k, d in ev if k == 'attackStarted' and d.get('charge')}
            for t, k, d in ev:
                if k == 'charged':
                    u = unit.get(d['id'])
                    if not u or u[0] != s:
                        continue
                    if d['on']:
                        on[d['id']] = [t, False]
                    elif d['id'] in on:
                        st, landed = on.pop(d['id'])
                        landed = landed or (d['id'], t) in swings or (d['id'], t + 1) in swings
                        if landed and swings.get((d['id'], t), swings.get((d['id'], t + 1))) == -1:
                            add(key, 'chargeOnBase')
                        lst(key, 'chargeSec', (t - st) / TPS)
                        add(key, 'chargeEp')
                        add(gkey, 'chargeEp')
                        add(key, 'chargeLanded' if landed else 'chargeSpoiled')
                        add(gkey, 'chargeLanded' if landed else 'chargeSpoiled')
                elif k == 'attackStarted' and d.get('charge'):
                    if d['id'] in on:
                        on[d['id']][1] = True
            # 4. war cry
            cries = [t for t, k, d in ev if k == 'abilityUsed' and d['ability'] == 'periodicShieldAura' and unit.get(d['id'], (None,))[0] == s]
            add(key, 'cries', len(cries))
            add(gkey, 'cries', len(cries))
            crier_trains = [tr for tr in trains if cards.get(tr[1], {}).get('warCry')]
            add(gkey, 'crierTrains', len(crier_trains))
            for t, a, b in modechanges:
                if a == 'hold' and b == 'charge' and alive(s, t, lambda cd: cards.get(cd, {}).get('warCry', 0) > 0):
                    add(key, 'releaseWithCrier')
                    nxt = [c for c in cries if c >= t - 40]
                    prv = [c for c in cries if c < t]
                    if nxt and nxt[0] - t <= 80:
                        add(key, 'releaseCryWithin4s')
                    if prv and t - prv[-1] <= 80:
                        add(key, 'releaseCryBefore4s')
            # 5. raids
            for t, k, d in ev:
                if k == 'raidPast' and unit.get(d['id'], (None,))[0] == s:
                    add(key, 'raidPast')
                if k == 'plundered' and unit.get(d['id'], (None,))[0] == s:
                    add(key, 'plunderGold', d['gold'])
            add(key, 'raiderTrains', sum(1 for tr in trains if cls(tr[1]) == 'raider'))
            add(gkey, 'raiderTrains', sum(1 for tr in trains if cls(tr[1]) == 'raider'))
            # 6. testudo phases
            ph = defaultdict(list)
            for t, k, d in ev:
                if k == 'testudo' and unit.get(d['id'], (None,))[0] == s:
                    ph[d['id']].append((t, d['phase']))
            for i, seq in ph.items():
                add(key, 'legionaries')
                add(key, 'testudoChanges', len(seq))
                prev = 'open'
                for j, (t, p) in enumerate(seq):
                    add(key, f'tph:{prev}->{p}')
                    prev = p
                for j in range(2, len(seq)):
                    if seq[j][1] == seq[j - 2][1] and seq[j][0] - seq[j - 2][0] <= 20:
                        add(key, 'testudoPingPong<1s')
                        WORST[(key, "testudo")].append(((seq[j][0] - seq[j - 2][0]), f"{mid} id{i}: {seq[j-2]} {seq[j-1]} {seq[j]}"))
                cyc = sum(1 for (t, p) in seq if p == 'closing')
                life = died.get(i, r['ticks']) - unit[i][2]
                lst(key, 'closesPerMin', cyc / max(1, life) * 1200)
            # glances by this side's shooters on the enemy's testudo / cover / shieldWall
            for k2, v in r['glanced'].items():
                sd, kind = k2.split(':')
                if sd == str(s):
                    add(key, f'glancedBy:{kind}', v)
            # 9. answers to threats, and the telepathy timing check
            o = 1 - s
            delay = r['delay'][s]
            foe_spawns = sorted([(st, cd) for i, (sd, cd, st, sm) in unit.items() if sd == o and not sm])
            last_by_cls = {}
            for st, cd in foe_spawns:
                c = cls(cd)
                if not c:
                    continue
                if st - last_by_cls.get(c, -10 ** 9) < 400:
                    last_by_cls[c] = st
                    continue
                last_by_cls[c] = st
                counters = set(cards[cd]['counters'])
                tr_now = set(x for x in tray(s, st) if x)
                avail = counters & tr_now
                if not avail:
                    add(key, f'threatNoCounterInTray:{c}')
                    continue
                vis = st + delay
                win = [tr for tr in trains if vis <= tr[0] <= vis + 200]
                before = [tr for tr in trains if vis - 200 <= tr[0] < vis]
                add(key, f'threat:{c}')
                add(gkey, f'threat:{c}')
                if any(tr[1] in counters for tr in win):
                    add(key, f'answered10s:{c}')
                    add(gkey, f'answered10s:{c}')
                add(key, f'winTrains:{c}', len(win))
                add(key, f'winCounterTrains:{c}', sum(1 for tr in win if tr[1] in counters))
                add(key, f'preTrains:{c}', len(before))
                add(key, f'preCounterTrains:{c}', sum(1 for tr in before if tr[1] in counters))
            # telepathy: the foe's train commands of threat cards, matched to their spawn (per card FIFO)
            foe_trains = []
            for c in cmds:
                if c['s'] == o and c['c'] == 'train':
                    foe_trains.append((c['t'], tray(o, c['t'])[c['d']['slot']]))
            used = set()
            spawn_by_card = defaultdict(list)
            for i, (sd, cd, st, sm) in unit.items():
                if sd == o and not sm:
                    spawn_by_card[cd].append((st, i))
            for v in spawn_by_card.values():
                v.sort()
            for q, cd in foe_trains:
                c = cls(cd)
                cand = [x for x in spawn_by_card.get(cd, []) if x[0] >= q and x[1] not in used]
                if not cand:
                    continue
                st, uid = cand[0]
                used.add(uid)
                if not c:
                    continue
                counters = set(cards[cd]['counters'])
                if not (counters & set(x for x in tray(s, q) if x)):
                    continue
                vis = st + delay
                hidden = vis - q
                if hidden < 10:
                    continue
                n_hidden = sum(1 for tr in trains if q <= tr[0] < vis and tr[1] in counters)
                n_before = sum(1 for tr in trains if q - hidden <= tr[0] < q and tr[1] in counters)
                n_after = sum(1 for tr in trains if vis <= tr[0] < vis + hidden and tr[1] in counters)
                add(key, 'tp:n')
                add(key, 'tp:ticks', hidden)
                add(key, 'tp:hidden', n_hidden)
                add(key, 'tp:before', n_before)
                add(key, 'tp:after', n_after)
                same_tick = sum(1 for tr in trains if tr[0] == q and tr[1] in counters)
                # fresh: no foe unit of this class alive or seen in the 20 s before the queue (nothing visible to answer)
                fresh = not any(sd == o and cls(cd) == c and st2 <= q and died.get(i2, 10 ** 9) > q - 400 for i2, (sd, cd, st2, sm) in unit.items())
                if fresh:
                    add(key, 'tpf:n')
                    add(key, 'tpf:ticks', hidden)
                    add(key, 'tpf:hidden', n_hidden)
                    add(key, 'tpf:before', n_before)
                    add(key, 'tpf:after', n_after)
                    add(key, 'tpf:allHidden', sum(1 for tr in trains if q <= tr[0] < vis))
                    add(key, 'tpf:allBefore', sum(1 for tr in trains if q - hidden <= tr[0] < q))
                    add(key, 'tpf:allAfter', sum(1 for tr in trains if vis <= tr[0] < vis + hidden))
                add(key, 'tp:allHidden', sum(1 for tr in trains if q <= tr[0] < vis))
                add(key, 'tp:allBefore', sum(1 for tr in trains if q - hidden <= tr[0] < q))
                add(key, 'tp:allAfter', sum(1 for tr in trains if vis <= tr[0] < vis + hidden))
                add(key, 'tp:sameTick', same_tick)
        # winner stats
        w = r['outcome']['winner'] if r['outcome'] else None
        for s in (0, 1):
            add((tag, tiers[s], gens[s]), 'wins', 1 if w == s else (0.5 if w is None else 0))

keys = sorted({k for k in A if len(k) == 2}, key=lambda k: (k[0], k[1]))
print(f"matches: {matches}\n")


def g(k, m):
    return A[k].get(m, 0)


def mean(xs):
    return sum(xs) / len(xs) if xs else 0


def med(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else 0


for k in keys:
    a = A[k]
    n = int(a['sides'])
    print(f"=== {k[0]} tier {k[1]}  (bot sides n={n}, matches≈{n//2}, mean length {a['ticks']/n/TPS:.0f} s)")
    print(f"  trains/side {a['trains']/n:.1f}; cancelTrain total {int(g(k,'cancelTrain'))}")
    b = g(k, 'burstShooterCoverInTray')
    print(f"  1 Cover first: bursts with a shooter while Cover in tray {int(b)}: cover first {pct(int(g(k,'burstCoverFirst')), int(b))}, shooter then cover {pct(int(g(k,'burstShooterThenCover')), int(b))}, no cover (none alive) {pct(int(g(k,'burstNoCoverNoneAlive')), int(b))}, no cover (one alive) {pct(int(g(k,'burstNoCoverButAlive')), int(b))}, shooter then cover with one alive {int(g(k,'burstShooterThenCoverAlive'))}")
    fk = sorted(m for m in a if m.startswith('formed:'))
    print("  2 formations/side: " + ", ".join(f"{m[7:]} {a[m]/n:.2f}" for m in fk))
    for m in sorted(x for x in L[k] if x.startswith('life:')):
        xs = L[k][m]
        print(f"     {m[5:]:10s} member episodes {len(xs)}: median {med(xs)/TPS:.1f} s, mean {mean(xs)/TPS:.1f} s, <1 s {sum(1 for x in xs if x<20)} ({100*sum(1 for x in xs if x<20)/len(xs):.0f}%), rejoin<1s {int(g(k,'rejoin<1s:'+m[5:]))}")
    ce = int(g(k, 'chargeEp'))
    print(f"  3 charges: episodes {ce} ({ce/n:.1f}/side): landed {pct(int(g(k,'chargeLanded')), ce)} (on the base {int(g(k,'chargeOnBase'))}), spoiled {pct(int(g(k,'chargeSpoiled')), ce)}; run median {med(L[k]['chargeSec']):.1f} s")
    print(f"  4 War Cries {int(g(k,'cries'))} ({g(k,'cries')/n:.2f}/side); Hold->Charge releases with a crier alive {int(g(k,'releaseWithCrier'))}: cry within 4 s after {pct(int(g(k,'releaseCryWithin4s')), int(g(k,'releaseWithCrier')))}, cry in 4 s before {pct(int(g(k,'releaseCryBefore4s')), int(g(k,'releaseWithCrier')))}")
    print(f"  5 raids: raider trains {int(g(k,'raiderTrains'))}, raidPast {int(g(k,'raidPast'))}, plundered gold {int(g(k,'plunderGold'))}")
    if g(k, 'legionaries'):
        tp = {m: int(v) for m, v in a.items() if m.startswith('tph:')}
        print(f"  6 testudo: legionaries {int(g(k,'legionaries'))}, phase changes {int(g(k,'testudoChanges'))}, closes/min median {med(L[k]['closesPerMin']):.1f}, ping-pong<1s {int(g(k,'testudoPingPong<1s'))}; {tp}")
    gl = {m[10:]: int(v) for m, v in a.items() if m.startswith('glancedBy:')}
    print(f"     shots glanced off enemy shields (by this side's shooters): {gl}")
    hs = L[k]['holdSec']
    print(f"  7 stance: to hold {int(g(k,'to:hold'))}, to charge {int(g(k,'to:charge'))}, to fallback {int(g(k,'to:fallback'))} (per side {g(k,'to:hold')/n:.1f}/{g(k,'to:charge')/n:.1f}/{g(k,'to:fallback')/n:.1f}); flag moves {g(k,'flagMoves')/n:.1f}/side")
    if hs:
        print(f"     holds {len(hs)}: median {med(hs):.0f} s, mean {mean(hs):.0f} s; then charge {int(g(k,'holdThen:charge'))}, fallback {int(g(k,'holdThen:fallback'))}, end {int(g(k,'holdThen:end'))}; hold->formed->charge {pct(int(g(k,'holdFormedCharge')), int(g(k,'holdToCharge')))}")
    gaps = L[k]['modeGapSec']
    print(f"     mode changes/side {g(k,'modeChanges')/n:.1f}; gap between changes median {med(gaps):.1f} s, <=5 s {sum(1 for x in gaps if x<=5)}, <=10 s {sum(1 for x in gaps if x<=10)} of {len(gaps)}; A-B-A within 10 s {int(g(k,'abaWithin10s'))} (after a mistake {int(g(k,'aba10:mistake'))}, in Siege {int(g(k,'aba10:siege'))}, other {int(g(k,'aba10:other'))}); alternation runs of 4+ changes with gaps <=10 s {int(g(k,'altRuns4+'))}")
    print(f"  8 flicker: mode A-B-A within 20 s {int(g(k,'abaWithin20s'))} ({g(k,'abaWithin20s')/(n/2):.2f}/match) {dict((m[4:], int(v)) for m, v in a.items() if m.startswith('aba:'))}; mode change <3 s {int(g(k,'modeChangeUnder3s'))}; flag reversal <3 s {int(g(k,'flagReversal3s'))} ({g(k,'flagReversal3s')/(n/2):.2f}/match)")
    fl = {m: int(v) for m, v in a.items() if m.startswith('flickerLife') or m.startswith('rejoin')}
    print(f"     formation flicker: {fl}")
    rj = {m: int(v) for m, v in a.items() if m.startswith('rej:')}
    print(f"     rejected commands: {rj}")
    for c in ('legion', 'cover', 'charger', 'raider'):
        th = int(g(k, f'threat:{c}'))
        if th or g(k, f'threatNoCounterInTray:{c}'):
            print(f"  9 answers {c:8s}: threat episodes {th} (+{int(g(k,f'threatNoCounterInTray:{c}'))} with no counter in tray): answered within 10 s {pct(int(g(k,f'answered10s:{c}')), th)}; counter share of trains 10 s after {pct(int(g(k,f'winCounterTrains:{c}')), int(g(k,f'winTrains:{c}')))} vs 10 s before {pct(int(g(k,f'preCounterTrains:{c}')), int(g(k,f'preTrains:{c}')))}")
    tpn = int(g(k, 'tp:n'))
    if tpn:
        ticks = g(k, 'tp:ticks')
        print(f"  10 telepathy check: {tpn} hidden foe threat trains (queued, not yet visible; mean hidden {ticks/tpn/TPS:.1f} s): counter trains per minute while hidden {g(k,'tp:hidden')/ticks*1200:.2f}, same-length window before the queue {g(k,'tp:before')/ticks*1200:.2f}, after it shows {g(k,'tp:after')/ticks*1200:.2f}; same-tick counter trains {int(g(k,'tp:sameTick'))}")
        ah, ab, aa = g(k, 'tp:allHidden'), g(k, 'tp:allBefore'), g(k, 'tp:allAfter')
        fn_ = int(g(k, 'tpf:n'))
        if fn_:
            fh, fb, fa = g(k, 'tpf:allHidden'), g(k, 'tpf:allBefore'), g(k, 'tpf:allAfter')
            print(f"      FRESH threats only (no unit of that family seen in the 20 s before): n {fn_}, counter share hidden {pct(int(g(k,'tpf:hidden')), int(fh))}, before {pct(int(g(k,'tpf:before')), int(fb))}, after {pct(int(g(k,'tpf:after')), int(fa))}")
        print(f"      all trains per minute: hidden {ah/ticks*1200:.2f}, before {ab/ticks*1200:.2f}, after {aa/ticks*1200:.2f}; counter share: hidden {pct(int(g(k,'tp:hidden')), int(ah))}, before {pct(int(g(k,'tp:before')), int(ab))}, after {pct(int(g(k,'tp:after')), int(aa))}")
    ts = L[k]['topShare']
    print(f"  11 spam: age segments (>=8 trains) {int(g(k,'segs'))}: top card >50% {pct(int(g(k,'segsSpam50')), int(g(k,'segs')))}, median top share {med(ts)*100:.0f}%")
    print()

print("=== per General (all files merged by tier)")
gk = sorted({k for k in A if len(k) == 3}, key=lambda k: (k[1], k[2], k[0]))
agg = defaultdict(lambda: defaultdict(float))
for k in gk:
    for m, v in A[k].items():
        agg[(k[1], k[2])][m] += v
for (t, gname), a in sorted(agg.items()):
    n = int(a['sides'])
    fk = {m[7:]: round(v / n, 2) for m, v in a.items() if m.startswith('formed:')}
    ans = {c: f"{int(a.get('answered10s:'+c,0))}/{int(a.get('threat:'+c,0))}" for c in ('legion', 'cover', 'charger', 'raider') if a.get('threat:' + c)}
    print(f"  T{t:2d} {gname:10s} n={n:3d} win {a['wins']/n*100:4.0f}%  coverFirst {int(a.get('burstCoverFirst',0))}/{int(a.get('burstShooterCoverInTray',0))}  formed/side {fk}  charges {int(a.get('chargeEp',0))} landed {int(a.get('chargeLanded',0))}  cries {int(a.get('cries',0))} (crier trains {int(a.get('crierTrains',0))})  raiderTrains {int(a.get('raiderTrains',0))}  hold/charge/back {int(a.get('to:hold',0))}/{int(a.get('to:charge',0))}/{int(a.get('to:fallback',0))}  answered {ans}")

print("\n=== worst examples")
for (k, kind), xs in sorted(WORST.items()):
    xs.sort(key=lambda x: -x[0] if kind == "spam" else x[0])
    print(f"  {k} {kind}: {len(xs)}")
    for _, s in xs[:4]:
        print(f"     {s}")
