"""The detail standard for world items (art round, world wave A; item 47 audit 5.2, rows Turrets, Forts, Bases and
base skins, Decorations): the per-item opt-in and the checks against the installed sheet.

World items live several to a module, each a namespace from its factory (`common.turret_module`,
`common.base_module`, `fort_toon.make`, `decorations.deco_module`, `base_collapse` kits), so the opt-in is per item:

    look_world.opt_in(MOD, {"#8C7B68": "stone", "#7A5A3C": "wood", ..., "team": "cloth"}, highlight=1.2, shade={...})

sets the units' opt-in on that namespace (`DETAIL_STANDARD`, `MATERIAL_KINDS`, `LOOK_HIGHLIGHT`, `LOOK_SHADE`,
`LOOK_RIM`; `ageborn_art/look.py`: the lifts L1, L2, L3 and L5, two-tone team parts through `look.team_part`) plus
three world knobs that `look.py` reads:

  LOOK_HEIGHT_LU  a turret's dirt bands in its authored lu (its parts are built at authored size and scaled by
                  TURRET_SCALE at render, while HEIGHT_LU is the rendered height)
  LOOK_OUTLINE    a decoration keeps its own thinner prop line, with outline v4's inner cover (0.35 lu); a base
                  keeps the v3 line's outer width (2.5 px: the base skins' footprint contract measures the
                  standard base's silhouette, which v4's 2.3 px would pull in by a pixel) with v4's colour and
                  inner cover
  LOOK_CHECKS     `checks` below in place of the unit checks: a turret's team zone is a pennant or a band (not 18%
                  of the silhouette), bases are outside the A11 colour rule, and the reference is the installed
                  world sheet (not public/art/units)

An item without the opt-in renders exactly as before (every look hook is a no-op for it).

As a tool (no Blender), the same comparison for installed sheets, e.g. a fort after `finish_meta`, or the gate's
numbers for a whole set:

    <venv>/bin/python art/blender/world/look_world.py public/art/turrets/stone/rock_tosser.json [...] --ref 45647d4

`checks` (a hard failure stops the install, as for the units; the reference is AGEBORN_LOOK_REF, a directory tree or a
git ref, default HEAD: pass the wave's base commit so a re-render is measured against the shipped sheet):
  contract  the same clips (frames, sequence, durations, impact, loop), canvas, feet and contract meta (pivot, aim
            limits, mounts, flags, lights, smoke, horn, props, glow, shadow, the fort keys) as the reference; per-frame
            anchors (the turret's muzzle, the base's mounts) within 0.05 lu
  pixels    the 1x sheet (and a fort's HD sheet, which the game loads on dense screens) within +2% of the reference's
            pixels (audit 5.1 rule 11: decoded memory must not grow); a decoration that gains its idle `loop` clip
            may grow to DECO_LOOP_SHEET_PX, a banner's sheet (world F)
  colour    turrets: the A11 colour rule <= 10% on the RGBA frames and the encoded sheet; bases, skins, forts,
            decorations and kits (outside the rule's scope): no frame worse than the reference's (+0.5 points)
  team      no frame's team share below the reference frame's (-0.5 points) and the composed item's visible team
            share not below the reference's (-0.3 points): never less team than today
  orange    bases and skins: the blue side's share of non-team pixels that read as the orange team (README "Orange
            check": hue 10-45 degrees, saturation and value >= 45%) not above the reference's (+0.5 points)
  metrics   the composed item at game scale (`look2d.game_metrics` at the sheet's own density) against its class's
            floors (`FLOORS`; reported, the review's guide, not a gate)

The world HD tier (Track HD, owner approved 2026-12-08): bases, base skins, turrets and decorations ship an HD sheet
next to the 1x one (`<slug>.hd.json`: the same render at twice the density, which the game draws on dense screens).
`installed` names it as the second reference, so a later re-render is checked against both shipped sheets. A new HD
sheet is checked against its own 1x sheet (`check_hd`, `render_hd.py`; on installed sheets `look_world.py --hd`), like
with like: each HD frame brought to the 1x density by the pipeline's own 2:1 filter (`_half`)
  contract  the same frames, clips, anchors, canvas (twice the 1x pixels), feet (twice) and contract meta as its 1x
            sheet, `pxPerLu` and `meta.scale` twice the 1x sheet's
  picture   every halved frame is its 1x frame up to the two palettes' quantization (mean difference <= 6 levels
            for a frame of 1,024 px or more, up to 16 for one of 256 px or fewer such as a blink or a signal lamp; no
            more than 2 pixels whose opacity moves by more than half)
  colour    turrets: the A11 colour rule <= 10% on every HD frame as drawn; turrets and decorations: no halved frame
            above max(10%, its 1x frame) + 0.5 points (bases and skins, outside the A11 rule: reported)
  team      no halved frame's team share more than 0.5 points below its 1x frame's; the composed item's visible team
            share not below the 1x item's (-0.3 points, or 1% of a large share) and its team mass not below 0.98 of it
  orange    bases and skins: the blue side's orange-reading share at crumble 0 and 3, and with the full Treasury, not
            above the 1x sheet's (+0.5; each frame alone reported)
  metrics   the composed item at game scale against the HD row (`FLOORS["hd"]`, the war machines' HD row, as the
            forts take it; reported)
A share on a small frame may also move by `HD_PX_TOL` pixels (two 256-colour palettes); the numbers at both sheets'
own densities and at game scale are reported.
"""
import argparse
import json
import math
import os
import subprocess
import sys
import tempfile

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))

