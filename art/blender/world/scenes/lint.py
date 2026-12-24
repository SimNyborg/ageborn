"""Build checks for the backdrop scenes (job 6, owner item 56: "illogical things such as crooked roofs and things that
make no sense"). A scene that breaks one fails its render, so no scene can make these again:

1. roofs: no four-sided lathe with a squash (a rhombus roof over rectangular walls) and none without a turn of 45
   degrees (a diamond over a square tower). Roofs are `kit.hip_roof`, `kit.pyramid_roof`, `kit.spire_cap` and
   `kit.gable_roof`. A four-sided lathe that is not a roof says why on its line (`# lint: <reason>`).
2. rows: the buildings of one row (one strip, depths within 30 lu, footprints closer than 30 lu) share one yaw; a
   landmark (`landmark=True`) may turn on its own.
3. footing: every tree, bush and house a kit builder placed stands on the strip's `kit.Ground` (its base within 2.5
   lu of the surface under it, or a footing that reaches it), and nothing stands over open water or air.
4. anchors: every structure a sprite finishes (a mill's hub: its sails; a crownless palm trunk: its crown) has an
   anchored sprite (a loop or a bob) on its strip within 4 lu of it on screen.
5. clones: no build of one kind and size five or more times in a row at even steps (one depth within 12 lu, the steps'
   spread under an eighth of their mean, as a loop lays a row out); a planted row or a tree line whose crowns run into
   one mass (`with kit.planted():`) is meant to be even.
6. lanes: a boat's path sprite runs over open water only: under its waterline, along every visible stretch, the
   rendered strip shows the water's colour (registered with `kit.note_water`), not land.
7. falls: every waterfall and icefall has a source: a stream or snowfield that comes from at least 10 lu above its lip
   (`kit.waterfall(..., source=)`, `kit.note_fall`).

Checks 1, 4, 6 and 7 hold for every scene. Checks 2, 3 and 5 fail the scenes in STRICT (the ones job 6 has rebuilt on the
kit's ground, streets and trees) and are reported for the rest, until every scene is in STRICT.
"""
import ast
import math
import os

from world.scenes import kit

HERE = os.path.dirname(os.path.abspath(__file__))

# the scenes job 6 has rebuilt (checks 2, 3 and 5 fail them)
STRICT = {"industrial.classic", "gunpowder.windmill_polder", "gunpowder.treasure_cove"}

ROW_DY, ROW_GAP, ROW_YAW = 30.0, 30.0, 1.0
FOOT_TOL = 2.5
ANCHOR_TOL = 4.0
CLONE_N, CLONE_DY, CLONE_CV, CLONE_STEP = 5, 12.0, 0.12, 300.0


class LintError(Exception):
    pass


# -- 1. roofs (static, every scene source) --------------------------------------------------------
def _const(node):
    try:
        return ast.literal_eval(node)
    except Exception:
        return None


def roof_problems(path):
    """The four-sided lathes in one source file that make a rhombus or a diamond: [(line, text)]."""
    src = open(path).read()
    lines = src.splitlines()
    out = []
    for node in ast.walk(ast.parse(src)):
        if not isinstance(node, ast.Call):
            continue
        name = node.func.attr if isinstance(node.func, ast.Attribute) else getattr(node.func, "id", "")
        if name not in ("lathe", "cyl"):
            continue
        kw = {k.arg: k.value for k in node.keywords if k.arg}
        if _const(kw.get("segs")) != 4:
            continue
        if "# lint:" in lines[node.lineno - 1]:
            continue
        squash = _const(kw.get("squash")) if "squash" in kw else (1, 1)
        rot = kw.get("rot")
        why = None
        if squash is None or tuple(float(v) for v in squash) != (1.0, 1.0):
            why = "a squashed four-sided lathe is a rhombus over rectangular walls (use kit.hip_roof)"
        elif rot is None:
            why = "a four-sided lathe without a 45-degree turn is a diamond over its square (use kit.pyramid_roof or kit.spire_cap)"
        if why:
            out.append((node.lineno, why))
    return out


