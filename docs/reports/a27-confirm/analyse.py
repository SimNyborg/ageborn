"""A27-CONFIRM-A analysis: mirror rows from raw per-match records (paired cluster bootstrap over seed pairs),
exploit rows from the tool's JSON (two-sample normal interval). Prints JSON with every number the report uses."""
import json
import math
import random
import sys

O = sys.argv[1] if len(sys.argv) > 1 else '/home/user/a27out'
BANDS = {'short': (330, 510), 'standard': (510, 750)}
TPS = 20
REPS = 10000


def median(xs):
    if not xs:
        return float('nan')
    s = sorted(xs)
    pos = (len(s) - 1) * 0.5
    lo, hi = math.floor(pos), math.ceil(pos)
    return s[lo] + (s[hi] - s[lo]) * (pos - lo)


def pairs_of(recs):
    """Group the job-ordered records of one format into seed pairs (k, k+1)."""
    return [recs[i:i + 2] for i in range(0, len(recs), 2)]


def stats(pairs, fmt):
    ms = [m for p in pairs for m in p]
    lo, hi = BANDS[fmt]
    n = len(ms)
    fb = sum(1 for m in ms if m['finalBell'])
    win = sum(1 for m in ms if lo <= m['ticks'] / TPS <= hi)
    side0 = sum(0.5 if m['winner'] is None else (1 if m['winner'] == 0 else 0) for m in ms)
    army = [x for m in ms for x in m['army']]
    return {
        'n': n,
        'finalBell': fb * 100 / n,
        'finalBellCount': fb,
        'window': win * 100 / n,
        'firstMover': side0 * 100 / n,
        'armyShare': median(army),
        'armySamples': len(army),
        'medianSec': median([m['ticks'] / TPS for m in ms]),
    }


KEYS = ['finalBell', 'window', 'firstMover', 'armyShare', 'medianSec']


def boot(bp, ap, fmt, rng):
    k = len(bp)
    assert k == len(ap)
    # the same seed pair in base and after: check the seeds line up
    for b, a in zip(bp, ap):
        assert [m['seed'] for m in b] == [m['seed'] for m in a]
    diffs = {key: [] for key in KEYS}
    for _ in range(REPS):
        idx = [rng.randrange(k) for _ in range(k)]
        sb = stats([bp[i] for i in idx], fmt)
        sa = stats([ap[i] for i in idx], fmt)
        for key in KEYS:
            diffs[key].append(sa[key] - sb[key])
    out = {}
    for key in KEYS:
        d = sorted(diffs[key])
        out[key] = (d[int(0.025 * REPS)], d[int(0.975 * REPS) - 1])
    return out


def mirror():
    base = json.load(open(f'{O}/mirror-800-base.json'))
    after = json.load(open(f'{O}/mirror-800-after.json'))
    rng = random.Random(27)
    res = {'meta': {s: {k: d[k] for k in ('contentHash', 'crashes', 'matches', 'seconds', 'botSource')} for s, d in (('base', base), ('after', after))}}
    for fmt in ('short', 'standard'):
        bp, ap = pairs_of(base['raw'][fmt]), pairs_of(after['raw'][fmt])
        smoke = {'base': stats(bp[:100], fmt), 'after': stats(ap[:100], fmt)}
        full = {'base': stats(bp, fmt), 'after': stats(ap, fmt)}
        # the tool's own checks over the full set, for the record
        tool = {s: {c['id']: c['value'] for c in d['checks'] if c['id'].startswith(f'mirror.{fmt}')} for s, d in (('base', base), ('after', after))}
        res[fmt] = {'smokeSubset': smoke, 'full': full, 'ci': boot(bp, ap, fmt, rng), 'tool': tool}
    return res


def exploit_rows(kind, tags):
    out = {}
    for side in ('base', 'after'):
        try:
            d = json.load(open(f'{O}/exploits-{kind}-400-{side}/exploits.json'))
        except FileNotFoundError:
            return None
        rows = {}
        for r in d['data'].get('rows', []) + d['data'].get('powerRows', []):
            rows[r['tag']] = r
        out[side] = {t: {'value': rows[t]['winRate']['value'], 'n': rows[t]['matches'], 'tool': next((c['value'] for c in d['checks'] if c['id'] == f'exploit.{t}'), None)} for t in tags if t in rows}
        out[side]['_hash'] = d['params']['contentHash']
    res = {}
    for t in tags:
        if t not in out['base']:
            continue
        b, a = out['base'][t], out['after'][t]
        pb, pa = b['value'] / 100, a['value'] / 100
        se = math.sqrt(pb * (1 - pb) / b['n'] + pa * (1 - pa) / a['n']) * 100
        dd = a['value'] - b['value']
        res[t] = {'base': b, 'after': a, 'diff': dd, 'ci': (dd - 1.96 * se, dd + 1.96 * se)}
    res['_hash'] = (out['base']['_hash'], out['after']['_hash'])
    return res


if __name__ == '__main__':
    result = {'mirror': mirror()}
    result['a18'] = exploit_rows('a18', ['duel.no_research.standard', 'duel.no_research.short', 'diff.few_then_evolve.4.short', 'diff.few_then_evolve.4.standard'])
    result['power'] = exploit_rows('power', ['power.no_power.standard', 'power.no_power.short'])
    print(json.dumps(result, indent=1))