# Game-scale floors per class at the class's own sheet density (flat <=, micro >=, edge >=, highlight >=): the war
# machines' row of audit 5.2 (flat 0.30, micro 3.4, edge 0.45, highlight 0.06 on the HD sheet), carried to the world
# densities by what the density alone does to 16 detailed war machines (Bronze to Modern; their idle 0 on the HD sheet,
# on the 1x sheet and box-resized to 1.025 px/lu): flat -0.05 / -0.08, micro +0.45 / +0.6, edge -0.01, highlight
# x0.44 / x0.37. Forts load their HD sheet on dense screens, so they take the row itself.
FLOORS = {
    "turret": {"flat": 0.25, "micro": 3.85, "edge": 0.44, "highlight": 0.026},       # 1x, 1.23 px/lu, drawn 1.49x
    "decoration": {"flat": 0.25, "micro": 3.85, "edge": 0.44, "highlight": 0.026},   # 1x in battle; HD in Customize
    "base": {"flat": 0.22, "micro": 4.0, "edge": 0.44, "highlight": 0.022},          # 1.025 px/lu, drawn 1.79x
    "fort": {"flat": 0.30, "micro": 3.4, "edge": 0.45, "highlight": 0.06},           # HD, 2.46 px/lu, drawn 0.74x
    # the world HD tier's sheets (bases and skins 2.05 px/lu drawn 0.89x, turrets and decorations 2.46 drawn 0.74x
    # at DPR 2): the forts' row, the war machines' HD row of audit 5.2
    "hd": {"flat": 0.30, "micro": 3.4, "edge": 0.45, "highlight": 0.06},
}
# the world HD tier: the classes that ship an HD sheet next to the 1x one (`<slug>.hd.json`)
HD_KINDS = ("turret", "base", "decoration")
CONTRACT_META = ("kind", "age", "pxPerLu", "feetPx", "heightLu", "pivotLu", "aimLimits", "fireKind", "modelScale",
                 "mountsLu", "flags", "lightsLu", "smokeLu", "hornLu", "props", "skin", "topple", "collapseMaterial",
                 "auraLu", "glowLu", "glintsLu", "shadowLu", "motion", "mirror", "id", "style", "fortKind", "material",
                 "footLu", "flag", "door", "crew", "muzzleLu", "pieces", "heaps")
CLIP_KEYS = ("frames", "sequence", "durations", "loop", "impact")
# a frame's team share may sit this far below the installed frame's (points); the composed item's may not drop
TEAM_FRAME_TOL = 0.5
# world F (the decorations' idle loop): the 1x sheet pixels a decoration may reach when it gains a `loop` clip its
# installed sheet lacks (the Royal Standard's 192 x 104, the largest decoration sheet shipped with a loop); the
# decorations' tests hold the same cap on every decoration sheet
DECO_LOOP_SHEET_PX = 192 * 104
TEAM_BLUE = (0x2F / 255, 0x7D / 255, 0xF6 / 255)
ALT_TINT = (1.0, 0.0, 1.0)


# -- opt-in -------------------------------------------------------------------------------------------------------
def opt_in(mod, kinds, *, highlight=None, shade=None, rim=None):
    """Opts one world item into the detail standard (see the module doc). Returns the item."""
    from ageborn_art import look
    kind = mod.EXTRA_META.get("kind")
    mod.DETAIL_STANDARD = True
    mod.MATERIAL_KINDS = dict(kinds)
    if highlight is not None:
        mod.LOOK_HIGHLIGHT = highlight
    if shade:
        mod.LOOK_SHADE = dict(shade)
    if rim:
        mod.LOOK_RIM = dict(rim)
    if kind == "turret":
        mod.LOOK_HEIGHT_LU = round(mod.HEIGHT_LU / mod.EXTRA_META.get("modelScale", 1.0), 2)
    if kind == "decoration":
        mod.LOOK_OUTLINE = tuple(mod.OUTER_OUTLINE[:3]) + (look.UNIT_OUTLINE_V4[3],)
    if kind == "base":
        from ageborn_art import config
        width = getattr(mod, "OUTER_OUTLINE", config.UNIT_OUTLINE_V3)[0]
        mod.LOOK_OUTLINE = (width,) + tuple(look.UNIT_OUTLINE_V4[1:])
    mod.LOOK_CHECKS = checks
    return mod


# -- the reference sheet --------------------------------------------------------------------------------------------
def installed(mod):
    """The repository paths of an item's installed sheets: the 1x sheet first, then the HD sheet the game loads on
    dense screens (forts; the world HD tier's bases, skins, turrets and decorations)."""
    k = mod.EXTRA_META.get("kind")
    skin = getattr(mod, "SKIN", None)
    if k == "turret":
        x1 = f"public/art/turrets/{mod.AGE}/{mod.FILE_SLUG}.json"
    elif k == "base":
        x1 = f"public/art/bases/skins/{mod.FILE_SLUG}.json" if skin else f"public/art/bases/{mod.FILE_SLUG}.json"
    elif k == "baseCollapseKit":
        return [f"public/art/bases/skins/{mod.FILE_SLUG}.json" if skin else f"public/art/bases/{mod.FILE_SLUG}.json"]
    elif k == "decoration":
        x1 = f"public/art/cosmetics/decorations/{mod.FILE_SLUG}.json"
    elif k == "fort":
        return [f"public/art/forts/{mod.AGE}/{mod.SLUG}.json", f"public/art/forts/{mod.AGE}/{mod.SLUG}.hd.json"]
    else:
        raise ValueError(f"{mod.SLUG}: no world kind {k!r}")
    return [x1, hd_path(x1)]