def check_sources(log=print):
    bad = []
    for name in sorted(os.listdir(HERE)):
        if name.endswith(".py"):
            for line, why in roof_problems(os.path.join(HERE, name)):
                bad.append(f"scenes/{name}:{line}: {why}")
    if bad:
        raise LintError("crooked roofs:\n  " + "\n  ".join(bad))


# -- per strip (2, 3, 5) --------------------------------------------------------------------------
def _half_x(w, d, yaw):
    a = math.radians(yaw)
    return abs(w / 2 * math.cos(a)) + abs(d / 2 * math.sin(a))


def row_problems(buildings):
    """Buildings of one row at different yaws: [text]."""
    n = len(buildings)
    parent = list(range(n))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i in range(n):
        xi, yi, _, wi, di, ai, _ = buildings[i]
        for j in range(i + 1, n):
            xj, yj, _, wj, dj, aj, _ = buildings[j]
            gap = abs(xi - xj) - _half_x(wi, di, ai) - _half_x(wj, dj, aj)
            if abs(yi - yj) <= ROW_DY and gap <= ROW_GAP:
                parent[find(i)] = find(j)
    rows = {}
    for i in range(n):
        rows.setdefault(find(i), []).append(buildings[i])
    out = []
    for row in rows.values():
        yaws = sorted({round(b[5], 1) for b in row if not b[6]})
        if len(yaws) > 1 and yaws[-1] - yaws[0] > ROW_YAW:
            xs = [b[0] for b in row]
            out.append(f"a row of {len(row)} buildings at x {min(xs):.0f}-{max(xs):.0f}, depth {row[0][1]:.0f} turns {yaws[0]}..{yaws[-1]} degrees")
    return out


def footing_problems(bases, grounds):
    """Things not standing on the strip's ground: [text]."""
    out = []
    for kind, x, y, zb, zt in bases:
        hits = [z for z in (g.z(x, y) for g in grounds) if z is not None]
        if not hits:
            out.append(f"{kind} at ({x:.0f}, {y:.0f}) stands over nothing")
            continue
        gz = max(hits)
        if zb > gz + FOOT_TOL:
            out.append(f"{kind} at ({x:.0f}, {y:.0f}) floats {zb - gz:.1f} lu over the ground")
        elif zt < gz - FOOT_TOL * 4:
            out.append(f"{kind} at ({x:.0f}, {y:.0f}) is buried {gz - zt:.1f} lu deep")
    return out


def clone_problems(builds):
    """One build repeated in a row at even steps (`CLONE_N` of one kind and size, one depth band, their steps varying by
    less than `CLONE_CV` of their mean: a row laid out by a loop, jitter or not; a scatter's steps vary far more): [text]."""
    groups = {}
    for kind, size, x, y in builds:
        groups.setdefault((kind, size), []).append((x, y))
    out = []
    for (kind, size), pts in groups.items():
        pts.sort()
        found = None
        for i in range(len(pts)):
            run = [pts[i]]
            for p in pts[i + 1:]:
                if abs(p[1] - pts[i][1]) > CLONE_DY:
                    continue
                if p[0] - run[-1][0] > CLONE_STEP:
                    break
                run.append(p)
            for k in range(len(run) - CLONE_N + 1):
                seg = run[k:k + CLONE_N]
                gaps = [b[0] - a[0] for a, b in zip(seg, seg[1:])]
                m = sum(gaps) / len(gaps)
                if m > 0 and (sum((g - m) ** 2 for g in gaps) / len(gaps)) ** 0.5 / m <= CLONE_CV:
                    found = seg
                    break
            if found:
                break
        if found:
            out.append(f"{kind} (size {size}) cloned at even steps: x {', '.join(f'{p[0]:.0f}' for p in found)}")
    return out


def check_layer(sc, layer, log=print):
    """Checks 2, 3 and 5 on the strip just built (kit.REG)."""
    reg = kit.REG
    problems = row_problems(reg["buildings"]) + clone_problems(reg["builds"])
    if reg["grounds"]:
        problems += footing_problems(reg["bases"], reg["grounds"])
    elif reg["bases"] and sc.key in STRICT and layer != "back":     # (the back strip's silhouettes stand on its haze)
        problems.append(f"{len(reg['bases'])} kit pieces on no kit.Ground")
    if not problems:
        return
    text = f"[{sc.key}.{layer}] " + "\n  ".join(problems)
    if sc.key in STRICT:
        raise LintError(text)
    log("lint (not strict yet): " + text)