def hd_path(x1):
    """The HD twin of a 1x sheet path (`<slug>.json` -> `<slug>.hd.json`)."""
    return x1[: -len(".json")] + ".hd.json"


def ref_sheet(rel, ref=None):
    """A local copy of the reference sheet `rel` (json and png): AGEBORN_LOOK_REF names a directory tree or a git ref
    (default HEAD). None when the reference has no such sheet."""
    ref = ref or os.environ.get("AGEBORN_LOOK_REF", "HEAD")
    if os.path.isdir(ref):
        p = os.path.join(ref, rel)
        return p if os.path.exists(p) else None
    tmp = tempfile.mkdtemp(prefix="lookref_world_")
    try:
        data = subprocess.run(["git", "-C", REPO, "show", f"{ref}:{rel}"], capture_output=True, check=True).stdout
        with open(os.path.join(tmp, os.path.basename(rel)), "wb") as fh:
            fh.write(data)
        image = json.loads(data)["meta"]["image"]
        png = os.path.join(os.path.dirname(rel), image)
        data = subprocess.run(["git", "-C", REPO, "show", f"{ref}:{png}"], capture_output=True, check=True).stdout
        with open(os.path.join(tmp, image), "wb") as fh:
            fh.write(data)
    except (subprocess.CalledProcessError, KeyError, ValueError):
        return None
    return os.path.join(tmp, os.path.basename(rel))


# -- composition ----------------------------------------------------------------------------------------------------
def _named(fr, clip, i=0):
    for n in fr:
        if n.endswith(f"_{clip}_{i:02d}"):
            return n
    return None


def _comp(fr, name, tint):
    from ageborn_art import look2d
    if name is None or name not in fr:
        return None
    return look2d.composite(fr[name], fr.get(name + "_team"), tint)


def _stack(parts):
    from ageborn_art import look2d
    out = None
    for p in parts:
        if p is not None:
            out = p.copy() if out is None else look2d.over(p, out)
    return out


def composed(fr, d, tint=TEAM_BLUE, step=0, treasury=0):
    """The item as the game shows it: a turret's mount with its head (idle frame `step`) over it; a base's body
    (crumble `step`) with its flags and props at their hold frame (and its Treasury at level `treasury`, 0: none); a
    fort's body with its crew front and flag; a decoration's body with its loop (frame `step`); a collapse kit's first
    piece."""
    a = d["meta"]["ageborn"]
    k = a.get("kind")
    if k == "turret":
        return _stack([_comp(fr, _named(fr, "mount"), tint), _comp(fr, _named(fr, "idle", step), tint)])
    if k == "base":
        back, front = [], []
        for f in a.get("flags", []):
            if step <= f.get("crumbleMax", 3):
                (back if f.get("z") == "back" else front).append(_comp(fr, _named(fr, f["clip"]), tint))
        for p in a.get("props", []):
            if p.get("crumbleMin", 0) <= step <= p.get("crumbleMax", 3):
                c = _comp(fr, _named(fr, p["clip"], p.get("holdFrame", 0)), tint)
                (back if p.get("z") == "back" else front).append(c)
        body = [_comp(fr, _named(fr, "body", step), tint)]
        if treasury > 0:
            body.append(_comp(fr, _named(fr, "treasury", treasury - 1), tint))
        return _stack(back + body + front)
    if k == "fort":
        if "body" in a["clips"]:
            return _stack([_comp(fr, _named(fr, "body", step), tint), _comp(fr, _named(fr, "front", step), tint),
                           _comp(fr, _named(fr, "flag"), tint)])
        return _comp(fr, _named(fr, "trap", step), tint)
    if k == "decoration":
        return _stack([_comp(fr, _named(fr, "body"), tint), _comp(fr, _named(fr, "loop", step), tint)])
    return _comp(fr, _named(fr, "piece", step), tint)


def _identity(arr):
    return arr


def team_visible(fr, d, step=0, view=_identity, thr=0.08):
    """The composed item's visible team share (% of its silhouette): pixels whose colour changes with the tint (by more
    than `thr` in a channel). `view` resamples the composite first (the HD check's game scale)."""
    a = composed(fr, d, TEAM_BLUE, step)
    b = composed(fr, d, ALT_TINT, step)
    if a is None:
        return 0.0
    a, b = view(a), view(b)
    sil = a[..., 3] > 0.5
    diff = np.abs(a[..., :3] - b[..., :3]).max(-1) > thr
    return 100.0 * (diff & sil).sum() / max(1, sil.sum())


def team_mass(fr, d, step=0, view=_identity):
    """The composed item's team colour per silhouette pixel: the mean of how far its colour moves with the tint (summed
    over the channels). Resampling keeps it (the tint enters every pixel linearly), so an HD sheet and its 1x sheet
    drawn at one scale carry the same team mass, whatever their edges' softness."""
    a = composed(fr, d, TEAM_BLUE, step)
    b = composed(fr, d, ALT_TINT, step)
    if a is None:
        return 0.0
    a, b = view(a), view(b)
    sil = a[..., 3] > 0.5
    return float(np.abs(a[..., :3] - b[..., :3]).sum(-1)[sil].sum() / max(1, sil.sum()))