# -- 4. anchors -----------------------------------------------------------------------------------
def anchor_problems(anchors, sprites):
    from world.scenes.common import FRAMES
    out = []
    for kind, layer, p in anchors:
        e = math.radians(FRAMES[layer]["elev"])
        sx, sy = p[0], -(p[2] * math.cos(e) + p[1] * math.sin(e))
        near = [s for s in sprites if s.get("kind") in ("loop", "bob") and s.get("layer") == layer
                and math.hypot(s["at"][0] - sx, s["at"][1] - sy) <= ANCHOR_TOL]
        if not near:
            out.append(f"the {kind} at screen ({sx:.0f}, {sy:.0f}) on the {layer} strip has no anchored sprite")
    return out


def check_anchors(sc, sprites, log=print):
    problems = anchor_problems(kit.SCENE_ANCHORS, sprites or [])
    if problems:
        raise LintError(f"[{sc.key}] " + "\n  ".join(problems))


# -- 6. lanes over open water ---------------------------------------------------------------------
def lane_problems(arrays, sprites, P, looks):
    """Boats' path sprites whose stretches run over land: [text]."""
    import numpy as np
    from world.scenes.common import FRAMES, X0, finish_layer, rgb01
    out = []
    for layer, waters in kit.WATER.items():
        arr = arrays.get(layer)
        if arr is None:
            continue
        f = FRAMES[layer]
        H, W = arr.shape[:2]
        for color, names in waters:
            col = np.zeros((H, 1, 4), np.float32)
            col[..., :3] = rgb01(color)
            col[..., 3] = 1.0
            want = finish_layer(col, P, layer, look=(looks or {}).get(layer))[:, 0, :3]
            for sp in sprites:
                if sp.get("kind") != "path" or sp.get("layer") != layer:
                    continue
                first = sp["group"][0]["frames"]
                first = first if isinstance(first, str) else first[0]
                if not any(first.startswith(n) for n in names):
                    continue
                bad, total, xs = 0, 0, []
                for a, b in zip(sp["keys"], sp["keys"][1:]):
                    if min(a[3], b[3]) < 0.5:
                        continue
                    for k in range(9):
                        t = k / 8
                        x, y = a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t
                        px, py = int(round((x - X0) * f["ppl"])), int(round((y - f["yTop"]) * f["ppl"])) + 3
                        if not (0 <= px < W and 0 <= py < H):
                            continue
                        total += 1
                        d = float(np.abs(arr[py, px, :3] - want[py]).max())
                        if arr[py, px, 3] > 0.5 and d > 0.14:
                            bad += 1
                            xs.append(x)
                if total and bad > total * 0.25:
                    out.append(f"the {first.rsplit('_', 1)[0]} lane on the {layer} strip runs over land at x {min(xs):.0f}-{max(xs):.0f} "
                               f"({bad} of {total} samples)")
    return out


def check_lanes(sc, arrays, sprites, log=print):
    problems = lane_problems(arrays, sprites or [], sc.pal, sc.look)
    if problems:
        raise LintError(f"[{sc.key}] " + "\n  ".join(problems))


# -- 7. falls with a source -----------------------------------------------------------------------
def fall_problems(falls):
    out = []
    for layer, lip, src in falls:
        if src is None:
            out.append(f"the fall at ({lip[0]:.0f}, {lip[1]:.0f}, {lip[2]:.0f}) on the {layer} strip has nothing feeding it")
        elif src[2] < lip[2] + 10:
            out.append(f"the fall at ({lip[0]:.0f}, {lip[1]:.0f}, {lip[2]:.0f}) on the {layer} strip is fed from below its lip")
    return out


def check_falls(sc, log=print):
    problems = fall_problems(kit.FALLS)
    if problems:
        raise LintError(f"[{sc.key}] " + "\n  ".join(problems))