def orange_pct(fr, d, step=0, view=_identity, treasury=0):
    """README's orange check on the blue side: non-team pixels with hue 10-45 degrees and saturation and value at
    least 45%, % of the silhouette of the composed item (`view`: as in `team_visible`; `treasury`: its level)."""
    a = composed(fr, d, TEAM_BLUE, step, treasury)
    b = composed(fr, d, ALT_TINT, step, treasury)
    if a is None:
        return 0.0
    a, b = view(a), view(b)
    sil = a[..., 3] > 0.5
    team = np.abs(a[..., :3] - b[..., :3]).max(-1) > 0.08
    rgb = a[..., :3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    d_ = np.maximum(mx - mn, 1e-6)
    r, g, bb = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.where(mx == r, ((g - bb) / d_) % 6, np.where(mx == g, (bb - r) / d_ + 2, (r - g) / d_ + 4)) * 60
    bad = sil & ~team & (hue >= 10) & (hue <= 45) & (sat >= 0.45) & (mx >= 0.45)
    return 100.0 * bad.sum() / max(1, sil.sum())


def frame_orange_pct(base, team):
    """The orange check on one frame: its non-team pixels (blue team layer under it) with hue 10-45 degrees and
    saturation and value at least 45%, % of the frame's silhouette."""
    from ageborn_art import look2d
    a = look2d.composite(base, team, TEAM_BLUE)
    b = look2d.composite(base, team, ALT_TINT)
    sil = a[..., 3] > 0.5
    tm = np.abs(a[..., :3] - b[..., :3]).max(-1) > 0.08
    rgb = a[..., :3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    d_ = np.maximum(mx - mn, 1e-6)
    r, g, bb = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.where(mx == r, ((g - bb) / d_) % 6, np.where(mx == g, (bb - r) / d_ + 2, (r - g) / d_ + 4)) * 60
    bad = sil & ~tm & (hue >= 10) & (hue <= 45) & (sat >= 0.45) & (mx >= 0.45)
    return 100.0 * bad.sum() / max(1, sil.sum())


def item_metrics(path, steps=None):
    """Game-scale metrics of the composed item (rest: step 0) and their mean over `steps`."""
    from ageborn_art import look2d
    fr, d = look2d.frames_of(path)
    a = d["meta"]["ageborn"]
    out = {"rest": look2d.game_metrics(composed(fr, d), a["pxPerLu"])}
    if steps:
        ms = [look2d.game_metrics(c, a["pxPerLu"]) for c in (composed(fr, d, step=s) for s in steps) if c is not None]
        out["mean"] = {k: round(float(np.mean([m[k] for m in ms])), 3) for k in ms[0]}
    return out


def floor_misses(cls, m):
    f = FLOORS.get(cls)
    if not f:
        return []
    miss = []
    if m["flat"] > f["flat"]:
        miss.append(f"flat {m['flat']} > {f['flat']}")
    for k in ("micro", "edge", "highlight"):
        if m[k] < f[k]:
            miss.append(f"{k} {m[k]} < {f[k]}")
    return miss


def _class(d):
    k = d["meta"]["ageborn"].get("kind")
    return "base" if k in ("base", "baseCollapseKit") else k


def _steps(d):
    a = d["meta"]["ageborn"]
    clips = a["clips"]
    k = a.get("kind")
    if k == "turret":
        return list(range(clips["idle"]["frames"]))
    if k == "base":
        return list(range(clips["body"]["frames"]))
    if k == "fort":
        return list(range(clips["body"]["frames"])) if "body" in clips else list(range(clips["trap"]["frames"]))
    if k == "decoration":
        return list(range(clips["loop"]["frames"])) if "loop" in clips else [0]
    return [0]


# -- the checks -----------------------------------------------------------------------------------------------------
def compare(new_path, ref_path, rgba_rule=None):
    """Every check of the module doc for one new sheet against its reference. Returns (results, hard failures)."""
    from ageborn_art import look2d
    a, ad = look2d.frames_of(new_path)
    b, bd = look2d.frames_of(ref_path)
    am, bm = ad["meta"]["ageborn"], bd["meta"]["ageborn"]
    cls = _class(ad)
    hard, res = [], {"class": cls}
    # contract
    for key in CONTRACT_META:
        if key in bm and key in am and am[key] != bm[key]:
            hard.append(f"meta {key} {am[key]!r} != installed {bm[key]!r}")
    if am.get("widthLu") != bm.get("widthLu"):
        res["widthLu"] = [am.get("widthLu"), bm.get("widthLu")]
        if cls != "base" and abs((am.get("widthLu") or 0) - (bm.get("widthLu") or 0)) > 3.0:
            hard.append(f"widthLu {am.get('widthLu')} vs installed {bm.get('widthLu')}")
    worst_anchor = 0.0
    for clip, bc in bm["clips"].items():
        ac = am["clips"].get(clip)
        if ac is None:
            hard.append(f"clip {clip} missing")
            continue
        for k in CLIP_KEYS:
            if k in bc and ac.get(k) != bc[k]:
                hard.append(f"clip {clip} {k} {ac.get(k)!r} != installed {bc[k]!r}")
        for tr, pts in (bc.get("anchorsLu") or {}).items():
            mine = (ac.get("anchorsLu") or {}).get(tr)
            if mine is None or len(mine) != len(pts):
                hard.append(f"clip {clip} anchor {tr} missing or a different length")
                continue
            dev = max(max(abs(p[0] - q[0]), abs(p[1] - q[1])) for p, q in zip(mine, pts))
            worst_anchor = max(worst_anchor, dev)
            if dev > 0.05:
                hard.append(f"clip {clip} anchor {tr} moved {dev:.2f} lu")
    res["anchorWorstLu"] = round(worst_anchor, 3)
    any_b = next(iter(bd["frames"].values()))["sourceSize"]
    any_a = next(iter(ad["frames"].values()))["sourceSize"]
    if any_a != any_b:
        hard.append(f"canvas {any_a} != installed {any_b}")
    # pixels
    px = ad["meta"]["size"]["w"] * ad["meta"]["size"]["h"]
    rpx = bd["meta"]["size"]["w"] * bd["meta"]["size"]["h"]
    res["sheetPx"] = [ad["meta"]["size"]["w"], ad["meta"]["size"]["h"]]
    res["sheetPxVsRef"] = round(px / rpx, 4)
    limit = rpx * 1.02
    loop_added = cls == "decoration" and "loop" in am["clips"] and "loop" not in bm["clips"]
    if loop_added:
        # a static prop that gains its idle loop (world F) may grow by the loop's frames, up to the largest
        # decoration sheet that shipped with a loop (DECO_LOOP_SHEET_PX at 1.23 px/lu; the HD sheet's at its density):
        # its decoded memory stays inside what the lane already holds for a banner
        limit = max(limit, DECO_LOOP_SHEET_PX * (am.get("pxPerLu", 1.23) / 1.23) ** 2)
        res["loopAdded"] = True
    if px > limit:
        hard.append(f"sheet pixels {px / rpx:.3f} x the installed sheet (limit {limit / rpx:.2f})")
    # colour rule
    worst_new = worst_up = (0.0, None)
    for n in a:
        if n.endswith("_team"):
            continue
        p = look2d.rule_pct(a[n], a.get(n + "_team"))
        if p > worst_new[0]:
            worst_new = (p, n)
        if cls != "turret" and n in b:
            q = look2d.rule_pct(b[n], b.get(n + "_team"))
            if p > max(10.0, q) + 0.5 and p - max(10.0, q) > worst_up[0]:
                worst_up = (p - max(10.0, q), n)
    res["colourRuleEncodedPct"] = [round(worst_new[0], 2), worst_new[1]]
    if cls == "turret":
        if worst_new[0] > 10.0 or (rgba_rule or 0.0) > 10.0:
            hard.append(f"colour rule {max(worst_new[0], rgba_rule or 0.0):.1f}% > 10%")
        if rgba_rule is not None:
            res["colourRuleRgbaPct"] = rgba_rule
    elif worst_up[1]:
        hard.append(f"colour rule {worst_up[1]} {worst_up[0]:.1f} points above max(10%, the installed frame)")
    # team share per frame and of the composed item
    low = (0.0, None)
    for n in b:
        if n.endswith("_team") or b.get(n + "_team") is None:
            continue
        # (a prop that gains its loop moved its moving part, often its team part, out of the body frame: the composed
        # item's visible team share below holds it to the installed one)
        if loop_added and "_body_" in n:
            continue
        q = look2d.team_share(b[n], b[n + "_team"])
        p = look2d.team_share(a[n], a.get(n + "_team")) if n in a else 0.0
        if q - p > low[0]:
            low = (q - p, n)
    if low[0] > TEAM_FRAME_TOL:
        hard.append(f"team share of {low[1]} {low[0]:.1f} points below the installed frame")
    res["teamFrameDropWorst"] = [round(low[0], 2), low[1]]
    tv, tr = team_visible(a, ad), team_visible(b, bd)
    res["teamVisiblePct"] = [round(tv, 2), round(tr, 2)]
    if tv < tr - 0.3:
        hard.append(f"visible team share {tv:.1f}% < installed {tr:.1f}%")
    # orange check (bases and skins)
    if am.get("kind") == "base":
        steps = [0, ad["meta"]["ageborn"]["clips"]["body"]["frames"] - 1]
        ora = [(round(orange_pct(a, ad, s), 2), round(orange_pct(b, bd, s), 2)) for s in steps]
        res["orangePct"] = ora
        for (p, q), s in zip(ora, steps):
            if p > q + 0.5:
                hard.append(f"orange share at crumble {s} {p}% > installed {q}%")
    # metrics (soft)
    steps = _steps(ad)
    m_new = {"rest": look2d.game_metrics(composed(a, ad), am["pxPerLu"])}
    m_ref = {"rest": look2d.game_metrics(composed(b, bd), bm["pxPerLu"])}
    ms = [look2d.game_metrics(c, am["pxPerLu"]) for c in (composed(a, ad, step=s) for s in steps) if c is not None]
    m_new["mean"] = {k: round(float(np.mean([m[k] for m in ms])), 3) for k in ms[0]}
    res["metrics"] = m_new
    res["refMetrics"] = m_ref
    res["floorMisses"] = floor_misses(cls, m_new["rest"])
    return res, hard


def _half(arr):
    """The pipeline's own 2:1 downsample (`pipeline._half`: premultiplied box): an HD frame at its 1x sheet's density."""
    h, w = arr.shape[0] // 2 * 2, arr.shape[1] // 2 * 2
    a = arr[:h, :w]
    pm = a[..., :3] * a[..., 3:4]
    pm = pm.reshape(h // 2, 2, w // 2, 2, 3).mean(axis=(1, 3))
    al = a[..., 3].reshape(h // 2, 2, w // 2, 2).mean(axis=(1, 3))[..., None]
    rgb = np.where(al > 1e-6, pm / np.maximum(al, 1e-6), 0)
    return np.concatenate([rgb, al], -1).astype(np.float32)


# the HD check's like-for-like comparison: the two sheets are quantized to their own 256-colour palettes, which moves
# a few pixels of a small frame (a flame, a coin pile, a pennant: 400-2,500 px at 1x) past the rule's thresholds, so a
# share may move by this many pixels of the frame as well as by the standard's points
HD_PX_TOL = 6
# the same picture: a frame halved by the pipeline's filter differs from its 1x frame by quantization only (each sheet's
# palette rounds the colours and the alpha of a soft edge): a small mean difference, and no pixel whose opacity moves
# by more than half (a pixel of another shape). A big frame's colour regions each round their own way, so their errors
# average out (2-4 levels); a small frame (a signal lamp, a blink: 30-150 px) is one or two regions, each set by one
# entry of each sheet's 256-colour palette (Solar Sail Ark's blink: mint in the HD palette, grey-white in the 1x one),
# so its mean is that entry's error. The limit runs from HD_SAME_SMALL_LEVELS at HD_SAME_MIN_PX pixels or fewer to
# HD_SAME_MEAN_LEVELS at HD_SAME_BIG_PX or more (log-linear between); the shape test holds for every frame, and a
# changed colour (a red light for a green one) is a hundred levels and more
HD_SAME_MEAN_LEVELS = 6.0
HD_SAME_SMALL_LEVELS = 16.0
HD_SAME_MIN_PX = 256
HD_SAME_BIG_PX = 1024
HD_SAME_ALPHA_PX = 2


def _same_limit(px):
    """The same-picture limit (mean levels) of a frame of `px` pixels (the comment above)."""
    if px <= HD_SAME_MIN_PX:
        return HD_SAME_SMALL_LEVELS
    if px >= HD_SAME_BIG_PX:
        return HD_SAME_MEAN_LEVELS
    t = (math.log(px) - math.log(HD_SAME_MIN_PX)) / (math.log(HD_SAME_BIG_PX) - math.log(HD_SAME_MIN_PX))
    return HD_SAME_SMALL_LEVELS + t * (HD_SAME_MEAN_LEVELS - HD_SAME_SMALL_LEVELS)


def _tol(points, px, sil):
    """A share's tolerance in points: the standard's, or HD_PX_TOL pixels of a small silhouette when that is more."""
    return max(points, 100.0 * HD_PX_TOL / max(1, sil))


def check_hd(hd_json, x1_json):
    """The world HD tier's checks of an HD sheet against its own 1x sheet (the module doc's list). Returns (results,
    hard failures).

    The HD sheet and its 1x sheet are the same render at two densities, so the checks compare like with like: every HD
    frame is brought to the 1x density by the pipeline's own 2:1 filter (`_half`) and must then be its 1x frame up to
    the two sheets' palette quantization (the same picture), and the standard's colour, team and orange checks hold
    against the 1x numbers (with `HD_PX_TOL` pixels for small frames). Compared at their own densities, the 1x sheet's
    box filter spreads thin team zones and blends small saturated accents (gold, flames), which moves the threshold
    shares by up to 2-6 points either way and says nothing about the HD sheet; those numbers and the ones at game scale
    (both drawn at 1.83 device px per lu, as the GPU draws them at DPR 2) are reported."""
    from ageborn_art import look2d
    a, ad = look2d.frames_of(hd_json)
    b, bd = look2d.frames_of(x1_json)
    am, bm = ad["meta"]["ageborn"], bd["meta"]["ageborn"]
    cls = _class(ad)
    hard, res = [], {"class": cls}
    # contract: every key but the density, which doubles
    for key in sorted(set(am) | set(bm)):
        if key in ("pxPerLu", "feetPx"):
            continue
        if am.get(key) != bm.get(key):
            hard.append(f"meta {key} differs from the 1x sheet")
    if abs(am.get("pxPerLu", 0) - 2 * bm.get("pxPerLu", 0)) > 1e-3:
        hard.append(f"pxPerLu {am.get('pxPerLu')} != 2 x {bm.get('pxPerLu')}")
    if [round(2 * v, 3) for v in bm.get("feetPx", [])] != [round(v, 3) for v in am.get("feetPx", [])]:
        hard.append(f"feetPx {am.get('feetPx')} != 2 x {bm.get('feetPx')}")
    if abs(float(ad["meta"].get("scale", 0)) - 2 * float(bd["meta"].get("scale", 0))) > 1e-6:
        hard.append(f"meta.scale {ad['meta'].get('scale')} != 2 x {bd['meta'].get('scale')}")
    if ad.get("animations") != bd.get("animations"):
        hard.append("animations differ from the 1x sheet")
    fa, fb = ad["frames"], bd["frames"]
    if set(fa) != set(fb):
        hard.append(f"frames differ: {sorted(set(fa) ^ set(fb))[:6]}")
    for n in sorted(set(fa) & set(fb)):
        sa, sb = fa[n]["sourceSize"], fb[n]["sourceSize"]
        if sa["w"] != 2 * sb["w"] or sa["h"] != 2 * sb["h"]:
            hard.append(f"canvas of {n} {sa} != 2 x {sb}")
            break
        if fa[n].get("anchor") != fb[n].get("anchor"):
            hard.append(f"anchor of {n} differs")
            break
    res["sheetPx"] = [ad["meta"]["size"]["w"], ad["meta"]["size"]["h"]]
    res["decodedMB"] = round(ad["meta"]["size"]["w"] * ad["meta"]["size"]["h"] * 4 / 1e6, 2)
    res["x1DecodedMB"] = round(bd["meta"]["size"]["w"] * bd["meta"]["size"]["h"] * 4 / 1e6, 2)
    if hard:
        return res, hard
    names = [n for n in b if n in a]
    h = {n: _half(a[n]) for n in names}
    sil = {n: int(look2d.silhouette(b, n).sum()) for n in names if not n.endswith("_team")}
    # the same picture
    worst_mean, worst_alpha, worst_soft = (0.0, None, HD_SAME_MEAN_LEVELS), (0, None), (1.0, None)
    for n in names:
        if h[n].shape != b[n].shape:
            hard.append(f"{n} halved is {h[n].shape[:2]}, its 1x frame {b[n].shape[:2]}")
            continue
        ah, ab = h[n][..., 3], b[n][..., 3]
        m = (ah > 0.05) | (ab > 0.05)
        if not m.any():
            continue
        d = float(np.abs(h[n] - b[n])[m].mean()) * 255
        lim = _same_limit(int(m.sum()))
        if d / lim > worst_mean[0] / worst_mean[2]:
            worst_mean = (d, n, lim)
        moved = int((np.abs(ah - ab) > 0.5).sum())
        if moved > worst_alpha[0]:
            worst_alpha = (moved, n)
        soft = float(np.minimum(ah, ab).sum() / max(1e-6, np.maximum(ah, ab).sum()))
        if soft < worst_soft[0]:
            worst_soft = (soft, n)
    res["sameMeanLevelsWorst"] = [round(worst_mean[0], 2), worst_mean[1], round(worst_mean[2], 1)]
    res["sameAlphaMovedPxWorst"] = [worst_alpha[0], worst_alpha[1]]
    res["sameSoftOverlapWorst"] = [round(worst_soft[0], 4), worst_soft[1]]
    if worst_mean[0] > worst_mean[2]:
        hard.append(f"{worst_mean[1]} halved differs from its 1x frame by {worst_mean[0]:.1f} levels (limit {worst_mean[2]:.1f})")
    if worst_alpha[0] > HD_SAME_ALPHA_PX:
        hard.append(f"{worst_alpha[1]} halved: {worst_alpha[0]} pixels' opacity moves by more than half from its 1x frame")
    # colour rule: turrets the A11 rule on every HD frame as drawn; every class no frame above its 1x frame (halved)
    worst, worst_up, native_up = (0.0, None), (0.0, None), (0.0, None)
    for n in names:
        if n.endswith("_team"):
            continue
        p = look2d.rule_pct(a[n], a.get(n + "_team"))
        if p > worst[0]:
            worst = (p, n)
        q = look2d.rule_pct(b[n], b.get(n + "_team"))
        ph = look2d.rule_pct(h[n], h.get(n + "_team"))
        up = ph - max(10.0, q)
        if up > _tol(0.5, 0, sil[n]) and up > worst_up[0]:
            worst_up = (up, n)
        if p - max(10.0, q) > native_up[0]:
            native_up = (p - max(10.0, q), n)
    res["colourRuleEncodedPct"] = [round(worst[0], 2), worst[1]]
    res["colourRuleUpNative"] = [round(native_up[0], 2), native_up[1]]
    res["colourRuleUpHalved"] = [round(worst_up[0], 2), worst_up[1]]
    if cls == "turret" and worst[0] > 10.0:
        hard.append(f"colour rule {worst[0]:.1f}% > 10% ({worst[1]})")
    # bases and skins are outside the A11 rule (their colour check is the orange one, below, here frame by frame too):
    # the HD palette keeps a coin pile's or a brazier's gold a little more saturated than the 1x one (1.7 points on the
    # Keep's Treasury), which is reported
    if worst_up[1] and cls != "base":
        hard.append(f"colour rule of {worst_up[1]} (halved) {worst_up[0]:.1f} points above max(10%, its 1x frame)")
    # team share per frame, and the composed item's visible team share and team mass
    low = (0.0, None)
    for n in names:
        if n.endswith("_team") or b.get(n + "_team") is None:
            continue
        q = look2d.team_share(b[n], b[n + "_team"])
        p = look2d.team_share(h[n], h.get(n + "_team"))
        if q - p > _tol(TEAM_FRAME_TOL, 0, sil[n]) and q - p > low[0]:
            low = (q - p, n)
    res["teamFrameDropWorst"] = [round(low[0], 2), low[1]]
    if low[1]:
        hard.append(f"team share of {low[1]} (halved) {low[0]:.1f} points below its 1x frame")
    csil = int((composed(b, bd)[..., 3] > 0.5).sum())
    tv, tr = team_visible(h, ad), team_visible(b, bd)
    res["teamVisiblePct"] = [round(tv, 2), round(tr, 2)]
    if tv < tr - max(_tol(0.3, 0, csil), 0.01 * tr):
        hard.append(f"visible team share (halved) {tv:.2f}% < the 1x sheet's {tr:.2f}%")
    mh, mx1 = team_mass(h, ad), team_mass(b, bd)
    res["teamMass"] = [round(mh, 4), round(mx1, 4)]
    if mh < mx1 * 0.98:
        hard.append(f"team mass (halved) {mh:.4f} < 0.98 x the 1x sheet's {mx1:.4f}")
    at_hd = lambda arr: look2d.gpu_bilinear(arr, look2d.GAME_PX_PER_LU / am["pxPerLu"])     # noqa: E731
    at_x1 = lambda arr: look2d.gpu_bilinear(arr, look2d.GAME_PX_PER_LU / bm["pxPerLu"])     # noqa: E731
    res["atGameScale"] = {"teamVisiblePct": [round(team_visible(a, ad, view=at_hd), 2), round(team_visible(b, bd, view=at_x1), 2)],
                          "teamMass": [round(team_mass(a, ad, view=at_hd), 4), round(team_mass(b, bd, view=at_x1), 4)]}
    # orange check (bases and skins): the composed item at crumble 0 and 3, and every frame on its own (a Treasury level,
    # a prop loop's step) against its 1x frame
    if am.get("kind") == "base":
        steps = [0, am["clips"]["body"]["frames"] - 1]
        full = len(bd["animations"].get("treasury", [])) if bd.get("animations") else 0
        cases = [(s, 0) for s in steps] + ([(0, full)] if full else [])
        ora = [(round(orange_pct(h, ad, s, treasury=t), 2), round(orange_pct(b, bd, s, treasury=t), 2)) for s, t in cases]
        res["orangePct"] = ora
        res["atGameScale"]["orangePct"] = [(round(orange_pct(a, ad, s, view=at_hd, treasury=t), 2), round(orange_pct(b, bd, s, view=at_x1, treasury=t), 2)) for s, t in cases]
        for (p, q), (s, t) in zip(ora, cases):
            if p > q + 0.5:
                hard.append(f"orange share at crumble {s}{f' with Treasury {t}' if t else ''} (halved) {p}% > the 1x sheet's {q}%")
        # each frame alone (a Treasury level, a prop's step): reported; a coin pile's gold moves a few tenths with the
        # palettes, which the base as the game composes it (above) shows at its true weight
        up = (0.0, None)
        for n in names:
            if n.endswith("_team") or sil.get(n, 0) == 0:
                continue
            p, q = frame_orange_pct(h[n], h.get(n + "_team")), frame_orange_pct(b[n], b.get(n + "_team"))
            if p - q > up[0]:
                up = (p - q, n)
        res["orangeFrameUpWorst"] = [round(up[0], 2), up[1]]
    # metrics (soft): the HD item against the HD row, and its 1x sheet against its class's row
    m_hd = look2d.game_metrics(composed(a, ad), am["pxPerLu"])
    m_x1 = look2d.game_metrics(composed(b, bd), bm["pxPerLu"])
    res["metrics"] = {"hd": m_hd, "x1": m_x1}
    res["floorMisses"] = {"hd": floor_misses("hd", m_hd), "x1": floor_misses(cls, m_x1)}
    return res, hard


def checks(mod, out_dir, file_slug, stats, clip_meta, log=print):
    """`look.checks` for an opted-in world item (LOOK_CHECKS): see the module doc. Returns stats["look"]."""
    res = {"outline": "v4", "world": True}
    hard = []
    rgba = stats.get("colourRule", {}).get("worstPct")
    for rel in installed(mod):
        suffix = ".hd.json" if rel.endswith(".hd.json") else ".json"
        mine = os.path.join(out_dir, file_slug + suffix)
        ref = ref_sheet(rel)
        key = "hd" if suffix == ".hd.json" else "x1"
        if ref is None:
            res[key] = {"note": f"no reference sheet {rel}"}
            continue
        r, h = compare(mine, ref, rgba if key == "x1" else None)
        res[key] = r
        hard += [f"{key}: {x}" for x in h]
    res["failures"] = hard
    if hard:
        log("  LOOK (world) failures: " + "; ".join(hard))
    return res


def main():
    ap = argparse.ArgumentParser(description="Compare installed world sheets with their reference copies.")
    ap.add_argument("sheets", nargs="+", help="world sheets under public/art (a fort's .json and .hd.json)")
    ap.add_argument("--ref", default=None, help="a directory tree or a git ref (default AGEBORN_LOOK_REF or HEAD)")
    ap.add_argument("--hd", action="store_true",
                    help="check each HD sheet (`<slug>.hd.json`) against its own 1x sheet next to it (check_hd)")
    args = ap.parse_args()
    out = {}
    if args.hd:
        for p in args.sheets:
            x1 = p[: -len(".hd.json")] + ".json" if p.endswith(".hd.json") else None
            if x1 is None or not os.path.exists(x1):
                out[p] = {"note": "not an HD sheet with a 1x sheet next to it"}
                continue
            res, hard = check_hd(p, x1)
            out[p] = dict(res, failures=hard)
        print(json.dumps(out, indent=1))
        return
    for p in args.sheets:
        rel = os.path.relpath(os.path.abspath(p), REPO)
        ref = ref_sheet(rel, args.ref)
        if ref is None:
            out[rel] = {"note": "no reference sheet"}
            continue
        res, hard = compare(p, ref)
        out[rel] = dict(res, failures=hard)
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    sys.path.insert(0, os.path.dirname(HERE))
    sys.dont_write_bytecode = True
    main()
