"""The Mints in the cartoon style (queue item 42, `docs/design-history/item42-gold-building.md` addendum A6; the art
round MINT-ART): one gold building per age, rendered like the forts (`world/fort_toon.py`: the cartoon unit look, the
v3 outline, @2x and @1x sheets) and drawn on the lane by `src/visuals/fortViews/mintFortView.ts`.

Each Mint is a working building of its age with one moving part that strikes on every payout and one small idle loop
the sim does not time:

  gold_sluice   Stone       a log flume on trestles off a spring rock; the rocker cradle at its outlet rocks on a
                            payout; the water runs down the flume (idle)
  coin_press    Bronze      a sandstone workshop with a bronze gable; the screw press's platen drops on the blank;
                            the brazier burns (idle)
  penny_forge   Medieval    a timber-framed hall with a forge chimney; the trip hammer falls on the anvil; the little
                            water wheel that lifts it turns (idle)
  assay_house   Gunpowder   a brick house with a slate roof; the assayer's great balance over the door tips; the
                            furnace in the window glows (idle)
  stamp_mill    Industrial  a corrugated shed under a headframe; the battery of stamps drops; the flywheel turns (idle)
  bank_vault    Modern      a concrete bank front; the round vault door's wheel spins; the flag on the roof (idle)
  gold_printer  Future      a white printer pod; the output tray slides out with a coin; the scan ring sweeps (idle)
  ore_crane     Cosmic      a crane rig over a captured comet chunk; the drill plunges; the ore veins pulse (idle)

The sheet (one canvas and feet anchor for every clip, so the layers line up):

  body      4 frames  crumble stage 0-3 (intact, 66%, 33%, 12% HP): the building without its moving part, heap and loop
  work      5 frames  the moving part: rest, wound up a third, two thirds, fully, and the strike
  idle      6 frames  the idle loop (looped by the view at the clip's durations)
  heap      5 frames  the gold in front of the building: empty, then four stages to a full purse
  shutter   1 frame   the front shut (the close after the last payout)
  scaffold  1 frame   the building scaffold alone
  rubble    1 frame   what stays on the ground after the collapse
  flag      6 frames  (bank_vault only) the looping team flag on the roof

The meta adds `kind: 'fort'`, `fortKind: 'mint'`, age, material, footLu and `mint`: which layers draw in front of the
body (`work`, `idle`), where the coin pops out (`coinLu`), smoke and glow points, all in screen lu from the feet (y up).

  <venv>/bin/python art/blender/world/mints.py --out <scratch> [--only gold_sluice,coin_press] [--install]

`--install` copies `<slug>(.hd).png/.json` to `public/art/forts/<age>/` and writes the card stills
`<slug>.portrait.png` / `<slug>.portrait_team.png` (the building at rest with a full heap). One Blender process; keep at
most two running.
"""
import argparse
import json
import math
import os
import shutil
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
BLENDER = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(BLENDER))
if BLENDER not in sys.path:
    sys.path.insert(0, BLENDER)
sys.dont_write_bytecode = True

from ageborn_art import look  # noqa: E402
from ageborn_art import moves as M  # noqa: E402
from ageborn_art.geometry import Geo  # noqa: E402

from world import kit_wa as KW  # noqa: E402
from world import look_world as LW  # noqa: E402
from world.common import box, cyl, plank, rock  # noqa: E402
from world.fort_toon import FortBuilder, banner, scaffold  # noqa: E402

WORK_FRAMES = 5
IDLE_FRAMES = 6
HEAP_FRAMES = 5

# Gold, kept to accents and leaning yellow (hue 46-52 degrees) so it never reads as the orange team.
GOLD = "#EBCB55"
GOLD_LT = "#F7E6A2"
GOLD_DK = "#A88E46"
NUGGET = "#D9B84C"


class MintBuilder(FortBuilder):
    """A FortBuilder with the Mint's moving joints: `pivot(fam, name, at)` makes a joint under the family's group that
    the clip frames pose (`work` and `idle`), and `on(joint, ...)` puts a part on it."""

    def pivot(self, fam, name, at, lo=0, hi=9):
        g = self.group(fam, lo, hi)
        self.rig.joint(name, g, at)
        return name

    def on(self, joint, geo, fill=None, team=False, glow=None, outline=None, finish="matte"):
        kw = {}
        if outline is not None:
            kw["outline"] = outline
        if team:
            return self.rig.part(joint, geo, team=True, **kw)
        if glow:
            return self.rig.part(joint, geo, glow=glow, **kw)
        return self.rig.part(joint, geo, fill, finish=finish, **kw)

    def team_dark(self, fam, lo, hi, geo, outline=0.4):
        """A team-dark part (two-tone team zones, `look.team_part`)."""
        return look.team_part(self.rig, self.group(fam, lo, hi), geo, outline=outline)


def make_mint(slug, name, age, build, *, canvas, feet, height, hit, material, foot, work_poses, idle_pose=None,
              work_front=True, idle_front=True, coin=(0.0, 0.0, 10.0), smoke=None, glow=None, idle_ms=130,
              yaw=-24.0, flag=None, flag_len=18.0, flag_width=9.0, pole_fill="#5A5E64", tip_fill=None):
    """A Mint module for `ageborn_art.pipeline.run_unit`. `work_poses`: WORK_FRAMES dicts {joint: channels} (rest,
    three wind-up steps, strike); `idle_pose(i)`: the pose of idle frame i (its parts may also sit in idle groups by
    frame range); `coin`, `smoke` [(x, y, z)], `glow` ((x, y, z), r) are character-space points exported to the meta."""
    mod = type("MintModule", (), {})()
    mod.SLUG = slug
    mod.NAME = name
    mod.AGE = age
    mod.VISUAL_ID = f"fort.{slug}"
    mod.HEIGHT_LU = height
    mod.YAW_DEG = yaw
    mod.CANVAS = canvas
    mod.FEET = feet
    mod.NO_RETIME = True
    hx, hy = hit
    mod.ANCHORS = {"head": (0, height), "hitCenter": (hx, hy)}
    meta = {"style": "cartoon", "kind": "fort", "fortKind": "mint", "age": age, "material": material, "footLu": foot,
            "mint": {"work": "front" if work_front else "back", "idle": "front" if idle_front else "back"}}
    if flag:
        meta["flag"] = {"crumbleMax": 2, "z": "back"}
    mod.EXTRA_META = meta
    mod.MINT = dict(coin=coin, smoke=smoke or [], glow=glow)
    state = {}

    def _build(rig):
        f = MintBuilder(rig, {"slug": slug, "seed": 7})
        state["f"] = f
        build(f)
        if flag:
            banner(f, flag[:3], flag[3], flag_len, flag_width, pole_fill=pole_fill, tip_fill=tip_fill)
        rig.track("coin", "body", coin)
        for i, p in enumerate(smoke or []):
            rig.track(f"smoke{i}", "body", p)
        if glow:
            rig.track("glow", "body", glow[0])

    def _clips():
        f = state["f"]

        def frame(fam, i, extra=None):
            pose = {}
            for (j, gf, lo, hi) in f.groups:
                if gf == fam and lo <= i <= hi:
                    pose[j] = {"show": True}
            for k, v in (extra or {}).items():
                pose.setdefault(k, {}).update(v)
            return pose
        out = [M.clip("body", [frame("body", i) for i in range(4)], [1000] * 4)]
        out.append(M.clip("work", [frame("work", i, work_poses[i]) for i in range(WORK_FRAMES)], [70] * WORK_FRAMES))
        out.append(M.clip("idle", [frame("idle", i, idle_pose(i) if idle_pose else None) for i in range(IDLE_FRAMES)],
                          [idle_ms] * IDLE_FRAMES, loop=True))
        out.append(M.clip("heap", [frame("heap", i) for i in range(HEAP_FRAMES)], [1000] * HEAP_FRAMES))
        out.append(M.clip("shutter", [frame("shutter", 0)], [1000]))
        out.append(M.clip("scaffold", [frame("scaffold", 0)], [1000]))
        out.append(M.clip("rubble", [frame("rubble", 0)], [1000]))
        if flag:
            fl = []
            for i in range(6):
                ph = 2 * math.pi * i / 6
                ex = {}
                for k in range(3):
                    a = ph - k * 1.2
                    ex[f"flag{k}"] = {"r": -5 * math.cos(a) - 3 + (2 if k else 0),
                                      "rz": 15 * math.sin(a) * (0.55 if k == 0 else 1.0)}
                fl.append(frame("flag", 0, ex))
            out.append(M.clip("flag", fl, [120] * 6, loop=True))
        return out

    mod.build = _build
    mod.clips = _clips
    return mod


def finish_meta(mod, out_dir):
    """After the render: the coin, smoke and glow points from the body clip's first frame into the `mint` meta of both
    sheets (screen lu from the feet, y up); the per-frame trackers stay out of the sheet."""
    for fn in (f"{mod.SLUG}.json", f"{mod.SLUG}.hd.json"):
        p = os.path.join(out_dir, fn)
        j = json.load(open(p))
        m = j["meta"]["ageborn"]
        anchors = m["clips"]["body"].get("anchorsLu", {})

        def pt(k):
            v = anchors[k][0]
            return [round(v[0], 1), round(v[1], 1)]
        mm = m["mint"]
        mm["coinLu"] = pt("coin")
        if mod.MINT["smoke"]:
            mm["smokeLu"] = [pt(f"smoke{i}") for i in range(len(mod.MINT["smoke"]))]
        if mod.MINT["glow"]:
            mm["glowLu"] = pt("glow") + [mod.MINT["glow"][1]]
        for c in m["clips"].values():
            c.pop("anchorsLu", None)
        json.dump(j, open(p, "w"), separators=(",", ":"))


def rot_pt(p, c, deg):
    """`p` turned by `deg` (counter-clockwise seen from -y, the camera side) about `c` in the XZ plane."""
    a = math.radians(deg)
    dx, dz = p[0] - c[0], p[2] - c[2]
    return (c[0] + dx * math.cos(a) - dz * math.sin(a), p[1], c[2] + dx * math.sin(a) + dz * math.cos(a))


def heap_nuggets(f, x, y, stage_counts, fill=NUGGET, z0=2.0, spread=(8.0, 5.0), seed=3, r=(1.4, 2.4), lo_frame=1):
    """Gold lumps piled at (x, y): heap frame i shows the first stage_counts[i] lumps (frame 0 empty)."""
    import random
    rnd = random.Random(seed)
    lumps = []
    n = max(stage_counts)
    for k in range(n):
        t = k / max(1, n - 1)
        ring = 1.0 - t
        a = rnd.uniform(0, 2 * math.pi)
        rr = rnd.uniform(r[0], r[1])
        lumps.append(((x + math.cos(a) * spread[0] * ring * rnd.uniform(0.4, 1.0),
                       y + math.sin(a) * spread[1] * ring * rnd.uniform(0.4, 1.0),
                       z0 + t * (rr * 3.2) + rr * 0.6), rr))
    for i in range(lo_frame, HEAP_FRAMES):
        g = Geo()
        for k in range(stage_counts[i]):
            c, rr = lumps[k]
            rock(g, c, (rr * 1.15, rr, rr * 0.85), seed=seed * 31 + k, jag=0.22, p=2.2, cuts=3)
        f.add(g, fill, "heap", i, i, finish="metal", outline=0.4)
    return lumps


def coin_stack(g, x, y, z, n, r=2.6, t=0.9, lean=0.0):
    """`n` coins stacked at (x, y, z), a little uneven."""
    for k in range(n):
        dx = math.sin(k * 2.1 + x) * 0.35 + lean * k
        cyl(g, (x + dx, y, z + k * t), (x + dx, y, z + (k + 1) * t - 0.08), r, bevel=0.25, segs=16)
    return g


def coin_face(g, x, y, z, r=2.6, t=0.9, tilt=(0, 0, 0)):
    """One coin lying or leaning (a flat cylinder, `tilt` in degrees)."""
    return g.lathe([(0.01, 0), (r - 0.25, 0), (r, 0.25), (r, t - 0.25), (r - 0.25, t), (0.01, t)], (x, y, z),
                   None, segs=16, rot=tilt)


# ================================================================================== Stone: the Gold Sluice
# A log flume on two trestles runs down from a spring rock to a rocker cradle; the cradle rocks on every payout and the
# washed nuggets pile in a bark tray in front. A hide awning over the head of the flume carries the team colour; the
# moving water and its riffles are the idle loop.
S_BARK = "#6A5A4A"
S_WOOD = "#9C8266"
S_WOOD_DK = "#7A6450"
S_WOOD_LT = "#B09778"
S_TIP = "#C9B08A"
S_ROPE = "#C2AE86"
S_STONE = "#8E8A80"
S_STONE_LT = "#A6A196"
S_STONE_DK = "#6F6B63"
S_EARTH = "#8A7660"
S_HIDE = "#B8A688"
S_GRASS = "#7E9654"
S_MOSS = "#6E8B3D"
S_WATER = "#6E9EA8"
S_WATER_LT = "#DDF2F2"
S_GRAVEL = "#A3998A"


def _flume_pts(t):
    """A point on the flume's water line, t 0 (the spout, back left) to 1 (the outlet over the cradle)."""
    return (-26.0 + 36.0 * t, -1.0 - 2.0 * t, 58.0 - 26.0 * t)


def _gold_sluice(f):
    # ground: a trodden earth pad with stones and grass (stays through every stage)
    f.add(Geo().blob((2, -2, 0), (38, 17, 2.6), p=2.6), S_EARTH, "body", 0, 3)
    f.add(Geo().blob((2, -2, 0), (40, 18, 2.0), p=2.6), S_EARTH, "rubble")
    # the spring rock at the back left: a tall mossy boulder, a stone lip the water leaves by
    g = Geo()
    rock(g, (-30, 6, 24), (11, 9, 26), seed=5, jag=0.12, p=2.4)
    rock(g, (-20, 9, 10), (8, 7, 11), seed=6, jag=0.15, p=2.3)
    f.add(g, S_STONE, "body", 0, 3)
    g = Geo()
    rock(g, (-33, 2, 50), (8, 7, 6), seed=9, jag=0.15, p=2.3)
    f.add(g, S_STONE_LT, "body", 0, 2)
    g = Geo()
    rock(g, (-25, -2, 59), (5.5, 4.5, 2.2), seed=11, jag=0.12, p=2.6)
    f.add(g, S_STONE_DK, "body", 0, 2)
    g = Geo()
    for k, (x, z, w) in enumerate(((-38, 34, 4.0), (-24, 40, 3.2), (-35, 14, 4.4), (-22, 20, 3.0), (-31, 56, 3.4))):
        g.blob((x, -4.6 - (k % 2), z), (w, 1.6, 1.8), p=2.0, rot=(0, 12 * k, 0))
    f.add(g, S_MOSS, "body", 0, 2, outline=0.4)
    # the flume: a chunky split log on two trestles, high at the spout, low at the cradle
    p0, p1 = _flume_pts(0.0), _flume_pts(1.0)

    def trough(fallen):
        if fallen:
            return Geo().capsule((-8, -12, 3.6), (24, -9, 4.0), 4.6), S_WOOD_DK
        g = Geo().capsule((p0[0], p0[1], p0[2] - 3.6), (p1[0], p1[1], p1[2] - 3.6), 5.0, 4.8)
        return g, S_WOOD
    f.breakable(trough, 3)

    def bark(fallen):     # the log's dark bark underside (two tones: it reads as a log, not a pipe)
        if fallen:
            return None, None
        return Geo().capsule((p0[0], p0[1], p0[2] - 5.4), (p1[0], p1[1], p1[2] - 5.4), 3.8, 3.6), S_BARK
    f.breakable(bark, 3)
    g = Geo()                 # the split face: a lighter rim along the top of the log on the camera side
    g.capsule((p0[0], p0[1] - 3.6, p0[2] - 0.6), (p1[0], p1[1] - 3.6, p1[2] - 0.6), 1.3)
    f.add(g, S_TIP, "body", 0, 2, outline=0.3)
    g = Geo()                 # the end grain at the outlet
    g.lathe([(4.6, 0), (4.8, 0.6), (0.01, 0.8)], (p1[0] + 0.6, p1[1], p1[2] - 3.6), (p1[0] + 1.6, p1[1], p1[2] - 3.6),
            segs=16)
    f.add(g, S_TIP, "body", 0, 2, outline=0.4)
    # the trestles: crossed-pole A-frames lashed at the top
    for t, st in ((0.25, 3), (0.68, 2)):
        c = _flume_pts(t)
        h = c[2] - 8.0

        def trestle(fallen, c=c, h=h):
            g = Geo()
            if fallen:
                g.capsule((c[0] + 6, c[1] - 14, 1.6), (c[0] + 26, c[1] - 10, 2.0), 1.8)
                g.capsule((c[0] + 2, c[1] - 9, 1.6), (c[0] + 20, c[1] - 16, 2.0), 1.8)
                return g, S_BARK
            for dy in (-6.5, 6.5):
                g.capsule((c[0] - 5, c[1] + dy, -1), (c[0] + 1.0, c[1] + dy * 0.15, h + 4), 1.9, 1.6)
                g.capsule((c[0] + 5, c[1] + dy, -1), (c[0] - 1.0, c[1] + dy * 0.15, h + 4), 1.9, 1.6)
            g.capsule((c[0] - 3.6, c[1] - 5.4, h * 0.38), (c[0] + 3.6, c[1] - 5.4, h * 0.38), 1.2)
            return g, S_WOOD_DK
        f.breakable(trestle, st)
        f.add(KW.wrap_geo((c[0], c[1] - 1.0, h + 0.4), (c[0], c[1] - 1.0, h + 3.8), 2.1, 2, w=0.6), S_ROPE,
              "body", 0, st - 1, outline=0.4)
    # the cradle's stand: two forked posts it rocks on (the box itself is the work part)
    for dy in (-10.0, 8.0):
        g = Geo().capsule((19, dy, -1), (19, dy, 10), 2.0, 1.7)
        g.capsule((19, dy, 10), (16.4, dy, 13.4), 1.1).capsule((19, dy, 10), (21.6, dy, 13.4), 1.1)
        f.add(g, S_BARK, "body", 0, 2 if dy < 0 else 3)
    # the hide awning over the work: two poles, a hide stretched between them sloping to the lane; the team zone
    for x, st in ((6.0, 2), (34.0, 3)):
        f.breakable(lambda fallen, x=x: ((Geo().capsule((x, 10, -1), (x, 10, 70 - (x - 6) * 0.25), 1.6, 1.4)
                                          if not fallen else Geo().capsule((x - 4, -14, 1.8), (x + 22, -18, 2.2), 1.6)),
                                         S_BARK), st)
    f.add(Geo().capsule((5.0, 10, 69.6), (35.0, 10, 62.6), 1.3), S_WOOD, "body", 0, 1, outline=0.4)
    # the hide sheet: a thin sheet sagging from the ridge pole toward the camera and the lane (team), its front hem
    # team-dark, with a scalloped edge
    f.add(Geo().blob((20.5, -2.0, 62.0), (17.0, 9.0, 0.9), p=3.2, rot=(62, 10, 0)), None, "body", 0, 1, team=True,
          outline=0.6)
    g = Geo()
    for k in range(5):
        x = 6.5 + k * 7.0
        g.blob((x, -7.2, 55.4 - (x - 6) * 0.17), (3.4, 1.2, 1.4), p=2.2)
    f.team_dark("body", 0, 1, g)
    g = Geo()                 # the hide's lacing to its ridge pole and a painted bone sun on it
    for x in (8.0, 16.0, 24.0, 32.0):
        g.capsule((x, 9.0, 70.0 - (x - 6) * 0.24), (x + 0.6, 6.5, 69.0 - (x - 6) * 0.24), 0.45)
    f.add(g, S_ROPE, "body", 0, 1, outline=0)
    f.add(Geo().blob((16.0, 2.0, 52.0), (12.0, 8.0, 0.9), p=3.0, rot=(30, 30, 0)), None, "body", 2, 2, team=True,
          outline=0.6)
    # a gravel tailing heap behind the cradle, a scoop leaning on it, stones and grass round the pad
    f.add(Geo().blob((32, 10, 0), (9, 6, 6.0), p=2.0), S_GRAVEL, "body", 0, 3)
    f.add(Geo().capsule((30, 4, 2), (37, 6, 17), 1.0), S_WOOD_LT, "body", 0, 1, outline=0.4)
    f.add(Geo().blob((37.6, 6.2, 18), (2.8, 1.0, 3.2), p=2.2, rot=(0, 25, 0)), S_WOOD, "body", 0, 1, outline=0.4)
    g = Geo()
    for k, (x, y, r) in enumerate(((-14, -15, 2.6), (0, -16, 2.0), (-36, -12, 2.4), (38, 2, 2.0), (-6, -14, 1.6))):
        rock(g, (x, y, 1.4), (r, r * 1.1, r * 0.75), seed=40 + k, jag=0.18, p=2.4, cuts=3)
    f.add(g, S_STONE, "body", 0, 3, outline=0.5)
    g = Geo()
    for k, (x, y) in enumerate(((-26, -15), (-8, -16), (6, -16), (-40, -6), (40, -4))):
        for j in range(3):
            a_ = math.radians(-30 + 30 * j)
            g.capsule((x + j * 1.4, y, 1.2), (x + j * 1.4 + 2.2 * math.sin(a_), y - 0.6, 5.6 + j % 2), 0.8, 0.45)
    f.add(g, S_GRASS, "body", 0, 3, outline=0.4)
    # rubble: fallen poles, the torn hide, the split log, the spring rock
    g = Geo()
    for k in range(5):
        g.capsule((-22 + k * 11, -14 + (k % 2) * 6, 1.8), (-10 + k * 11, -8 + (k % 3) * 3, 2.2), 1.7)
    f.add(g, S_BARK, "rubble")
    f.add(Geo().blob((22, -8, 2.2), (10, 6, 1.6), p=2.4), None, "rubble", team=True)
    f.add(Geo().capsule((-6, -4, 3.0), (18, -2, 3.4), 4.4), S_WOOD_DK, "rubble")
    rr = Geo()
    rock(rr, (-28, 6, 9), (11, 9, 10), seed=5, jag=0.15, p=2.3)
    f.add(rr, S_STONE, "rubble")
    scaffold(f, -36, 38, -14, 12, 58, wood=S_WOOD, rope=S_ROPE, levels=2)

    # -- the work part: the rocker cradle, a planked box on curved rockers, pivoting on its stand (front)
    piv = f.pivot("work", "cradle", (19.0, -1.0, 12.0))
    g = Geo()
    box(g, (19.0, -1.0, 19.0), (11.0, 10.4, 5.4), p=4.0, taper=(0.9, 1.0))
    f.on(piv, g, S_WOOD)
    g = Geo()                 # plank seams and corner posts on the camera face
    for z in (16.6, 20.6):
        g.capsule((8.6, -11.3, z), (29.4, -11.3, z), 0.4)
    f.on(piv, g, S_WOOD_DK, outline=0)
    g = Geo()
    for x in (8.4, 29.6):
        g.capsule((x, -11.0, 13.8), (x, -11.0, 25.4), 1.3)
    f.on(piv, g, S_WOOD_LT, outline=0.4)
    g = Geo()
    for dy in (-10.4, 8.4):   # the rockers: curved runners under the box
        pts = [(19 + 13 * math.sin(math.radians(a)), dy, 27 - 14 * math.cos(math.radians(a))) for a in range(-55, 60, 10)]
        for q0, q1 in zip(pts, pts[1:]):
            g.capsule(q0, q1, 1.5)
    f.on(piv, g, S_BARK)
    f.on(piv, KW.wrap_geo((8.4, -11.6, 15.0), (8.4, -11.6, 19.0), 1.4, 2, w=0.55), S_ROPE, outline=0.3)
    f.on(piv, KW.wrap_geo((29.6, -11.6, 15.0), (29.6, -11.6, 19.0), 1.4, 2, w=0.55), S_ROPE, outline=0.3)
    # the team hide nailed across the box's front, team-dark laces, and the handle it is rocked by
    f.on(piv, Geo().blob((19.0, -11.6, 19.2), (7.6, 0.8, 3.6), p=3.0), team=True, outline=0.5)
    look.team_part(f.rig, piv, Geo().blob((19.0, -12.0, 15.6), (7.2, 0.5, 0.9), p=2.4), outline=0)
    f.on(piv, Geo().capsule((28.6, -1.0, 23.6), (36.0, -1.0, 37.0), 1.2), S_WOOD_LT, outline=0.4)
    f.on(piv, Geo().capsule((33.6, -1.0, 37.6), (38.4, -1.0, 36.4), 1.4), S_WOOD, outline=0.4)
    # wet gravel in the box with gold glinting in it
    f.on(piv, Geo().blob((19.0, -1.0, 24.0), (9.4, 8.6, 1.4), p=3.0), S_GRAVEL, outline=0)
    g = Geo()
    for k, (x, y) in enumerate(((14.0, -5.0), (21.0, -3.0), (24.0, -7.0), (16.0, 1.0), (26.0, 0.0))):
        rock(g, (x, y, 25.4), (1.3, 1.2, 0.9), seed=60 + k, jag=0.2, p=2.2, cuts=3)
    f.on(piv, g, GOLD, finish="metal", outline=0.3)

    # -- the idle loop: the water in the split log (a strip along its top with light riffles running down), the pour
    # off the spout and the fall into the cradle; drawn over the body
    for i in range(IDLE_FRAMES):
        a_, b_ = _flume_pts(0.02), _flume_pts(0.99)
        f.add(Geo().capsule((a_[0], a_[1] - 0.6, a_[2] - 1.6), (b_[0], b_[1] - 0.6, b_[2] - 1.6), 1.6, 1.5), S_WATER,
              "idle", i, i, outline=0.3)
        g = Geo()
        for k in range(4):
            t = ((k + i / IDLE_FRAMES) / 4.0) % 1.0
            c = _flume_pts(0.04 + t * 0.86)
            d = _flume_pts(0.04 + t * 0.86 + 0.07)
            g.capsule((c[0], c[1] - 2.2, c[2] + 0.8), (d[0], d[1] - 2.2, d[2] + 0.8), 0.6, 0.45)
        f.add(g, S_WATER_LT, "idle", i, i, outline=0)
        g = Geo()             # the pour off the spout into the head of the log
        g.capsule((-27.0, -3.0, 59.2), (-25.4, -2.4, 56.6), 1.5, 1.2)
        g.blob((-25.0, -3.4, 57.0 - (i % 3) * 0.5), (1.4, 1.0, 0.8), p=2.0)
        f.add(g, S_WATER_LT, "idle", i, i, outline=0.3)
        g = Geo()             # the fall off the outlet into the cradle, a splash that bubbles
        g.capsule((11.6, -3.0, 31.0), (13.0, -3.0, 25.6), 1.6, 1.3)
        f.add(g, S_WATER, "idle", i, i, outline=0.3)
        g = Geo()
        for k in range(3):
            ph = (i + k * 2) % IDLE_FRAMES
            g.blob((10.6 + k * 2.0, -6.0 + k * 0.6, 26.0 + ph * 0.5), (0.9, 0.8, 0.8), p=2.0)
        g.capsule((12.0, -3.6, 30.4 - (i % 3)), (12.4, -3.6, 28.2 - (i % 3)), 0.5)
        f.add(g, S_WATER_LT, "idle", i, i, outline=0)
        c = _flume_pts(0.15 + 0.12 * i)   # a fleck of gold riding the water
        f.add(Geo().blob((c[0], c[1] - 2.0, c[2] + 0.6), (0.9, 0.8, 0.6), p=2.0), GOLD_LT, "idle", i, i, outline=0)

    # -- the heap: nuggets in a bark tray in front (frame 0 the empty tray)
    f.add(Geo().lathe([(10.8, 0.0), (12.0, 1.8), (11.3, 4.2), (9.8, 4.4), (9.4, 1.6), (0.01, 1.4)], (35.0, -13.0, 0.0),
                      None, segs=24, squash=(1.0, 0.62)), S_WOOD_DK, "heap", 0, HEAP_FRAMES - 1)
    heap_nuggets(f, 35.0, -13.0, [0, 5, 10, 16, 23], spread=(7.4, 4.2), z0=3.4, seed=4, r=(1.8, 2.8))

    # -- the shutter: a hide sheet thrown over the cradle and lashed down (the close)
    f.add(Geo().blob((20.0, -2.0, 23.0), (14.0, 12.0, 8.0), p=2.4), S_HIDE, "shutter", 0, 0)
    g = Geo()
    for x in (12.0, 28.0):
        g.capsule((x, -14.0, 14.0), (x, -14.2, 30.0), 0.8)
    f.add(g, S_ROPE, "shutter", 0, 0, outline=0.3)


def _sluice_work():
    a = [0.0, 4.0, 8.0, 12.0, -12.0]    # rest, wound back, struck forward (degrees, the cradle's rock)
    return [{"cradle": {"r": v}} for v in a]


GOLD_SLUICE = make_mint(
    "gold_sluice", "Gold Sluice", "stone", _gold_sluice, canvas=(300, 250), feet=(150, 216), height=88, hit=(0, 30),
    material="wood", foot=30.0, work_poses=_sluice_work(), coin=(20.0, -4.0, 30.0), yaw=-22.0)
GS_KINDS = {S_BARK: "wood", S_WOOD: "wood", S_WOOD_DK: "wood", S_WOOD_LT: "wood", S_TIP: "wood", S_ROPE: "leather",
            S_STONE: "stone", S_STONE_LT: "stone", S_STONE_DK: "stone", S_EARTH: "leather", S_HIDE: "hide",
            S_GRASS: "fur", S_MOSS: "fur", S_GRAVEL: "stone", GOLD: "gold", GOLD_LT: "gold", NUGGET: "gold",
            S_WATER: "glass", S_WATER_LT: "glass", "team": "hide"}
LW.opt_in(GOLD_SLUICE, GS_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Bronze: the Coin Press
# A whitewashed mud-brick workshop with a cedar roof and a team linen awning over its door; in front of it a cedar
# screw press: the bronze platen comes down on a gold blank on the stone anvil at every payout. A bronze brazier by the
# door burns (idle); the struck coins pile in a painted clay krater.
B_WHITE = "#E8E0CE"
B_WHITE_DK = "#CFC5B0"
B_LIME = "#CFC2A6"
B_LIME_DK = "#B4A88E"
B_CEDAR = "#8A6A4E"
B_CEDAR_DK = "#634C38"
B_CEDAR_LT = "#A88A6A"
B_SAND = "#CDBE9E"
B_SAND_DK = "#A99A7A"
B_EARTH = "#9C8B72"
B_ROPE = "#C2AE86"
B_AGED = "#A08C66"
B_AGED_DK = "#7E6D50"
B_BRONZE = "#B8863B"
B_BRONZE_HI = "#D8B26A"
B_CLAY = "#B9805E"
B_CLAY_DK = "#8E5E45"
B_SLIP = "#3E3430"
B_FIRE = "#FFE3B0"
B_FIRE_CORE = "#FFF6E0"
B_EMBER = "#F2B25C"
B_DARK = "#3E3430"
B_GRASS = "#7C8A5A"

PRESS_X, PRESS_Y = 15.0, -6.0
ANVIL_TOP = 15.0


def _coin_press(f):
    # ground: a packed earth yard with flagstones in front of the door
    f.add(Geo().blob((0, -2, 0), (40, 17, 2.4), p=2.6), B_EARTH, "body", 0, 3)
    f.add(Geo().blob((0, -2, 0), (42, 18, 2.0), p=2.6), B_EARTH, "rubble")
    g = Geo()
    for k, (x, y, r) in enumerate(((-30, -14, 3.4), (-23, -15, 3.0), (-16, -13, 2.8), (-36, -10, 2.6))):
        box(g, (x, y, 1.4), (r, r * 0.8, 1.0), p=3.0, rot=(0, 0, 12 * k))
    f.add(g, B_SAND, "body", 0, 3, outline=0.4)
    # the workshop: a whitewashed block in courses (the top course and the corners crumble first)
    W0, W1, D0, D1, H = -38.0, -4.0, -6.0, 14.0, 34.0
    f.add(Geo().blob(((W0 + W1) / 2, (D0 + D1) / 2, H / 2), ((W1 - W0) / 2 - 1, (D1 - D0) / 2 - 1, H / 2), p=5.0),
          B_WHITE_DK, "body", 0, 3)
    ch = 8.5
    rnd = f.rnd
    for ci in range(4):
        z = 1.0 + ci * ch + ch / 2
        for face in ("-y", "+x"):
            L = (W1 - W0) if face == "-y" else (D1 - D0)
            n = 4 if face == "-y" else 2
            for i in range(n):
                off = (i + 0.5) * L / n - L / 2 + (1.2 if ci % 2 else -1.2)
                if abs(off) > L / 2 - 1.5:
                    continue
                if face == "-y":
                    c = ((W0 + W1) / 2 + off, D0, z)
                    r = (L / n / 2 - 0.3, 1.8, ch / 2 - 0.3)
                else:
                    c = (W1, (D0 + D1) / 2 + off, z)
                    r = (1.8, L / n / 2 - 0.3, ch / 2 - 0.3)
                # the doorway leaves a gap in the front courses
                if face == "-y" and ci < 3 and abs(c[0] + 25.0) < 6.0:
                    continue
                col = B_WHITE if (ci + i) % 3 else B_WHITE_DK
                stage = f.stage_for((ci + 1) / 4, abs(off) / (L / 2) * 0.6, keep=0.15)

                def make_b(fallen, c=c, r=r, col=col, k=ci * 7 + i):
                    g = Geo()
                    if fallen:
                        rock(g, (c[0] + 6 + (k % 3) * 4, -14 - (k % 2) * 3, 2.4), (3.4, 3.0, 2.4), seed=150 + k,
                             jag=0.1, p=3.4)
                    else:
                        g.blob(c, r, p=4.2)
                    return g, col
                f.breakable(make_b, stage)
                if (ci * 3 + i) % 4 == 1:
                    def flake(fallen, c=c, r=r, face=face):
                        g = Geo()
                        if face == "-y":
                            g.blob((c[0] + r[0] * 0.3, c[1] - r[1] + 0.35, c[2] - 0.8), (2.4, 0.6, 1.6), p=2.2)
                        else:
                            g.blob((c[0] + r[0] - 0.35, c[1] - r[1] * 0.3, c[2] - 0.8), (0.6, 2.4, 1.6), p=2.2)
                        return g, B_LIME_DK
                    f.breakable(flake, stage, fall=False, outline=0.3)
    # the doorway: a dark opening with cedar jambs and lintel
    f.add(Geo().blob((-25.0, D0 - 0.4, 12.0), (5.0, 1.0, 11.0), p=3.0, taper=(0.92, 1.0)), B_DARK, "body", 0, 3)
    g = Geo()
    for x in (-30.4, -19.6):
        g.capsule((x, D0 - 2.0, 1.0), (x, D0 - 2.0, 24.0), 1.1)
    f.add(g, B_CEDAR, "body", 0, 2, outline=0.5)
    f.add(Geo().blob((-25.0, D0 - 2.2, 25.0), (7.6, 1.6, 1.5), p=4.0), B_CEDAR_DK, "body", 0, 2, outline=0.5)
    # the roof: a cedar deck on beam ends and a parapet lip
    f.add(Geo().blob(((W0 + W1) / 2, (D0 + D1) / 2, H + 2.4), ((W1 - W0) / 2 + 1.8, (D1 - D0) / 2 + 1.8, 1.8), p=5.0),
          B_CEDAR, "body", 0, 1)
    f.add(Geo().blob(((W0 + W1) / 2, (D0 + D1) / 2, H + 2.4), ((W1 - W0) / 2 + 0.6, (D1 - D0) / 2 + 0.6, 1.6), p=5.0),
          B_CEDAR_DK, "body", 2, 2)
    g = Geo()
    for x in (-35.0, -29.0, -21.0, -15.0, -9.0):
        g.blob((x, D0 - 2.4, H + 0.2), (1.4, 1.4, 1.3), p=4.0)
    for y in (-1.0, 5.0, 11.0):
        g.blob((W1 + 2.4, y, H + 0.2), (1.4, 1.4, 1.3), p=4.0)
    f.add(g, B_CEDAR_DK, "body", 0, 1, outline=0.5)
    g = Geo()
    for x in range(5):
        g.blob((W0 + 3.5 + x * 7.6, D0 - 1.6, H + 5.4), (2.6, 1.6, 1.9), p=4.0)
    f.add(g, B_WHITE, "body", 0, 0)
    # the team awning: a linen sheet on two cedar poles, sloping from the wall down toward the camera (team), with a
    # team-dark fringe on its front edge
    for x, st in ((-36.0, 2), (-8.0, 3)):
        f.breakable(lambda fallen, x=x: ((Geo().capsule((x, -18.0, -1), (x, -18.0, 26.0), 1.3, 1.1)
                                          if not fallen else Geo().capsule((x - 2, -20, 1.6), (x + 18, -22, 2.0), 1.3)),
                                         B_CEDAR_DK), st)
    f.add(Geo().blob((-22.0, -12.0, 27.6), (16.4, 7.4, 0.8), p=3.2, rot=(58, 0, 0)), None, "body", 0, 1, team=True,
          outline=0.6)
    g = Geo()
    for k in range(6):
        g.blob((-35.0 + k * 5.2, -18.2, 22.6), (2.4, 0.9, 1.6), p=2.2)
    f.team_dark("body", 0, 1, g)
    f.add(Geo().blob((-24.0, -13.0, 18.0), (12.0, 5.0, 0.8), p=3.0, rot=(30, 20, 0)), None, "body", 2, 2, team=True,
          outline=0.6)
    # the brazier's tripod and bowl by the door (the fire is the idle loop)
    g = Geo()
    for k in range(3):
        a = math.radians(90 + k * 120)
        g.capsule((-6.0 + 3.6 * math.cos(a), -15.0 + 3.0 * math.sin(a), 0.2), (-6.0, -15.0, 10.0), 0.6)
    f.add(g, B_AGED_DK, "body", 0, 2, finish="metal", outline=0.4)
    f.add(Geo().lathe([(0.01, 0), (2.6, 0.2), (4.2, 1.8), (4.6, 3.4), (4.0, 3.6), (2.4, 2.2), (0.01, 2.0)],
                      (-6.0, -15.0, 9.0), None, segs=20), B_BRONZE, "body", 0, 2, finish="bronze", outline=0.5)
    f.add(Geo().blob((-6.0, -15.0, 12.2), (3.4, 3.0, 0.9), p=2.4), B_EMBER, "body", 0, 2, outline=0)
    # stacked copper and gold billets by the wall, a water jar, grass
    g = Geo()
    for k in range(3):
        box(g, (-1.0 + k * 0.4, 8.0, 1.4 + k * 2.2), (4.0, 2.6, 1.0), p=4.0, rot=(0, 0, 8 * k))
    f.add(g, B_AGED, "body", 0, 3, finish="metal", outline=0.4)
    f.add(Geo().lathe([(0.01, 0), (2.4, 0.3), (3.6, 3.4), (3.4, 6.8), (1.8, 8.6), (2.0, 9.6), (0.01, 9.8)],
                      (-40.0, -8.0, 0.0), None, segs=20), B_CLAY, "body", 0, 2, outline=0.5)
    g = Geo()
    for k, (x, y) in enumerate(((-42, -2), (36, 4), (-12, -17), (40, -2))):
        for j in range(3):
            a_ = math.radians(-30 + 30 * j)
            g.capsule((x + j * 1.4, y, 1.2), (x + j * 1.4 + 2.2 * math.sin(a_), y - 0.6, 5.0 + j % 2), 0.8, 0.45)
    f.add(g, B_GRASS, "body", 0, 3, outline=0.4)
    # rubble: whitewash blocks, a fallen roof beam, the torn awning
    g = Geo()
    for k in range(9):
        rock(g, (-36 + k * 6.5, -6 + (k % 3) * 5, 2.4), (3.6, 3.0, 2.4), seed=170 + k, jag=0.1, p=3.4)
    f.add(g, B_WHITE_DK, "rubble")
    f.add(Geo().capsule((-34, -12, 2.2), (-4, -8, 2.6), 1.8), B_CEDAR_DK, "rubble")
    f.add(Geo().blob((-20, -14, 1.8), (9, 5, 1.2), p=2.4), None, "rubble", team=True)
    f.add(Geo().capsule((6, -10, 2.0), (26, -6, 2.4), 2.0), B_CEDAR, "rubble")
    scaffold(f, -40, 28, -18, 16, 44, wood=B_CEDAR, rope=B_ROPE, levels=2)

    # -- the press (the work layer, in front of the workshop): its cedar frame and stone anvil stand in every work
    # frame; the screw, its capstan bar and the bronze platen ride the "platen" pivot
    px, py = PRESS_X, PRESS_Y
    g = Geo()
    for x in (px - 9.5, px + 9.5):
        box(g, (x, py, 21.0), (2.2, 2.6, 21.0), p=4.0)
    f.add(g, B_CEDAR, "work", 0, WORK_FRAMES - 1)
    g = Geo()
    box(g, (px, py, 40.6), (13.4, 3.4, 2.8), p=4.0)      # the head beam (the screw's nut)
    box(g, (px, py, 4.0), (13.4, 4.4, 2.4), p=4.0)       # the bed
    f.add(g, B_CEDAR_DK, "work", 0, WORK_FRAMES - 1)
    g = Geo()                                             # pegs through the joints and a bronze nut plate
    for x in (px - 9.5, px + 9.5):
        for z in (4.0, 40.6):
            g.sphere((x, py - 3.6 if z > 10 else py - 4.6, z), 0.9, cuts=2)
    f.add(g, B_CEDAR_LT, "work", 0, WORK_FRAMES - 1, outline=0.3)
    f.add(Geo().blob((px, py - 3.5, 40.6), (3.6, 0.5, 2.0), p=3.0), B_BRONZE_HI, "work", 0, WORK_FRAMES - 1,
          finish="bronze", outline=0.4)
    f.add(KW.wrap_geo((px - 9.5, py - 2.8, 30.0), (px - 9.5, py - 2.8, 34.0), 2.4, 3, w=0.6), B_ROPE, "work", 0,
          WORK_FRAMES - 1, outline=0.3)
    g = Geo()                                             # the anvil: a squared stone block on the bed
    box(g, (px, py, (6.4 + ANVIL_TOP) / 2), (5.6, 4.4, (ANVIL_TOP - 6.4) / 2), p=4.0)
    f.add(g, B_SAND_DK, "work", 0, WORK_FRAMES - 1)
    f.add(Geo().lathe([(0.01, 0), (3.2, 0), (3.4, 0.6), (2.8, 1.2), (0.01, 1.2)], (px, py, ANVIL_TOP), None,
                      segs=20), B_AGED, "work", 0, WORK_FRAMES - 1, finish="metal", outline=0.4)
    f.add(coin_face(Geo(), px, py - 0.6, ANVIL_TOP + 1.1, r=2.2, t=0.7), GOLD, "work", 0, WORK_FRAMES - 1,
          finish="metal", outline=0.4)
    # the moving screw: a thick threaded post, a bronze platen at its foot, the capstan bar through its head with
    # team-wrapped grips
    piv = f.pivot("work", "platen", (px, py, 30.0))
    prof = [(0.01, 0.0), (2.0, 0.0)]
    for k in range(9):
        z = 2.0 + k * 2.6
        prof += [(2.0, z), (2.6, z + 0.6), (2.6, z + 1.2), (2.0, z + 1.8)]
    prof += [(2.0, 27.0), (3.0, 27.6), (3.0, 30.4), (0.01, 31.0)]
    f.on(piv, Geo().lathe(prof, (px, py, 20.0), None, segs=16), B_CEDAR_LT, outline=0.5)
    f.on(piv, Geo().lathe([(0.01, 0), (5.6, 0), (6.0, 0.6), (6.0, 2.2), (4.6, 3.0), (2.2, 3.6), (0.01, 3.6)],
                          (px, py, 17.6), None, segs=24), B_BRONZE, finish="bronze", outline=0.5)
    f.on(piv, Geo().lathe([(0.01, 0), (5.7, 0), (5.9, 0.5), (0.01, 0.5)], (px, py, 17.5), None, segs=24),
         B_BRONZE_HI, finish="bronze", outline=0.3)
    f.on(piv, Geo().capsule((px - 15.0, py - 1.0, 48.8), (px + 15.0, py + 1.0, 48.8), 1.3), B_CEDAR, outline=0.5)
    for s in (-1, 1):
        f.on(piv, Geo().capsule((px + s * 11.6, py + s * 0.8, 48.8), (px + s * 15.4, py + s * 1.0, 48.8), 1.9),
             team=True, outline=0.5)
        f.on(piv, Geo().sphere((px + s * 16.4, py + s * 1.1, 48.8), 1.5, cuts=2), B_BRONZE_HI, finish="bronze",
             outline=0.4)

    # -- the idle loop: the brazier's flames (three tongues that lick and lean), sparks, warm smoke
    for i in range(IDLE_FRAMES):
        ph = 2 * math.pi * i / IDLE_FRAMES
        g = Geo()
        for k, (dx, h) in enumerate(((-1.6, 5.0), (0.4, 7.4), (2.0, 4.6))):
            hh = h * (0.85 + 0.2 * math.sin(ph + k * 2.1))
            lean = 1.4 * math.sin(ph + k * 1.3)
            g.blob((-6.0 + dx + lean * 0.4, -15.0, 13.0 + hh * 0.45), (1.9 - 0.2 * k, 1.6, hh * 0.55), p=1.8,
                   taper=(1.0, 0.25), rot=(0, lean * 6, 0))
        f.add(g, None, "idle", i, i, glow=B_FIRE, outline=0.4)
        g = Geo()
        g.blob((-6.0 + 0.6 * math.sin(ph), -15.6, 14.4), (1.4, 1.0, 2.6 + 0.6 * math.sin(ph * 2)), p=1.8,
               taper=(1.0, 0.3))
        f.add(g, None, "idle", i, i, glow=B_FIRE_CORE, outline=0)
        g = Geo()
        for k in range(2):
            t = ((i / IDLE_FRAMES) + k * 0.5) % 1.0
            g.sphere((-6.0 + 2.0 * math.sin(ph + k * 3) * t, -15.4, 20.0 + t * 12.0), 0.55 * (1 - t) + 0.2, cuts=1)
        f.add(g, None, "idle", i, i, glow=B_EMBER, outline=0)

    # -- the heap: struck coins in a painted clay krater on the right of the press (frame 0 the empty krater)
    kx, ky = 36.0, -11.0
    f.add(Geo().lathe([(0.01, 0), (2.8, 0), (3.2, 1.4), (2.0, 2.4), (3.6, 3.2), (7.4, 6.4), (8.2, 9.4), (8.8, 10.4),
                       (8.0, 10.6), (7.2, 9.6), (0.01, 9.0)], (kx, ky, 0.0), None, segs=28), B_CLAY, "heap", 0,
          HEAP_FRAMES - 1, outline=0.5)
    g = Geo()                 # the krater's black-slip bands and handles
    g.lathe([(7.55, 0), (7.95, 0.4), (7.95, 1.4), (7.55, 1.8)], (kx, ky, 6.8), None, segs=28)
    f.add(g, B_SLIP, "heap", 0, HEAP_FRAMES - 1, outline=0)
    g = Geo()
    for s in (-1, 1):
        g.capsule((kx + s * 7.6, ky, 8.4), (kx + s * 10.0, ky, 9.6), 0.9)
        g.capsule((kx + s * 10.0, ky, 9.6), (kx + s * 8.4, ky, 10.6), 0.9)
    f.add(g, B_CLAY_DK, "heap", 0, HEAP_FRAMES - 1, outline=0.4)
    for i, n in enumerate((0, 1, 2, 3, 4)):
        if not n:
            continue
        g = Geo()
        g.blob((kx, ky, 8.6 + n * 1.1), (6.6, 6.0, 1.4 + n * 0.5), p=2.0)
        f.add(g, GOLD_DK, "heap", i, i, finish="metal", outline=0.3)
        g = Geo()
        for k in range(3 + n * 3):
            a = k * 2.399
            rr = 1.2 + 4.6 * ((k * 0.37) % 1.0)
            coin_face(g, kx + rr * math.cos(a), ky + rr * math.sin(a) * 0.9, 9.0 + n * 1.1 + (2.0 - rr * 0.3) * n * 0.35,
                      r=1.7, t=0.55, tilt=((k * 23) % 40 - 20, (k * 37) % 50 - 25, 0))
        if n >= 3:            # coins spilt at the foot
            for k in range(n - 1):
                coin_face(g, kx - 9.0 + k * 3.4, ky - 6.0 - (k % 2) * 1.6, 0.4, r=1.7, t=0.55, tilt=(0, 8 * k, 0))
        f.add(g, GOLD, "heap", i, i, finish="metal", outline=0.35)

    # -- the shutter: a linen sheet thrown over the press and roped
    f.add(Geo().blob((px, py - 1.0, 28.0), (12.0, 6.6, 22.0), p=2.6, taper=(1.0, 0.8)), B_WHITE_DK, "shutter", 0, 0)
    g = Geo()
    for z in (14.0, 30.0):
        g.capsule((px - 11.6, py - 7.4, z), (px + 11.6, py - 7.4, z + 1.0), 0.7)
    f.add(g, B_ROPE, "shutter", 0, 0, outline=0.3)


def _press_work():
    # rest (raised), wound up higher with the bar turning, the strike onto the blank
    z = [0.0, 1.6, 3.2, 4.4, -(17.6 - ANVIL_TOP - 1.7)]
    rz = [0.0, 25.0, 50.0, 70.0, 95.0]
    return [{"platen": {"z": a, "rz": b}} for a, b in zip(z, rz)]


COIN_PRESS = make_mint(
    "coin_press", "Coin Press", "bronze", _coin_press, canvas=(300, 250), feet=(150, 216), height=88, hit=(0, 30),
    material="stone", foot=30.0, work_poses=_press_work(), coin=(PRESS_X, PRESS_Y - 2.0, ANVIL_TOP + 3.0),
    smoke=[(-6.0, -15.0, 24.0)], glow=((-6.0, -15.0, 15.0), 9.0), yaw=-22.0)
CP_KINDS = {B_WHITE: "stone", B_WHITE_DK: "stone", B_LIME: "stone", B_LIME_DK: "stone", B_CEDAR: "wood",
            B_CEDAR_DK: "wood", B_CEDAR_LT: "wood", B_SAND: "stone", B_SAND_DK: "stone", B_EARTH: "leather",
            B_ROPE: "leather", B_AGED: "bronze", B_AGED_DK: "bronze", B_BRONZE: "bronze", B_BRONZE_HI: "bronze",
            B_CLAY: "ceramic", B_CLAY_DK: "ceramic", B_SLIP: "ceramic", B_DARK: "stone", B_GRASS: "fur",
            B_EMBER: "energy", GOLD: "gold", GOLD_LT: "gold", GOLD_DK: "gold", "team": "cloth"}
LW.opt_in(COIN_PRESS, CP_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Medieval: the Penny Forge
# A timber-framed forge hall on a stone ground floor, its gable to the lane and a stone chimney at the back; outside,
# a water wheel turns (idle) and lifts the oak helve of a trip hammer that falls on the anvil at every payout. The
# pennies pile in an iron-bound strongbox by the door; a team banner hangs from the hall's corner bracket.
D_STONE = "#B3B0A6"
D_STONE_LT = "#C6C3B8"
D_STONE_DK = "#8E8B82"
D_PLASTER = "#E8DFC8"
D_PLASTER_DK = "#D4C9AE"
D_OAK = "#6E5A48"
D_OAK_LT = "#9C8266"
D_WOOD = "#8A735C"
D_IRON = "#5A6068"
D_IRON_LT = "#8E96A0"
D_ROOF = "#7A6A62"
D_ROOF_DK = "#5E5049"
D_EARTH = "#8A7660"
D_ROPE = "#C2AE86"
D_DARK = "#3A302A"
D_COAL = "#F2A65A"
D_FIRE = "#FFE3B0"
D_WATER = "#6E9EA8"
D_WATER_LT = "#DDF2F2"
D_LEAF = "#869A5E"

ANVIL_X, ANVIL_Y, ANVIL_TOP = 9.0, -8.0, 10.0
HELVE_PIV = (24.0, -8.0, 17.5)
WHEEL_C = (41.0, 4.0, 15.0)


def _penny_forge(f):
    f.add(Geo().blob((2, 0, 0), (42, 18, 2.4), p=2.6), D_EARTH, "body", 0, 3)
    f.add(Geo().blob((2, 0, 0), (43, 19, 2.0), p=2.6), D_EARTH, "rubble")
    # the millrace under the wheel: a plank channel with water in it
    f.add(Geo().blob((41.0, 8.0, 1.6), (5.0, 9.0, 2.2), p=4.0), D_OAK, "body", 0, 3)
    f.add(Geo().blob((41.0, 8.0, 2.6), (3.6, 8.0, 1.6), p=4.0), D_WATER, "body", 0, 3, outline=0.3)
    # the chimney stack at the back left (smoke point on top)
    g = Geo()
    for k in range(7):
        box(g, (-37.0 + (k % 2) * 0.6, 10.0, 4.0 + k * 8.2), (5.2, 5.0, 4.0), p=4.0)
    f.add(g, D_STONE_DK, "body", 0, 1)
    f.add(Geo().blob((-37.0, 10.0, 60.0), (6.0, 5.8, 1.6), p=4.0), D_STONE, "body", 0, 1)
    g = Geo()
    for k in range(3):
        box(g, (-37.0 + (k % 2) * 0.6, 10.0, 4.0 + k * 8.2), (5.2, 5.0, 4.0), p=4.0)
    f.add(g, D_STONE_DK, "body", 2, 3)
    # the hall: stone ground floor in courses, jettied plaster upper floor with oak framing, a gable to the camera
    X0, X1, Y0, Y1 = -34.0, -2.0, -6.0, 18.0
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, 9.0), ((X1 - X0) / 2, (Y1 - Y0) / 2, 9.0), p=5.0), D_STONE_DK,
          "body", 0, 3)
    for ci in range(2):
        z = 1.0 + ci * 8.5 + 4.25
        for i in range(4):
            x = X0 + 4.0 + i * 8.0 + (2.0 if ci else 0.0)
            if abs(x + 18.0) < 5.0:
                continue
            st = f.stage_for((ci + 1) / 2 * 0.6, abs(x + 18) / 16 * 0.6, keep=0.3)

            def blk(fallen, x=x, z=z, k=ci * 5 + i):
                g = Geo()
                if fallen:
                    rock(g, (x + 8, -14 - (k % 2) * 3, 2.4), (3.4, 3.0, 2.4), seed=210 + k, jag=0.1, p=3.4)
                else:
                    g.blob((x, Y0 - 0.6, z), (3.7, 1.6, 4.0), p=4.0)
                return g, D_STONE if (ci + i) % 2 else D_STONE_LT
            f.breakable(blk, st)
        for i in range(3):
            y = Y0 + 4.0 + i * 8.0 + (2.0 if ci else 0.0)
            f.add(Geo().blob((X1 + 0.6, y, z), (1.6, 3.7, 4.0), p=4.0), D_STONE if (ci + i) % 2 else D_STONE_LT,
                  "body", 0, 3 - ci)
    # the forge mouth: an arched opening with the glow of coals inside
    f.add(Geo().blob((-18.0, Y0 - 1.0, 8.0), (4.6, 1.0, 8.0), p=2.8, taper=(1.0, 0.7)), D_DARK, "body", 0, 3)
    f.add(Geo().blob((-18.0, Y0 - 1.6, 3.4), (3.4, 0.8, 2.2), p=2.2), None, "body", 0, 3, glow=D_COAL, outline=0)
    f.add(Geo().blob((-18.0, Y0 - 2.4, 16.6), (6.0, 1.4, 1.4), p=4.0), D_OAK, "body", 0, 2, outline=0.5)
    # the upper floor
    up = (Y0 - 1.6)

    def upper(fallen):
        if fallen:
            return None, None
        return Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2 - 0.8, 26.0), ((X1 - X0) / 2 + 1.2, (Y1 - Y0) / 2 + 1.0, 8.0),
                          p=5.0), D_PLASTER
    f.breakable(upper, 3)
    f.add(Geo().slab([(X0 - 0.6, 33.0), ((X0 + X1) / 2, 47.0), (X1 + 0.6, 33.0)], up + 0.4, 2.0), D_PLASTER_DK,
          "body", 0, 1)
    # oak framing on the front: sill, posts, braces, the gable's king post
    g = Geo()
    g.capsule((X0 - 1.0, up - 0.8, 18.4), (X1 + 1.0, up - 0.8, 18.4), 1.2)
    g.capsule((X0 - 1.0, up - 0.8, 33.4), (X1 + 1.0, up - 0.8, 33.4), 1.1)
    for x in (X0 - 0.4, -24.0, -12.0, X1 + 0.4):
        g.capsule((x, up - 0.8, 18.4), (x, up - 0.8, 33.4), 1.0)
    g.capsule((X0, up - 0.8, 19.0), (-24.0, up - 0.8, 32.8), 0.8)
    g.capsule((X1, up - 0.8, 19.0), (-12.0, up - 0.8, 32.8), 0.8)
    f.add(g, D_OAK, "body", 0, 2, outline=0.5)
    g = Geo()
    g.capsule(((X0 + X1) / 2, up - 0.4, 33.4), ((X0 + X1) / 2, up - 0.4, 46.0), 0.9)
    g.capsule((X0 + 4, up - 0.4, 34.0), ((X0 + X1) / 2, up - 0.4, 41.0), 0.7)
    g.capsule((X1 - 4, up - 0.4, 34.0), ((X0 + X1) / 2, up - 0.4, 41.0), 0.7)
    f.add(g, D_OAK, "body", 0, 1, outline=0.4)
    # two windows with team shutters flung open
    for x in (-27.6, -8.4):
        f.add(Geo().blob((x, up - 0.9, 26.0), (2.6, 0.6, 3.4), p=4.0), D_DARK, "body", 0, 2)
        for s in (-1, 1):
            f.add(Geo().blob((x + s * 4.6, up - 1.4, 26.0), (1.8, 0.5, 3.6), p=4.0), None, "body", 0, 2, team=True,
                  outline=0.5)
    # the roof: a steep shingled saddle (a chevron extruded back), its verge boards
    def roof(fallen):
        if fallen:
            return None, None
        return Geo().slab([(X0 - 4.0, 31.0), ((X0 + X1) / 2, 50.6), (X1 + 4.0, 31.0), (X1 + 1.2, 31.0),
                           ((X0 + X1) / 2, 47.4), (X0 - 1.2, 31.0)], (Y0 + Y1) / 2 - 0.4, (Y1 - Y0) + 6.0), D_ROOF
    f.breakable(roof, 2)
    g = Geo()
    g.capsule((X0 - 4.2, up - 2.8, 30.6), ((X0 + X1) / 2, up - 2.8, 50.8), 1.0)
    g.capsule((X1 + 4.2, up - 2.8, 30.6), ((X0 + X1) / 2, up - 2.8, 50.8), 1.0)
    f.add(g, D_ROOF_DK, "body", 0, 1, outline=0.4)
    f.add(Geo().slab([(X0 + 1.0, 33.0), ((X0 + X1) / 2, 43.0), (X1 - 1.0, 33.0)], (Y0 + Y1) / 2, (Y1 - Y0)),
          D_ROOF_DK, "body", 2, 2)
    # the corner bracket and the hanging team banner with its gold penny device
    f.add(Geo().capsule((X1 + 0.4, up - 1.0, 30.0), (X1 + 9.0, up - 1.0, 30.0), 0.9)
          .capsule((X1 + 0.4, up - 1.0, 24.0), (X1 + 6.0, up - 1.0, 29.6), 0.6), D_IRON, "body", 0, 1,
          finish="metal", outline=0.4)
    f.add(Geo().slab([(X1 + 2.0, 29.4), (X1 + 9.0, 29.4), (X1 + 9.0, 18.0), (X1 + 5.5, 20.6), (X1 + 2.0, 18.0)],
                     up - 1.0, 1.0), None, "body", 0, 1, team=True, outline=0.5)
    f.add(coin_face(Geo(), X1 + 5.5, up - 1.8, 24.6, r=2.0, t=0.6, tilt=(90, 0, 0)), GOLD, "body", 0, 1,
          finish="metal", outline=0.4)
    # firewood by the wall, a quench tub, grass
    g = Geo()
    for k in range(5):
        g.capsule((-42.0 + (k % 3) * 2.4, -4.0 - k * 0.5, 1.6 + (k // 3) * 2.2),
                  (-42.0 + (k % 3) * 2.4, 4.0 - k * 0.5, 1.6 + (k // 3) * 2.2), 1.2)
    f.add(g, D_WOOD, "body", 0, 3, outline=0.4)
    f.add(Geo().lathe([(0.01, 0), (4.0, 0), (4.4, 5.0), (4.0, 5.4), (0.01, 4.6)], (-2.0, -15.0, 0.0), None, segs=20),
          D_OAK_LT, "body", 0, 3, outline=0.5)
    f.add(Geo().lathe([(4.15, 1.0), (4.35, 1.4), (4.35, 2.2), (4.15, 2.6)], (-2.0, -15.0, 0.0), None, segs=20),
          D_IRON, "body", 0, 3, finish="metal", outline=0)
    f.add(Geo().blob((-2.0, -15.0, 4.8), (3.6, 3.6, 0.5), p=2.2), D_WATER, "body", 0, 3, outline=0)
    g = Geo()
    for k, (x, y) in enumerate(((-30, -15), (16, -16), (30, -14), (-44, 10))):
        for j in range(3):
            a_ = math.radians(-30 + 30 * j)
            g.capsule((x + j * 1.4, y, 1.2), (x + j * 1.4 + 2.2 * math.sin(a_), y - 0.6, 5.0 + j % 2), 0.8, 0.45)
    f.add(g, D_LEAF, "body", 0, 3, outline=0.4)
    # rubble
    g = Geo()
    for k in range(9):
        rock(g, (-36 + k * 6.5, -4 + (k % 3) * 5, 2.4), (3.6, 3.0, 2.4), seed=230 + k, jag=0.1, p=3.4)
    f.add(g, D_STONE, "rubble")
    f.add(Geo().capsule((-34, -12, 2.2), (-2, -9, 2.6), 1.6).capsule((-28, -2, 2.4), (4, 2, 2.6), 1.6), D_OAK,
          "rubble")
    f.add(Geo().blob((-16, 4, 3.0), (14, 8, 2.4), p=3.0), D_ROOF_DK, "rubble")
    f.add(Geo().blob((6, -12, 1.6), (6, 4, 1.0), p=2.4), None, "rubble", team=True)
    scaffold(f, -42, 30, -16, 20, 54, wood=D_OAK_LT, rope=D_ROPE, levels=3)

    # -- the trip hammer (work layer): its frame and anvil stand in every work frame; the helve and its iron head
    # ride the "helve" pivot (built in the strike, the head on the anvil)
    ax, ay = ANVIL_X, ANVIL_Y
    f.add(Geo().lathe([(0.01, 0), (4.4, 0), (4.6, 0.6), (4.2, 6.0), (0.01, 6.0)], (ax, ay, 0.0), None, segs=18),
          D_WOOD, "work", 0, WORK_FRAMES - 1)
    g = Geo()
    box(g, (ax, ay, 8.0), (4.6, 2.8, 2.0), p=4.0, taper=(0.7, 1.0))
    g.capsule((ax + 4.0, ay, 9.4), (ax + 7.4, ay, 9.0), 1.2, 0.4)
    f.add(g, D_IRON, "work", 0, WORK_FRAMES - 1, finish="metal")
    f.add(coin_face(Geo(), ax - 0.6, ay - 0.6, ANVIL_TOP, r=1.9, t=0.6), GOLD, "work", 0, WORK_FRAMES - 1,
          finish="metal", outline=0.4)
    px, py, pz = HELVE_PIV
    g = Geo()
    for dy in (-6.0, 6.0):
        box(g, (px, py + dy, 10.0), (1.8, 1.6, 10.0), p=4.0)
    f.add(g, D_OAK_LT, "work", 0, WORK_FRAMES - 1)
    f.add(Geo().capsule((px, py - 7.6, pz), (px, py + 7.6, pz), 1.0), D_IRON, "work", 0, WORK_FRAMES - 1,
          finish="metal", outline=0.4)
    # the wheel's axle and its cam, reaching to the helve's tail (static; the wheel turns behind)
    f.add(Geo().capsule((WHEEL_C[0], ay + 1.0, WHEEL_C[2]), (WHEEL_C[0], WHEEL_C[1] + 2.0, WHEEL_C[2]), 1.4), D_OAK,
          "work", 0, WORK_FRAMES - 1, outline=0.4)
    f.add(Geo().blob((WHEEL_C[0] - 4.0, ay + 1.0, WHEEL_C[2] + 1.0), (4.6, 1.6, 1.8), p=3.0), D_OAK_LT, "work", 0,
          WORK_FRAMES - 1, outline=0.4)
    piv = f.pivot("work", "helve", HELVE_PIV)
    g = Geo()
    g.capsule((ax + 1.0, ay, 15.0), (36.0, ay, pz + (36.0 - px) * 0.167), 1.7, 1.4)
    f.on(piv, g, D_OAK)
    g = Geo()
    box(g, (ax, ay, ANVIL_TOP + 3.9), (3.2, 2.8, 3.6), p=4.0)
    f.on(piv, g, D_IRON, finish="metal")
    f.on(piv, Geo().blob((ax, ay - 2.9, ANVIL_TOP + 4.6), (2.4, 0.4, 1.8), p=3.0), D_IRON_LT, finish="metal",
         outline=0)
    f.on(piv, KW.wrap_geo((ax + 3.6, ay, 15.2), (ax + 7.6, ay, 15.8), 2.0, 3, w=0.6), D_IRON, outline=0.3)
    f.on(piv, Geo().blob((px + 2.0, ay - 1.8, pz + 0.4), (3.4, 0.5, 1.4), p=3.0), team=True, outline=0.4)

    # -- the idle loop: the water wheel turning (eight paddles, 45 degrees a loop) behind the work layer
    wx, wy, wz = WHEEL_C
    wp = f.pivot("idle", "wheel", WHEEL_C)
    f.on(wp, Geo().lathe([(12.4, -1.6), (13.4, -1.6), (13.4, 1.6), (12.4, 1.6)], (wx, wy, wz), (wx, wy + 1.0, wz),
                         segs=32), D_OAK_LT, outline=0.5)
    f.on(wp, Geo().lathe([(4.2, -2.0), (5.0, -2.0), (5.0, 2.0), (4.2, 2.0)], (wx, wy, wz), (wx, wy + 1.0, wz),
                         segs=24), D_OAK, outline=0.4)
    g = Geo()
    h = Geo()
    for k in range(8):
        a = 2 * math.pi * k / 8
        ca, sa = math.cos(a), math.sin(a)
        g.capsule((wx + 4.6 * ca, wy - 1.2, wz + 4.6 * sa), (wx + 12.6 * ca, wy - 1.2, wz + 12.6 * sa), 0.8)
        box(h, (wx + 13.6 * ca, wy, wz + 13.6 * sa), (2.4, 3.4, 0.6), p=4.0, rot=(0, -math.degrees(a) + 90, 0))
    f.on(wp, g, D_OAK, outline=0.4)
    f.on(wp, h, D_WOOD, outline=0.4)
    f.on(wp, Geo().sphere((wx, wy - 2.4, wz), 1.8, cuts=2), D_IRON, finish="metal", outline=0.4)
    for i in range(IDLE_FRAMES):
        g = Geo()             # spill off the paddles into the race
        for k in range(3):
            t = ((i / IDLE_FRAMES) + k / 3.0) % 1.0
            g.blob((wx + 12.0 - t * 2.0, wy - 4.0, 18.0 - t * 14.0), (0.8, 0.7, 1.3), p=2.0)
        f.add(g, D_WATER_LT, "idle", i, i, outline=0)

    # -- the heap: pennies in an iron-bound oak strongbox by the door, its lid thrown back
    bx, by = -12.0, -16.0
    g = Geo()
    box(g, (bx, by, 3.6), (6.4, 4.0, 3.6), p=4.0)
    f.add(g, D_OAK_LT, "heap", 0, HEAP_FRAMES - 1)
    g = Geo()
    for x in (bx - 4.2, bx + 4.2):
        g.blob((x, by - 4.1, 3.6), (0.8, 0.4, 3.7), p=4.0)
    g.blob((bx, by - 4.2, 5.4), (1.2, 0.5, 1.4), p=3.0)
    f.add(g, D_IRON, "heap", 0, HEAP_FRAMES - 1, finish="metal", outline=0.3)
    f.add(Geo().blob((bx, by + 4.6, 9.6), (6.6, 1.0, 4.0), p=4.0, rot=(-18, 0, 0)), D_OAK, "heap", 0, HEAP_FRAMES - 1)
    for i in range(1, HEAP_FRAMES):
        g = Geo()
        g.blob((bx, by, 6.4 + i * 0.7), (5.6, 3.2, 0.9 + i * 0.5), p=2.4)
        f.add(g, GOLD_DK, "heap", i, i, finish="metal", outline=0.3)
        g = Geo()
        for k in range(3 + i * 3):
            a = k * 2.399
            rr = 0.8 + 4.4 * ((k * 0.37) % 1.0)
            coin_face(g, bx + rr * math.cos(a), by + rr * math.sin(a) * 0.6, 7.2 + i * 0.9 + (1.8 - rr * 0.3) * i * 0.3,
                      r=1.4, t=0.5, tilt=((k * 23) % 40 - 20, (k * 37) % 50 - 25, 0))
        if i >= 3:
            for k in range(i - 1):
                coin_face(g, bx + 8.0 + k * 2.8, by - 2.0 - (k % 2) * 1.6, 0.4, r=1.4, t=0.5, tilt=(0, 8 * k, 0))
        f.add(g, GOLD, "heap", i, i, finish="metal", outline=0.35)

    # -- the shutter: a sacking cover over the hammer, roped to its frame
    f.add(Geo().blob((16.0, -8.0, 13.0), (14.0, 7.0, 9.0), p=2.6), D_PLASTER_DK, "shutter", 0, 0)
    g = Geo()
    for x in (8.0, 24.0):
        g.capsule((x, -15.4, 5.0), (x, -15.6, 20.0), 0.7)
    f.add(g, D_ROPE, "shutter", 0, 0, outline=0.3)


def _forge_work():
    # rest (the head lifted a little), lifted by the cam, the fall onto the anvil
    return [{"helve": {"r": v}} for v in (HAMMER_SIGN * 5.0, HAMMER_SIGN * 10.0, HAMMER_SIGN * 15.0,
                                         HAMMER_SIGN * 20.0, 0.0)]


HAMMER_SIGN = -1.0
PENNY_FORGE = make_mint(
    "penny_forge", "Penny Forge", "medieval", _penny_forge, canvas=(300, 250), feet=(150, 216), height=88,
    hit=(0, 30), material="stone", foot=30.0, work_poses=_forge_work(), idle_front=False,
    idle_pose=lambda i: {"wheel": {"r": -7.5 * i}}, coin=(ANVIL_X, ANVIL_Y - 2.0, ANVIL_TOP + 2.0),
    smoke=[(-37.0, 10.0, 62.0)], glow=((-18.0, -8.0, 4.0), 7.0), yaw=-22.0)
PF_KINDS = {D_STONE: "stone", D_STONE_LT: "stone", D_STONE_DK: "stone", D_PLASTER: "stone", D_PLASTER_DK: "stone",
            D_OAK: "wood", D_OAK_LT: "wood", D_WOOD: "wood", D_IRON: "iron", D_IRON_LT: "iron", D_ROOF: "stone",
            D_ROOF_DK: "stone", D_EARTH: "leather", D_ROPE: "leather", D_DARK: "stone", D_COAL: "energy",
            D_WATER: "glass", D_WATER_LT: "glass", D_LEAF: "fur", GOLD: "gold", GOLD_DK: "gold", "team": "cloth"}
LW.opt_in(PENNY_FORGE, PF_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Gunpowder: the Assay House
# A brick assay office with a slate hip roof, a dormer and a team signboard over its door; in front of it stands the
# assayer's great balance on a stone pillar, tipping on every payout; behind, the brick cupel furnace glows in its arch
# (idle) and smokes. Assayed ingots stack on a walnut counting table.
G_BRICK = "#A07462"
G_BRICK_DK = "#835C4E"
G_BRICK_LT = "#B98C78"
G_SLATE = "#5E6670"
G_SLATE_DK = "#4A5058"
G_CREAM = "#EFE6CF"
G_STONE = "#A8A49A"
G_STONE_DK = "#86827A"
G_WALNUT = "#5E4A3C"
G_WOOD = "#9C8266"
G_WOOD_DK = "#6E5A48"
G_IRON = "#4E5258"
G_IRON_LT = "#8E96A0"
G_BRASS = "#B8A570"
G_BRASS_HI = "#D6C78E"
G_EARTH = "#8A7660"
G_ROPE = "#C2AE86"
G_DARK = "#3A302C"
G_GLASS = "#9FB8C0"
G_FIRE = "#FFE3B0"
G_FIRE_CORE = "#FFF6E0"
G_COAL = "#F2A65A"
G_HAY = "#869A5E"

BAL_C = (12.0, -11.0, 36.0)      # the balance's fulcrum


def _assay_house(f):
    f.add(Geo().blob((0, 0, 0), (42, 18, 2.4), p=2.6), G_EARTH, "body", 0, 3)
    f.add(Geo().blob((0, 0, 0), (43, 19, 2.0), p=2.6), G_EARTH, "rubble")
    g = Geo()                 # a cobbled apron before the door
    for k in range(10):
        box(g, (-22.0 + (k % 5) * 3.6, -12.0 - (k // 5) * 3.4, 1.4), (1.6, 1.5, 0.9), p=3.0)
    f.add(g, G_STONE, "body", 0, 3, outline=0.3)
    # the house: brick in courses, cream quoins at the corners, a stone plinth
    X0, X1, Y0, Y1, H = -36.0, 2.0, -4.0, 16.0, 30.0
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, 2.0), ((X1 - X0) / 2 + 1.0, (Y1 - Y0) / 2 + 1.0, 2.2), p=5.0),
          G_STONE_DK, "body", 0, 3)
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H / 2 + 1.0), ((X1 - X0) / 2, (Y1 - Y0) / 2, H / 2), p=5.0),
          G_BRICK, "body", 0, 3)
    for ci in range(6):
        z = 4.0 + ci * 4.6
        st = f.stage_for((ci + 1) / 6, 0.4, keep=0.2)
        g = Geo()
        for i in range(8):
            x = X0 + 2.6 + i * 4.8 + (2.4 if ci % 2 else 0.0)
            if x > X1 - 2.0 or (abs(x + 16.0) < 4.6 and ci < 4):
                continue
            if (i + ci) % 3 == 0:
                g.blob((x, Y0 - 0.3, z), (2.2, 0.6, 1.9), p=4.0)
        f.add(g, G_BRICK_DK if ci % 2 else G_BRICK_LT, "body", 0, min(3, st - 1), outline=0.2)
    for x in (X0 - 0.4, X1 + 0.4):
        for k in range(6):
            st = 3 if k < 3 else 2

            def quoin(fallen, x=x, k=k):
                g = Geo()
                if fallen:
                    rock(g, (x + 10, -13, 2.0), (2.6, 2.0, 1.8), seed=260 + k, jag=0.08, p=3.6)
                else:
                    g.blob((x, Y0 - 0.4, 5.2 + k * 4.8), (2.4 if k % 2 else 1.6, 1.2, 2.1), p=4.2)
                return g, G_CREAM
            f.breakable(quoin, st, fall=(k == 5))
    # the door: a pedimented cream frame, a team-painted door, a fanlight
    f.add(Geo().blob((-16.0, Y0 - 0.6, 9.4), (3.8, 0.8, 7.6), p=4.0), None, "body", 0, 3, team=True, outline=0.5)
    look.team_part(f.rig, f.group("body", 0, 3), Geo().blob((-16.0, Y0 - 1.3, 9.4), (0.35, 0.3, 7.0), p=3.0), outline=0)
    g = Geo()
    for x in (-21.0, -11.0):
        g.blob((x, Y0 - 1.0, 9.6), (1.3, 1.0, 8.4), p=4.0)
    g.slab([(-23.0, 18.6), (-16.0, 22.6), (-9.0, 18.6)], Y0 - 1.0, 1.6)
    f.add(g, G_CREAM, "body", 0, 2, outline=0.5)
    f.add(Geo().blob((-16.0, Y0 - 0.8, 18.2), (2.6, 0.5, 1.0), p=3.0), G_GLASS, "body", 0, 2, outline=0.3)
    f.add(Geo().sphere((-14.0, Y0 - 1.4, 9.2), 0.6, cuts=2), G_BRASS_HI, "body", 0, 3, finish="metal", outline=0.3)
    # sash windows, cream lintels; team shutters on the left one
    for x, team in ((-29.0, True), (-4.0, False)):
        f.add(Geo().blob((x, Y0 - 0.6, 14.0), (3.0, 0.6, 4.6), p=4.0), G_GLASS, "body", 0, 2, outline=0.4)
        f.add(Geo().blob((x, Y0 - 1.0, 14.0), (3.0, 0.4, 0.35), p=3.0)
              .blob((x, Y0 - 1.0, 14.0), (0.35, 0.4, 4.4), p=3.0), G_CREAM, "body", 0, 2, outline=0)
        f.add(Geo().blob((x, Y0 - 1.0, 19.6), (4.0, 1.0, 1.0), p=4.0), G_CREAM, "body", 0, 2, outline=0.4)
        if team:
            for s in (-1, 1):
                f.add(Geo().blob((x + s * 4.6, Y0 - 1.0, 14.0), (1.6, 0.5, 4.8), p=4.0), None, "body", 0, 2,
                      team=True, outline=0.4)
    # the signboard over the door on an iron bracket: a team board with a gold ingot device
    f.add(Geo().capsule((-16.0, Y0 - 0.6, 25.6), (-16.0, Y0 - 9.0, 25.6), 0.6), G_IRON, "body", 0, 1, finish="metal",
          outline=0.3)
    f.add(Geo().blob((-16.0, Y0 - 6.6, 21.6), (0.8, 3.8, 2.8), p=4.0), None, "body", 0, 1, team=True, outline=0.5)
    f.add(Geo().blob((-16.9, Y0 - 6.6, 21.6), (0.4, 2.0, 1.0), p=3.0, taper=(1.0, 0.7)), GOLD, "body", 0, 1,
          finish="metal", outline=0.3)
    # the roof: a slate hip roof with a cream cornice, a dormer and two chimney stacks
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H + 1.6), ((X1 - X0) / 2 + 1.6, (Y1 - Y0) / 2 + 1.6, 1.2), p=5.0),
          G_CREAM, "body", 0, 2)

    def roof(fallen):
        if fallen:
            return None, None
        return Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H + 9.6), ((X1 - X0) / 2 + 1.8, (Y1 - Y0) / 2 + 1.8, 7.8),
                          p=6.0, taper=(1.0, 0.35)), G_SLATE
    f.breakable(roof, 2)
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H + 4.0), ((X1 - X0) / 2 - 2, (Y1 - Y0) / 2 - 2, 2.4), p=5.0),
          G_SLATE_DK, "body", 2, 2)
    g = Geo()                 # slate courses on the camera slope
    for k in range(3):
        z = H + 4.0 + k * 3.6
        inset = k * 3.0
        g.capsule((X0 + 1.0 + inset * 1.4, Y0 - 1.4 + inset, z), (X1 - 1.0 - inset * 1.4, Y0 - 1.4 + inset, z), 0.4)
    f.add(g, G_SLATE_DK, "body", 0, 1, outline=0)

    def dormer(fallen):
        if fallen:
            return None, None
        g = Geo()
        g.blob((-24.0, Y0 + 2.0, H + 7.0), (3.6, 3.0, 3.6), p=4.0)
        return g, G_CREAM
    f.breakable(dormer, 2)
    f.add(Geo().slab([(-28.6, H + 10.0), (-24.0, H + 14.4), (-19.4, H + 10.0)], Y0 + 2.4, 6.6), G_SLATE_DK, "body",
          0, 1)
    f.add(Geo().blob((-24.0, Y0 - 1.0, H + 6.8), (2.0, 0.5, 2.4), p=4.0), G_GLASS, "body", 0, 1, outline=0.3)
    for x in (X0 + 4.0, X1 - 6.0):
        def stack(fallen, x=x):
            if fallen:
                return None, None
            return Geo().blob((x, Y1 - 5.0, H + 11.0), (2.2, 1.8, 4.6), p=6.0), G_BRICK_DK
        f.breakable(stack, 2)
        f.add(Geo().blob((x, Y1 - 5.0, H + 15.8), (2.8, 2.4, 0.8), p=4.0), G_CREAM, "body", 0, 1, outline=0.4)
    # the cupel furnace at the back right: a brick kiln with an arched mouth (its fire is the idle loop), a chimney
    kx, ky = 30.0, 6.0
    f.add(Geo().lathe([(0.01, 0), (8.6, 0), (8.8, 1.0), (8.2, 16.0), (6.6, 20.0), (3.6, 22.0), (0.01, 22.4)],
                      (kx, ky, 0.0), None, segs=24), G_BRICK, "body", 0, 3)
    f.add(Geo().lathe([(8.25, 0), (8.65, 0.4), (8.65, 1.4), (8.25, 1.8)], (kx, ky, 8.0), None, segs=24), G_IRON,
          "body", 0, 3, finish="metal", outline=0)

    def chimney(fallen):
        if fallen:
            return Geo().capsule((kx + 4, ky - 14, 2.4), (kx + 14, ky - 10, 2.6), 2.4), G_BRICK_DK
        return Geo().lathe([(0.01, 0), (3.2, 0), (2.6, 24.0), (3.0, 24.6), (3.0, 26.0), (0.01, 26.0)],
                           (kx + 1.0, ky + 2.0, 20.0), None, segs=16), G_BRICK_DK
    f.breakable(chimney, 2)
    f.add(Geo().blob((kx - 2.4, ky - 7.8, 6.6), (3.8, 1.2, 4.4), p=2.6, taper=(1.0, 0.6)), G_DARK, "body", 0, 3)
    f.add(Geo().blob((kx - 2.4, ky - 8.6, 3.4), (4.6, 1.0, 1.2), p=4.0), G_CREAM, "body", 0, 3, outline=0.4)
    # a powder-dry coal bin and bellows by the kiln, grass
    f.add(Geo().blob((40.0, -4.0, 3.0), (3.6, 3.0, 3.0), p=4.0), G_WALNUT, "body", 0, 3, outline=0.4)
    f.add(Geo().blob((40.0, -4.0, 6.0), (3.0, 2.4, 1.0), p=2.4), G_DARK, "body", 0, 3, outline=0)
    g = Geo()
    for k, (x, y) in enumerate(((-38, -14), (22, -16), (44, 6), (-42, 8))):
        for j in range(3):
            a_ = math.radians(-30 + 30 * j)
            g.capsule((x + j * 1.4, y, 1.2), (x + j * 1.4 + 2.2 * math.sin(a_), y - 0.6, 5.0 + j % 2), 0.8, 0.45)
    f.add(g, G_HAY, "body", 0, 3, outline=0.4)
    # rubble
    g = Geo()
    for k in range(10):
        rock(g, (-36 + k * 7.0, -2 + (k % 3) * 5, 2.2), (3.4, 2.4, 2.0), seed=280 + k, jag=0.08, p=3.6)
    f.add(g, G_BRICK, "rubble")
    f.add(Geo().blob((-16, 6, 2.6), (14, 7, 2.0), p=3.0), G_SLATE_DK, "rubble")
    f.add(Geo().blob((-12, -12, 1.4), (4, 3, 0.8), p=3.0), None, "rubble", team=True)
    f.add(Geo().capsule((2, -12, 2.4), (24, -10, 2.4), 2.2), G_STONE, "rubble")
    scaffold(f, -40, 40, -16, 18, 52, wood=G_WOOD, rope=G_ROPE, levels=3)

    # -- the great balance (work layer): a stone pillar with an iron crown stands; the beam tips on the "beam" pivot,
    # its pans hang level on their own pivots ("panl", "panr") that the pose counter-turns
    cx, cy, cz = BAL_C
    g = Geo()
    box(g, (cx, cy, 2.4), (4.6, 4.0, 2.4), p=4.0)
    f.add(g, G_STONE_DK, "work", 0, WORK_FRAMES - 1)
    f.add(Geo().lathe([(0.01, 0), (2.8, 0), (2.4, 2.0), (2.0, 26.0), (2.6, 28.0), (2.8, 30.4), (0.01, 30.6)],
                      (cx, cy, 4.8), None, segs=18), G_STONE, "work", 0, WORK_FRAMES - 1)
    f.add(Geo().blob((cx, cy, cz - 0.4), (1.8, 1.8, 1.4), p=3.0)
          .capsule((cx, cy, cz + 0.8), (cx, cy, cz + 5.0), 0.7, 0.3), G_IRON, "work", 0, WORK_FRAMES - 1,
          finish="metal", outline=0.4)
    beam = f.pivot("work", "beam", (cx, cy, cz))
    g = Geo()
    g.capsule((cx - 13.0, cy - 0.6, cz), (cx + 13.0, cy - 0.6, cz), 1.0, 1.0)
    g.blob((cx, cy - 0.6, cz + 0.6), (3.6, 1.2, 1.6), p=3.0, taper=(1.0, 0.6))
    f.on(beam, g, G_BRASS, finish="metal", outline=0.5)
    f.on(beam, Geo().sphere((cx - 13.6, cy - 0.6, cz), 1.2, cuts=2).sphere((cx + 13.6, cy - 0.6, cz), 1.2, cuts=2),
         G_BRASS_HI, finish="metal", outline=0.4)
    f.on(beam, Geo().capsule((cx, cy - 1.8, cz + 0.2), (cx, cy - 1.8, cz + 3.6), 0.5, 0.2), G_IRON, outline=0.3)
    for name, s in (("panl", -1), ("panr", 1)):
        hx = cx + s * 12.8
        pr = f.rig.joint(name, beam, (hx, cy - 0.6, cz))
        g = Geo()
        for a in (0, 120, 240):
            ar = math.radians(a)
            g.capsule((hx, cy - 0.6, cz - 0.6), (hx + 4.4 * math.cos(ar), cy - 0.6 + 3.0 * math.sin(ar), cz - 14.0), 0.3)
        f.on(name, g, G_IRON, outline=0.25)
        f.on(name, Geo().lathe([(0.01, 0), (2.8, 0.2), (4.8, 1.4), (5.2, 2.2), (4.8, 2.4), (0.01, 1.2)],
                               (hx, cy - 0.6, cz - 16.0), None, segs=20), G_BRASS, finish="metal", outline=0.45)
        if s < 0:             # the gold being tried: an ingot
            f.on(name, Geo().blob((hx, cy - 0.6, cz - 13.6), (2.4, 1.4, 0.9), p=4.0, taper=(1.0, 0.75)), GOLD,
                 finish="metal", outline=0.4)
        else:                 # the brass weights
            g = Geo()
            for k, (dx, h) in enumerate(((-1.6, 2.6), (1.4, 1.8))):
                g.lathe([(0.01, 0), (1.2, 0), (1.2, h), (0.6, h + 0.4), (0.6, h + 0.9), (0.01, h + 1.0)],
                        (hx + dx, cy - 0.6, cz - 14.4), None, segs=14)
            f.on(name, g, G_BRASS_HI, finish="metal", outline=0.35)
    # a team ribbon tied round the pillar's crown
    f.add(Geo().blob((cx, cy, cz - 3.6), (2.6, 2.6, 1.0), p=3.0), None, "work", 0, WORK_FRAMES - 1, team=True,
          outline=0.4)

    # -- the idle loop: the fire in the furnace's arch, licking up, and a shimmer of heat over the mouth
    for i in range(IDLE_FRAMES):
        ph = 2 * math.pi * i / IDLE_FRAMES
        g = Geo()
        for k, dx in enumerate((-2.0, 0.0, 2.0)):
            hh = 3.4 + 1.2 * math.sin(ph + k * 2.1)
            g.blob((kx - 2.4 + dx, ky - 8.8, 4.4 + hh * 0.5), (1.3, 0.6, hh * 0.6), p=1.8, taper=(1.0, 0.25))
        f.add(g, None, "idle", i, i, glow=G_FIRE, outline=0.3)
        f.add(Geo().blob((kx - 2.4 + 0.5 * math.sin(ph), ky - 9.0, 5.0), (1.4, 0.5, 1.6 + 0.4 * math.cos(ph)), p=1.8),
              None, "idle", i, i, glow=G_FIRE_CORE, outline=0)
        g = Geo()
        for k in range(2):
            t = ((i / IDLE_FRAMES) + k * 0.5) % 1.0
            g.sphere((kx - 2.4 + 1.6 * math.sin(ph + 2 * k), ky - 9.4, 12.0 + t * 8.0), 0.5 * (1 - t) + 0.2, cuts=1)
        f.add(g, None, "idle", i, i, glow=G_COAL, outline=0)

    # -- the heap: assayed ingots stacked crosswise on a walnut counting table (front left)
    tx, ty = -30.0, -14.0
    g = Geo()
    box(g, (tx, ty, 7.4), (7.4, 4.0, 0.9), p=4.0)
    f.add(g, G_WALNUT, "heap", 0, HEAP_FRAMES - 1)
    g = Geo()
    for dx in (-6.0, 6.0):
        for dy in (-3.0, 3.0):
            g.capsule((tx + dx, ty + dy, 0.4), (tx + dx * 0.9, ty + dy * 0.9, 6.6), 0.7)
    f.add(g, G_WOOD_DK, "heap", 0, HEAP_FRAMES - 1, outline=0.4)
    ing = []
    for layer in range(4):
        for k in range(3 if layer % 2 == 0 else 2):
            if layer % 2 == 0:
                ing.append(((tx - 3.4 + k * 3.4, ty, 9.2 + layer * 1.7), (1.3, 2.8, 0.8)))
            else:
                ing.append(((tx - 1.7 + k * 3.4, ty, 9.2 + layer * 1.7), (2.8, 1.3, 0.8)))
    counts = [0, 2, 5, 8, 10]
    for i in range(1, HEAP_FRAMES):
        g = Geo()
        for c, r in ing[:counts[i]]:
            g.blob(c, r, p=4.0, taper=(1.0, 0.8))
        if i >= 3:
            for k in range(i - 2):
                g.blob((tx + 10.0 + k * 3.0, ty - 3.0, 1.2), (2.6, 1.3, 0.8), p=4.0, taper=(1.0, 0.8),
                       rot=(0, 0, 20 * k))
        f.add(g, GOLD, "heap", i, i, finish="metal", outline=0.4)

    # -- the shutter: a canvas hood over the balance, tied at the pillar
    f.add(Geo().blob((cx, cy - 1.0, cz - 9.0), (15.0, 6.0, 11.0), p=2.6, taper=(1.0, 0.5)), "#DCD2BA", "shutter", 0, 0)
    f.add(Geo().capsule((cx - 6.0, cy - 6.6, 20.0), (cx + 6.0, cy - 6.6, 20.6), 0.7), G_ROPE, "shutter", 0, 0,
          outline=0.3)


def _balance_work():
    # rest level; the weights pull their side down step by step; the strike swings the gold side down hard
    t = [0.0, -6.0, -12.0, -16.0, 14.0]
    return [{"beam": {"r": v}, "panl": {"r": -v}, "panr": {"r": -v}} for v in t]


ASSAY_HOUSE = make_mint(
    "assay_house", "Assay House", "gunpowder", _assay_house, canvas=(300, 250), feet=(150, 216), height=88,
    hit=(0, 30), material="stone", foot=30.0, work_poses=_balance_work(),
    coin=(BAL_C[0] - 12.8, BAL_C[1] - 2.0, BAL_C[2] - 10.0), smoke=[(31.0, 8.0, 47.0)],
    glow=((27.6, -2.8, 5.6), 7.0), yaw=-22.0)
AH_KINDS = {G_BRICK: "ceramic", G_BRICK_DK: "ceramic", G_BRICK_LT: "ceramic", G_SLATE: "stone", G_SLATE_DK: "stone",
            G_CREAM: "stone", G_STONE: "stone", G_STONE_DK: "stone", G_WALNUT: "wood", G_WOOD: "wood",
            G_WOOD_DK: "wood", G_IRON: "iron", G_IRON_LT: "iron", G_BRASS: "bronze", G_BRASS_HI: "bronze",
            G_EARTH: "leather", G_ROPE: "leather", G_DARK: "stone", G_GLASS: "glass", G_HAY: "fur",
            "#DCD2BA": "cloth", GOLD: "gold", "team": "cloth"}
LW.opt_in(ASSAY_HOUSE, AH_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Industrial: the Stamp Mill
# A corrugated iron shed under a timber headframe with its sheave wheel, a brick smokestack behind; in front a battery
# of three iron stamps drops on the mortar box at every payout, and the steam engine's flywheel turns beside it (idle).
# The crushed gold rides out in a mine tub on a stub of rail.
I_IRON = "#5B6168"
I_IRON_LT = "#7E858E"
I_IRON_DK = "#454A51"
I_STEEL = "#A3AAB2"
I_CORR = "#8E959C"
I_CORR_DK = "#737A82"
I_RUST = "#8E6A54"
I_BRICK = "#8E6A62"
I_BRICK_DK = "#735852"
I_CREAM = "#E6DFCE"
I_TIMBER = "#8E7660"
I_TIMBER_DK = "#6A5848"
I_BRASS = "#A8976A"
I_BRASS_LT = "#C2B286"
I_EARTH = "#8A7A66"
I_COAL = "#2E2D31"
I_GREEN = "#5E6E62"
I_GREEN_DK = "#4A584E"
I_ROPE = "#C2AE86"
I_DARK = "#33302E"
I_GRASS = "#7C8A5A"

BAT_X, BAT_Y, MORTAR_TOP = 13.0, -8.0, 9.0
STEMS = (7.0, 13.0, 19.0)
FLY_C = (36.0, 2.0, 13.0)


def _stamp_mill(f):
    f.add(Geo().blob((2, 0, 0), (42, 18, 2.4), p=2.6), I_EARTH, "body", 0, 3)
    f.add(Geo().blob((2, 0, 0), (43, 19, 2.0), p=2.6), I_EARTH, "rubble")
    # the smokestack at the back left: banded brick, a cream cap (smoke point)
    def stack(fallen):
        if fallen:
            return Geo().capsule((-44, -10, 3.0), (-24, -14, 3.4), 3.2), I_BRICK_DK
        return Geo().lathe([(0.01, 0), (4.6, 0), (4.4, 2.0), (3.4, 60.0), (0.01, 60.0)], (-40.0, 12.0, 0.0), None,
                           segs=18), I_BRICK
    f.breakable(stack, 2)
    g = Geo()
    for z in (18.0, 36.0, 54.0):
        rr = 4.4 - z / 60.0 * 1.0
        g.lathe([(rr - 0.1, 0), (rr + 0.4, 0.3), (rr + 0.4, 1.4), (rr - 0.1, 1.7)], (-40.0, 12.0, z), None, segs=18)
    f.add(g, I_BRICK_DK, "body", 0, 1, outline=0.3)
    f.add(Geo().lathe([(3.2, 0), (4.2, 0.4), (4.2, 2.2), (3.2, 2.4)], (-40.0, 12.0, 59.0), None, segs=18), I_IRON_DK,
          "body", 0, 1, finish="metal", outline=0.4)
    # the shed: corrugated walls on a brick footing, a pitched corrugated roof with its gable to the camera
    X0, X1, Y0, Y1, H = -36.0, -2.0, -4.0, 16.0, 24.0
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, 2.2), ((X1 - X0) / 2 + 0.8, (Y1 - Y0) / 2 + 0.8, 2.2), p=5.0),
          I_BRICK, "body", 0, 3)

    def walls(fallen):
        if fallen:
            return None, None
        return Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H / 2 + 3.0), ((X1 - X0) / 2, (Y1 - Y0) / 2, H / 2), p=6.0), \
            I_CORR
    f.breakable(walls, 3)
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, 8.0), ((X1 - X0) / 2 - 1, (Y1 - Y0) / 2 - 1, 5.0), p=5.0),
          I_CORR_DK, "body", 3, 3)
    for k in range(15):           # the corrugation ridges on the front and the lane side
        x = X0 + 1.2 + k * 2.3
        st = 3 if k % 4 else 2
        f.add(Geo().capsule((x, Y0 - 0.4, 4.6), (x, Y0 - 0.4, H + 2.4), 0.55), I_CORR_DK, "body", 0, st - 1,
              outline=0)
    for k in range(8):
        y = Y0 + 1.2 + k * 2.4
        f.add(Geo().capsule((X1 + 0.4, y, 4.6), (X1 + 0.4, y, H + 2.4), 0.55), I_CORR_DK, "body", 0, 2, outline=0)
    g = Geo()                     # rust streaks
    for x, z in ((-30.0, 14.0), (-8.0, 18.0)):
        g.blob((x, Y0 - 0.7, z), (1.2, 0.3, 4.0), p=2.2)
    f.add(g, I_RUST, "body", 0, 2, outline=0)
    # the sliding door (team), its rail; the company board over it (team, a brass rim, a gold nugget device)
    f.add(Geo().blob((-24.0, Y0 - 1.0, 9.6), (6.0, 0.7, 7.0), p=5.0), None, "body", 0, 3, team=True, outline=0.5)
    look.team_part(f.rig, f.group("body", 0, 3), Geo().capsule((-29.6, Y0 - 1.8, 3.4), (-18.4, Y0 - 1.8, 15.6), 0.5)
                   .capsule((-29.6, Y0 - 1.8, 15.6), (-18.4, Y0 - 1.8, 3.4), 0.5), outline=0)
    f.add(Geo().capsule((-32.0, Y0 - 1.6, 17.4), (-12.0, Y0 - 1.6, 17.4), 0.6), I_IRON_DK, "body", 0, 3,
          finish="metal", outline=0.3)
    f.add(Geo().blob((-12.0, Y0 - 0.9, 11.0), (2.6, 0.5, 3.2), p=4.0), I_DARK, "body", 0, 3)

    def board(fallen):
        if fallen:
            return Geo().blob((-6.0, -14.0, 1.4), (7.0, 3.0, 0.8), p=4.0, rot=(0, 0, 15)), None
        return Geo().blob(((X0 + X1) / 2, Y0 - 1.4, H + 0.6), (13.0, 0.8, 2.6), p=5.0), None
    f.breakable(board, 2, outline=0.5)
    f.add(Geo().blob(((X0 + X1) / 2, Y0 - 1.2, H + 0.6), (13.8, 0.6, 3.2), p=5.0), I_BRASS, "body", 0, 1,
          finish="metal", outline=0.4)
    f.add(Geo().blob(((X0 + X1) / 2, Y0 - 2.3, H + 0.6), (1.8, 0.5, 1.6), p=2.4), GOLD, "body", 0, 1, finish="metal",
          outline=0.3)

    def roof(fallen):
        if fallen:
            return None, None
        return Geo().slab([(X0 - 2.6, H + 3.0), ((X0 + X1) / 2, H + 13.0), (X1 + 2.6, H + 3.0), (X1 + 0.6, H + 3.0),
                           ((X0 + X1) / 2, H + 10.4), (X0 - 0.6, H + 3.0)], (Y0 + Y1) / 2, (Y1 - Y0) + 4.0), I_CORR
    f.breakable(roof, 2)
    f.add(Geo().slab([(X0 + 0.4, H + 3.0), ((X0 + X1) / 2, H + 11.0), (X1 - 0.4, H + 3.0)], Y0 - 0.2, 1.4), I_CORR_DK,
          "body", 0, 1)
    # the headframe: a timber A-frame over the shed, braced, its sheave wheel at the top and the rope down
    hx, hy = -14.0, 8.0

    def leg(fallen, s=1):
        if fallen:
            return Geo().capsule((hx - 10 + s * 6, -12, 2.0 + s), (hx + 18 + s * 4, -16, 2.4 + s), 1.6), I_TIMBER_DK
        g = Geo()
        g.capsule((hx + s * 9.0, hy - 7.0, H + 6.0), (hx + s * 1.6, hy, 64.0), 1.5, 1.2)
        g.capsule((hx + s * 9.0, hy + 7.0, H + 6.0), (hx + s * 1.6, hy, 64.0), 1.5, 1.2)
        return g, I_TIMBER
    f.breakable(lambda fl: leg(fl, -1), 1)
    f.breakable(lambda fl: leg(fl, 1), 2)
    g = Geo()
    for z in (40.0, 52.0):
        w = 9.0 * (64.0 - z) / (64.0 - H - 6.0)
        g.capsule((hx - w, hy - 7.0 * w / 9.0, z), (hx + w, hy - 7.0 * w / 9.0, z), 0.8)
        g.capsule((hx - w, hy - 7.0 * w / 9.0, z), (hx + w * 0.6, hy - 7.0 * w / 9.0, z + 10.0), 0.6)
    f.add(g, I_TIMBER_DK, "body", 0, 0, outline=0.4)
    g = Geo()
    g.lathe([(4.6, -0.9), (5.4, -0.9), (5.4, 0.9), (4.6, 0.9)], (hx, hy - 2.0, 63.0), (hx, hy - 1.0, 63.0), segs=28)
    for k in range(6):
        a = math.pi * k / 3
        g.capsule((hx, hy - 2.0, 63.0), (hx + 4.8 * math.cos(a), hy - 2.0, 63.0 + 4.8 * math.sin(a)), 0.45)
    f.add(g, I_IRON, "body", 0, 0, finish="metal", outline=0.4)
    f.add(Geo().capsule((hx + 5.2, hy - 2.0, 63.0), (hx + 5.2, hy - 2.0, H + 12.0), 0.35), I_ROPE, "body", 0, 0,
          outline=0.2)
    f.add(Geo().blob((hx, hy - 3.4, 63.0), (1.6, 1.6, 1.6), p=2.4), None, "body", 0, 0, team=True, outline=0.4)
    # coal heap and a barrel by the shed, grass
    f.add(Geo().blob((-42.0, -6.0, 0.0), (5.0, 4.0, 4.4), p=1.8), I_COAL, "body", 0, 3, outline=0.4)
    f.add(Geo().lathe([(0.01, 0), (3.0, 0), (3.4, 3.0), (3.0, 6.0), (0.01, 6.0)], (-2.0, -15.0, 0.0), None, segs=18),
          I_RUST, "body", 0, 3, outline=0.5)
    g = Geo()
    for k, (x, y) in enumerate(((-32, -16), (28, -16), (44, 8), (-46, 6))):
        for j in range(3):
            a_ = math.radians(-30 + 30 * j)
            g.capsule((x + j * 1.4, y, 1.2), (x + j * 1.4 + 2.2 * math.sin(a_), y - 0.6, 5.0 + j % 2), 0.8, 0.45)
    f.add(g, I_GRASS, "body", 0, 3, outline=0.4)
    # rubble
    g = Geo()
    for k in range(8):
        g.blob((-36 + k * 7.0, -4 + (k % 3) * 5, 2.0), (4.0, 3.0, 1.0), p=3.0, rot=(0, 15 * (k % 3) - 15, 20 * k))
    f.add(g, I_CORR, "rubble")
    f.add(Geo().capsule((-30, 6, 2.0), (2, -4, 2.4), 1.6), I_TIMBER_DK, "rubble")
    f.add(Geo().blob((-10, -12, 1.4), (5, 3, 0.8), p=3.0), None, "rubble", team=True)
    f.add(Geo().blob((14, -8, 3.0), (10, 6, 3.0), p=3.0), I_IRON_DK, "rubble")
    scaffold(f, -44, 44, -16, 18, 56, wood=I_TIMBER, rope=I_ROPE, levels=3)

    # -- the stamp battery (work layer): iron frame, guide beams, the camshaft and mortar box stand; three stems with
    # their heads ride their own pivots ("stem0..2")
    bx, by = BAT_X, BAT_Y
    g = Geo()
    box(g, (bx, by, MORTAR_TOP / 2 + 0.6), (10.6, 4.4, MORTAR_TOP / 2), p=4.0)
    f.add(g, I_IRON_DK, "work", 0, WORK_FRAMES - 1, finish="metal")
    f.add(Geo().blob((bx, by - 4.4, 4.2), (8.0, 0.4, 1.8), p=4.0), I_DARK, "work", 0, WORK_FRAMES - 1, outline=0)
    g = Geo()
    for x in (bx - 11.0, bx + 11.0):
        box(g, (x, by, 22.0), (1.8, 2.6, 22.0), p=4.0)
    f.add(g, I_TIMBER, "work", 0, WORK_FRAMES - 1)
    g = Geo()
    for z in (24.0, 38.0):
        box(g, (bx, by, z), (12.6, 2.8, 1.6), p=4.0)
    f.add(g, I_TIMBER_DK, "work", 0, WORK_FRAMES - 1)
    f.add(Geo().capsule((bx - 13.0, by - 1.4, 43.0), (bx + 14.0, by - 1.4, 43.0), 1.3), I_IRON, "work", 0,
          WORK_FRAMES - 1, finish="metal", outline=0.4)
    g = Geo()
    for k, x in enumerate(STEMS):
        g.blob((x + 1.6, by - 3.4, 43.0 + (k - 1) * 0.6), (1.2, 0.8, 2.0), p=3.0, rot=(0, 30 * k, 0))
    f.add(g, I_STEEL, "work", 0, WORK_FRAMES - 1, finish="metal", outline=0.3)
    f.add(Geo().lathe([(0.01, -1.0), (4.0, -1.0), (4.0, 1.0), (0.01, 1.0)], (bx + 14.6, by - 1.4, 43.0),
                      (bx + 15.6, by - 1.4, 43.0), segs=20), I_BRASS_LT, "work", 0, WORK_FRAMES - 1, finish="metal",
          outline=0.4)
    f.add(Geo().blob((bx, by - 3.0, 31.0), (6.0, 0.6, 2.0), p=4.0), None, "work", 0, WORK_FRAMES - 1, team=True,
          outline=0.4)
    for k, x in enumerate(STEMS):
        name = f"stem{k}"
        f.pivot("work", name, (x, by - 1.4, 20.0))
        f.on(name, Geo().capsule((x, by - 1.4, MORTAR_TOP + 6.0), (x, by - 1.4, 46.0), 0.8), I_STEEL, finish="metal",
             outline=0.35)
        f.on(name, Geo().lathe([(0.01, 0), (2.2, 0), (2.4, 0.6), (2.4, 5.0), (1.6, 6.0), (0.01, 6.0)],
                               (x, by - 1.4, MORTAR_TOP), None, segs=16), I_IRON, finish="metal", outline=0.45)
        f.on(name, Geo().blob((x, by - 1.4, 40.0), (1.8, 1.8, 1.2), p=3.0), I_IRON_DK, finish="metal", outline=0.3)
    f.add(coin_face(Geo(), bx + 9.0, by - 5.0, MORTAR_TOP + 0.4, r=1.6, t=0.5, tilt=(10, 0, 0)), GOLD, "work", 0,
          WORK_FRAMES - 1, finish="metal", outline=0.3)

    # -- the idle loop: the steam engine's flywheel turning (six spokes, 60 degrees a loop) behind the battery, and a
    # puff off its exhaust
    fx, fy, fz = FLY_C
    f.add(Geo().blob((fx + 9.0, fy + 8.0, 5.0), (4.0, 4.0, 5.0), p=5.0), I_GREEN, "idle", 0, IDLE_FRAMES - 1)
    f.add(Geo().lathe([(0.01, 0), (2.2, 0), (2.0, 8.0), (2.6, 8.6), (0.01, 9.0)], (fx + 9.0, fy + 8.0, 10.0), None,
                      segs=14), I_GREEN_DK, "idle", 0, IDLE_FRAMES - 1, outline=0.4)
    wp = f.pivot("idle", "fly", FLY_C)
    f.on(wp, Geo().lathe([(9.0, -1.8), (11.0, -1.8), (11.0, 1.8), (9.0, 1.8)], (fx, fy, fz), (fx, fy + 1.0, fz),
                         segs=36), I_IRON, finish="metal", outline=0.5)
    g = Geo()
    for k in range(6):
        a = math.pi * k / 3
        g.capsule((fx, fy - 0.6, fz), (fx + 9.4 * math.cos(a), fy - 0.6, fz + 9.4 * math.sin(a)), 0.9, 0.7)
    f.on(wp, g, I_IRON_LT, finish="metal", outline=0.3)
    f.on(wp, Geo().blob((fx + 10.0, fy - 2.0, fz), (1.0, 0.6, 1.0), p=3.0), I_RUST, outline=0.3)
    f.on(wp, Geo().sphere((fx, fy - 2.2, fz), 2.0, cuts=2), I_BRASS, finish="metal", outline=0.4)
    for i in range(IDLE_FRAMES):
        t = i / IDLE_FRAMES
        f.add(Geo().blob((fx + 9.0 + t * 2.0, fy + 8.0, 20.0 + t * 6.0), (1.4 + t * 2.0, 1.2 + t * 1.6, 1.2 + t * 1.6),
                         p=2.0), "#E8E6E0", "idle", i, i, outline=0.3)

    # -- the heap: gold-bearing ore in a mine tub on a stub of rail (front left)
    tx, ty = -24.0, -15.0
    g = Geo()
    for dy in (-2.6, 2.6):
        g.capsule((tx - 10.0, ty + dy, 0.8), (tx + 10.0, ty + dy, 0.8), 0.5)
    f.add(g, I_STEEL, "heap", 0, HEAP_FRAMES - 1, finish="metal", outline=0.3)
    g = Geo()
    for k in range(4):
        box(g, (tx - 7.5 + k * 5.0, ty, 0.4), (0.9, 4.2, 0.4), p=3.0)
    f.add(g, I_TIMBER_DK, "heap", 0, HEAP_FRAMES - 1, outline=0.3)
    f.add(Geo().blob((tx, ty, 6.6), (6.4, 3.6, 3.8), p=4.0, taper=(0.8, 1.0)), I_RUST, "heap", 0, HEAP_FRAMES - 1)
    g = Geo()
    g.blob((tx, ty - 3.7, 7.0), (6.4, 0.3, 0.5), p=4.0)
    g.blob((tx, ty - 3.7, 4.4), (5.6, 0.3, 0.5), p=4.0)
    f.add(g, I_IRON_DK, "heap", 0, HEAP_FRAMES - 1, finish="metal", outline=0)
    g = Geo()
    for dx in (-3.6, 3.6):
        g.lathe([(0.01, -0.5), (1.8, -0.5), (1.8, 0.5), (0.01, 0.5)], (tx + dx, ty - 4.0, 2.2), (tx + dx, ty - 5.0, 2.2),
                segs=14)
    f.add(g, I_IRON_DK, "heap", 0, HEAP_FRAMES - 1, finish="metal", outline=0.4)
    heap_nuggets(f, tx, ty, [0, 5, 10, 15, 22], spread=(5.4, 2.6), z0=9.6, seed=7, r=(1.2, 2.0))

    # -- the shutter: a tarpaulin over the battery, roped to its frame
    f.add(Geo().blob((bx, by - 1.0, 24.0), (13.0, 6.4, 20.0), p=2.8, taper=(1.0, 0.85)), I_GREEN_DK, "shutter", 0, 0)
    g = Geo()
    for z in (12.0, 30.0):
        g.capsule((bx - 12.6, by - 7.2, z), (bx + 12.6, by - 7.2, z + 1.0), 0.7)
    f.add(g, I_ROPE, "shutter", 0, 0, outline=0.3)


def _stamp_work():
    # rest (the heads just lifted), the cams lift them in turn, all three drop
    lift = [(2.0, 1.0, 1.5), (5.0, 3.0, 4.0), (8.0, 6.0, 7.0), (10.0, 9.0, 10.0), (0.0, 0.0, 0.0)]
    return [{f"stem{k}": {"z": v[k]} for k in range(3)} for v in lift]


STAMP_MILL = make_mint(
    "stamp_mill", "Stamp Mill", "industrial", _stamp_mill, canvas=(300, 250), feet=(150, 216), height=88,
    hit=(0, 30), material="metal", foot=30.0, work_poses=_stamp_work(), idle_front=False,
    idle_pose=lambda i: {"fly": {"r": -10.0 * i}}, coin=(BAT_X, BAT_Y - 4.0, MORTAR_TOP + 3.0),
    smoke=[(-40.0, 12.0, 62.0)], yaw=-22.0)
SM_KINDS = {I_IRON: "iron", I_IRON_LT: "iron", I_IRON_DK: "iron", I_STEEL: "iron", I_CORR: "iron", I_CORR_DK: "iron",
            I_RUST: "iron", I_BRICK: "ceramic", I_BRICK_DK: "ceramic", I_CREAM: "stone", I_TIMBER: "wood",
            I_TIMBER_DK: "wood", I_BRASS: "bronze", I_BRASS_LT: "bronze", I_EARTH: "leather", I_COAL: "stone",
            I_GREEN: "iron", I_GREEN_DK: "iron", I_ROPE: "leather", I_DARK: "stone", I_GRASS: "fur",
            "#E8E6E0": "cloth", GOLD: "gold", NUGGET: "gold", "team": "cloth"}
LW.opt_in(STAMP_MILL, SM_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Modern: the Bank Vault
# A squat concrete bank with a stepped parapet and two square pillars; its round steel vault door is set in the front,
# and the door's wheel spins on every payout. The team flag flies on the roof (flag clip); a security camera on the
# corner pans (idle). Bullion stacks on a steel vault trolley.
V_CONC = "#A6A39A"
V_CONC_LT = "#BAB7AE"
V_CONC_DK = "#86837B"
V_STEEL = "#A9B0B7"
V_STEEL_LT = "#C8CFD6"
V_STEEL_DK = "#6E757D"
V_GUN = "#4A4E54"
V_GUN_DK = "#35383D"
V_BRASS = "#B8A570"
V_BRASS_HI = "#D6C78E"
V_CREAM = "#E8E0CC"
V_EARTH = "#8C7D68"
V_DARK = "#2E3034"
V_GLASS = "#8FA8B4"
V_LAMP = "#F6EFC8"
V_KHAKI = "#B9AC88"
V_GRASS = "#7C8A5A"
V_RED = "#8A5A52"

VAULT_C = (-12.0, -6.6, 15.0)
CAM_C = (8.0, -7.0, 30.0)


def _bank_vault(f):
    f.add(Geo().blob((0, 0, 0), (42, 18, 2.4), p=2.6), V_EARTH, "body", 0, 3)
    f.add(Geo().blob((0, 0, 0), (43, 19, 2.0), p=2.6), V_EARTH, "rubble")
    # the steps and plinth
    X0, X1, Y0, Y1, H = -38.0, 6.0, -4.0, 16.0, 32.0
    for k in range(3):
        f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2 - 1.0 - k * 1.4, 1.0 + k * 1.6),
                         ((X1 - X0) / 2 + 3.0 - k * 1.0, (Y1 - Y0) / 2 + 3.0 - k * 0.8, 1.0), p=6.0),
              V_CONC_LT if k % 2 else V_CONC, "body", 0, 3)
    # the block, banded
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H / 2 + 4.0), ((X1 - X0) / 2, (Y1 - Y0) / 2, H / 2), p=6.0),
          V_CONC, "body", 0, 3)
    for z in (12.0, 22.0):
        f.add(Geo().blob(((X0 + X1) / 2, Y0 - 0.2, z), ((X1 - X0) / 2 + 0.4, 0.5, 0.4), p=4.0)
              .blob((X1 + 0.2, (Y0 + Y1) / 2, z), (0.5, (Y1 - Y0) / 2 + 0.4, 0.4), p=4.0), V_CONC_DK, "body", 0, 2,
              outline=0)
    # the cornice and stepped parapet (they crack and fall first)
    f.add(Geo().blob(((X0 + X1) / 2, (Y0 + Y1) / 2, H + 4.6), ((X1 - X0) / 2 + 1.6, (Y1 - Y0) / 2 + 1.6, 1.6), p=6.0),
          V_CONC_LT, "body", 0, 2)
    def pediment(fallen):
        if fallen:
            g = Geo()
            rock(g, (8, -14, 2.6), (6.0, 3.4, 2.4), seed=301, jag=0.08, p=4.0)
            return g, V_CONC_LT
        return Geo().slab([(-33.0, H + 6.0), (-12.0, H + 16.0), (9.0, H + 6.0)], Y0 - 3.0, 6.0), V_CONC_LT
    f.breakable(pediment, 2)
    f.add(Geo().slab([(-29.0, H + 6.8), (-12.0, H + 14.2), (5.0, H + 6.8)], Y0 - 6.2, 0.6), V_CONC_DK, "body", 0, 1,
          outline=0)
    f.add(Geo().blob((-12.0, Y0 - 3.0, H + 5.4), (21.6, 3.8, 1.2), p=6.0), V_CONC, "body", 0, 2)
    f.add(Geo().blob(((X0 + X1) / 2, Y0 - 0.4, H + 1.8), ((X1 - X0) / 2 + 0.6, 0.6, 1.0), p=5.0), None, "body", 0, 1,
          team=True, outline=0.4)
    # the gilt device over the vault on the parapet: a gold ingot in a ring
    f.add(Geo().lathe([(2.6, -0.4), (3.4, -0.4), (3.4, 0.4), (2.6, 0.4)], (-12.0, Y0 - 6.4, H + 9.6),
                      (-12.0, Y0 - 7.4, H + 9.6), segs=24), V_BRASS_HI, "body", 0, 1, finish="metal", outline=0.3)
    f.add(Geo().blob((-12.0, Y0 - 6.8, H + 9.6), (1.6, 0.5, 0.9), p=4.0, taper=(1.0, 0.7)), GOLD, "body", 0, 1,
          finish="metal", outline=0.3)
    # the two square pillars and their lintel, framing the vault
    for x, st in ((-27.0, 3), (3.0, 2)):
        def pillar(fallen, x=x):
            if fallen:
                return Geo().blob((x + 10, -14, 3.0), (11.0, 3.2, 3.0), p=5.0, rot=(0, 0, 10)), V_CONC_LT
            g = Geo().lathe([(0.01, 0), (2.8, 0), (2.6, 1.0), (2.3, 24.0), (2.6, 25.0), (0.01, 25.0)],
                            (x, Y0 - 3.0, 5.6), None, segs=20)
            return g, V_CONC_LT
        f.breakable(pillar, st)
        f.add(Geo().blob((x, Y0 - 3.0, 4.6), (3.8, 3.4, 1.0), p=6.0), V_CONC_DK, "body", 0, st - 1)
        f.add(Geo().blob((x, Y0 - 3.0, 31.2), (3.6, 3.4, 0.9), p=6.0), V_CONC_DK, "body", 0, st - 1)
    f.add(Geo().blob((-12.0, Y0 - 3.0, 33.0), (19.0, 3.4, 1.6), p=6.0), V_CONC_LT, "body", 0, 2)
    # the vault: a deep round frame in the wall and the great steel door, its bolts and hinge
    vx, vy, vz = VAULT_C
    f.add(Geo().lathe([(0.01, 0), (12.6, 0), (12.6, 1.6), (0.01, 1.6)], (vx, vy + 2.4, vz), (vx, vy + 1.4, vz), segs=40),
          V_DARK, "body", 0, 3, outline=0.5)
    f.add(Geo().lathe([(10.4, -1.2), (12.8, -1.2), (12.8, 1.2), (10.4, 1.2)], (vx, vy + 1.2, vz), (vx, vy + 0.2, vz),
                      segs=40), V_STEEL_DK, "body", 0, 3, finish="metal", outline=0.5)
    f.add(Geo().lathe([(0.01, 0), (9.6, 0), (10.2, 0.8), (10.2, 2.2), (9.4, 3.0), (0.01, 3.0)], (vx, vy + 1.4, vz),
                      (vx, vy, vz), segs=40), V_STEEL, "body", 0, 3, finish="metal", outline=0.5)
    g = Geo()
    for k in range(12):
        a = 2 * math.pi * k / 12
        g.sphere((vx + 8.4 * math.cos(a), vy - 1.8, vz + 8.4 * math.sin(a)), 0.7, cuts=2)
    f.add(g, V_STEEL_LT, "body", 0, 3, finish="metal", outline=0.3)
    f.add(Geo().lathe([(0.01, 0), (4.2, 0), (4.4, 0.6), (0.01, 0.8)], (vx, vy - 1.6, vz), (vx, vy - 2.4, vz),
                      segs=28), V_STEEL_DK, "body", 0, 3, finish="metal", outline=0.4)
    g = Geo()
    for z in (vz - 6.0, vz + 6.0):
        g.blob((vx + 11.6, vy - 0.8, z), (1.6, 1.6, 2.6), p=4.0)
    f.add(g, V_GUN, "body", 0, 3, finish="metal", outline=0.4)
    f.add(Geo().blob((vx - 1.0, vy - 1.8, vz + 5.0), (2.0, 0.4, 0.9), p=3.0), V_BRASS_HI, "body", 0, 3,
          finish="metal", outline=0.3)
    # vertical team banners on the facade either side of the pillars; brass lamps on the pillars
    f.add(Geo().slab([(-36.0, 30.0), (-31.0, 30.0), (-31.0, 12.0), (-33.5, 14.4), (-36.0, 12.0)], Y0 - 0.8, 0.8), None,
          "body", 0, 2, team=True, outline=0.45)
    f.add(Geo().capsule((-36.6, Y0 - 1.2, 30.4), (-30.4, Y0 - 1.2, 30.4), 0.5), V_BRASS, "body", 0, 2, finish="metal",
          outline=0.3)
    f.add(Geo().blob((-33.5, Y0 - 1.4, 22.0), (1.2, 0.4, 1.2), p=2.4, rot=(0, 45, 0)), V_CREAM, "body", 0, 2,
          outline=0.2)
    g = Geo()
    for x in (-27.0, 3.0):
        g.lathe([(0.01, 0), (1.3, 0.2), (1.5, 2.0), (1.0, 3.0), (0.01, 3.2)], (x, Y0 - 6.2, 22.0), None, segs=14)
    f.add(g, None, "body", 0, 2, glow=V_LAMP, outline=0.35)
    g = Geo()
    for x in (-27.0, 3.0):
        g.capsule((x, Y0 - 5.6, 21.6), (x, Y0 - 6.4, 21.6), 0.6)
    f.add(g, V_BRASS, "body", 0, 2, finish="metal", outline=0.3)
    # a side window with bars on the lane face, roof vents
    f.add(Geo().blob((X1 + 0.4, 6.0, 20.0), (0.6, 3.0, 4.0), p=4.0), V_GLASS, "body", 0, 2, outline=0.4)
    g = Geo()
    for y in (4.0, 6.0, 8.0):
        g.capsule((X1 + 1.0, y, 16.2), (X1 + 1.0, y, 23.8), 0.3)
    f.add(g, V_GUN, "body", 0, 2, finish="metal", outline=0)
    f.add(Geo().blob((-4.0, 10.0, H + 7.4), (2.4, 2.4, 2.0), p=4.0), V_STEEL_DK, "body", 0, 1, finish="metal")
    # a sandbag-free kerb, a planter and grass
    f.add(Geo().blob((18.0, 8.0, 2.0), (4.0, 3.0, 2.0), p=5.0), V_CONC_DK, "body", 0, 3, outline=0.4)
    f.add(Geo().blob((18.0, 8.0, 5.2), (3.6, 2.6, 2.2), p=2.0), "#6E8A4E", "body", 0, 3, outline=0.4)
    g = Geo()
    for k, (x, y) in enumerate(((-42, -10), (40, 6), (14, -17), (-44, 10))):
        for j in range(3):
            a_ = math.radians(-30 + 30 * j)
            g.capsule((x + j * 1.4, y, 1.2), (x + j * 1.4 + 2.2 * math.sin(a_), y - 0.6, 5.0 + j % 2), 0.8, 0.45)
    f.add(g, V_GRASS, "body", 0, 3, outline=0.4)
    # rubble: concrete slabs with rebar, the vault door lying on its back
    g = Geo()
    for k in range(8):
        rock(g, (-36 + k * 7.2, -4 + (k % 3) * 5, 2.6), (4.2, 3.2, 2.6), seed=320 + k, jag=0.07, p=4.2)
    f.add(g, V_CONC, "rubble")
    g = Geo()
    for k in range(4):
        g.capsule((-30 + k * 12, -2, 3.0), (-26 + k * 12, -8, 7.0), 0.4)
    f.add(g, V_GUN, "rubble", outline=0.3)
    f.add(Geo().lathe([(0.01, 0), (9.6, 0), (10.0, 1.6), (0.01, 2.0)], (-10, -10, 0.8), None, segs=32), V_STEEL,
          "rubble", finish="metal")
    f.add(Geo().blob((14, -10, 1.4), (5, 3, 0.8), p=3.0), None, "rubble", team=True)
    scaffold(f, -42, 10, -16, 18, 48, wood=V_STEEL_DK, rope=V_KHAKI, levels=3)

    # -- the work part: the vault door's wheel, five spokes with brass knobs, spinning about its hub
    wheel = f.pivot("work", "wheel", (vx, vy - 3.0, vz))
    f.on(wheel, Geo().lathe([(0.01, 0), (2.0, 0), (2.2, 1.6), (0.01, 2.4)], (vx, vy - 2.0, vz), (vx, vy - 4.4, vz),
                            segs=20), V_STEEL_LT, finish="metal", outline=0.4)
    g = Geo()
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3
        g.capsule((vx, vy - 3.6, vz), (vx + 6.6 * math.cos(a), vy - 3.6, vz + 6.6 * math.sin(a)), 0.75)
    f.on(wheel, g, V_STEEL_LT, finish="metal", outline=0.4)
    g = Geo()
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3
        g.sphere((vx + 7.2 * math.cos(a), vy - 3.6, vz + 7.2 * math.sin(a)), 1.2, cuts=2)
    f.on(wheel, g, V_BRASS_HI, finish="metal", outline=0.4)

    # -- the idle loop: the security camera on its corner bracket panning across the yard and back
    cx, cy, cz = CAM_C
    f.add(Geo().capsule((X1 - 0.6, cy + 2.0, cz + 2.0), (cx, cy, cz + 2.0), 0.6)
          .blob((X1 - 0.4, cy + 2.0, cz + 2.0), (0.6, 1.4, 1.6), p=4.0), V_GUN, "idle", 0, IDLE_FRAMES - 1,
          finish="metal", outline=0.35)
    cam = f.pivot("idle", "cam", (cx, cy, cz + 2.0))
    f.on(cam, Geo().blob((cx + 2.0, cy - 0.6, cz + 0.6), (3.2, 1.6, 1.4), p=4.0, rot=(0, -12, 0)), V_CREAM, outline=0.4)
    f.on(cam, Geo().lathe([(0.01, 0), (1.0, 0), (1.0, 0.8), (0.01, 0.8)], (cx + 5.2, cy - 0.6, cz),
                          (cx + 6.2, cy - 0.6, cz - 0.2), segs=14), V_DARK, outline=0.3)
    f.on(cam, Geo().sphere((cx + 3.0, cy - 2.2, cz + 1.4), 0.4, cuts=1), None, glow="#F2A65A", outline=0)

    # -- the heap: bullion stacked on a steel vault trolley (front right)
    tx, ty = 26.0, -12.0
    g = Geo()
    box(g, (tx, ty, 4.8), (8.0, 4.4, 0.7), p=5.0)
    f.add(g, V_STEEL, "heap", 0, HEAP_FRAMES - 1, finish="metal")
    g = Geo()
    for dx in (-7.0, 7.0):
        g.capsule((tx + dx, ty - 3.8, 1.6), (tx + dx, ty - 3.8, 4.4), 0.5)
        g.capsule((tx + dx, ty + 3.8, 1.6), (tx + dx, ty + 3.8, 4.4), 0.5)
    g.capsule((tx + 8.0, ty - 3.6, 5.0), (tx + 10.4, ty - 3.6, 12.0), 0.6)
    g.capsule((tx + 10.4, ty - 4.0, 12.0), (tx + 10.4, ty + 4.0, 12.0), 0.7)
    f.add(g, V_STEEL_DK, "heap", 0, HEAP_FRAMES - 1, finish="metal", outline=0.35)
    g = Geo()
    for dx in (-6.6, 6.6):
        g.lathe([(0.01, -0.5), (1.4, -0.5), (1.4, 0.5), (0.01, 0.5)], (tx + dx, ty - 4.0, 1.4), (tx + dx, ty - 5.0, 1.4),
                segs=12)
    f.add(g, V_DARK, "heap", 0, HEAP_FRAMES - 1, outline=0.3)
    bars = []
    for layer in range(4):
        n = 4 - layer
        for k in range(n):
            bars.append((tx - (n - 1) * 1.8 + k * 3.6, ty, 6.5 + layer * 1.7))
    counts = [0, 3, 6, 8, 10]
    for i in range(1, HEAP_FRAMES):
        g = Geo()
        for c in bars[:counts[i]]:
            g.blob(c, (1.6, 3.2, 0.8), p=4.0, taper=(1.0, 0.78))
        f.add(g, GOLD, "heap", i, i, finish="metal", outline=0.4)

    # -- the shutter: a steel roller shutter down over the vault, between the pillars
    f.add(Geo().blob((vx, VAULT_C[1] - 4.6, 15.0), (12.4, 0.8, 14.4), p=6.0), V_STEEL_DK, "shutter", 0, 0,
          finish="metal")
    g = Geo()
    for k in range(9):
        z = 2.0 + k * 3.2
        g.capsule((vx - 12.0, VAULT_C[1] - 5.6, z), (vx + 12.0, VAULT_C[1] - 5.6, z), 0.35)
    f.add(g, V_GUN, "shutter", 0, 0, outline=0)


def _vault_work():
    a = [0.0, -24.0, -48.0, -72.0, -150.0]
    return [{"wheel": {"r": v}} for v in a]


def _cam_idle(i):
    return {"cam": {"rz": (-18.0, -10.0, 4.0, 18.0, 10.0, -4.0)[i]}}


BANK_VAULT = make_mint(
    "bank_vault", "Bank Vault", "modern", _bank_vault, canvas=(300, 250), feet=(150, 216), height=88, hit=(0, 30),
    material="stone", foot=30.0, work_poses=_vault_work(), idle_pose=_cam_idle, idle_ms=220,
    coin=(VAULT_C[0], VAULT_C[1] - 5.0, VAULT_C[2]), flag=(-30.0, 10.0, 36.0, 22.0), flag_len=16.0, flag_width=8.0,
    pole_fill=V_STEEL_DK, tip_fill=V_BRASS_HI, yaw=-22.0)
BV_KINDS = {V_CONC: "stone", V_CONC_LT: "stone", V_CONC_DK: "stone", V_STEEL: "iron", V_STEEL_LT: "iron",
            V_STEEL_DK: "iron", V_GUN: "iron", V_GUN_DK: "iron", V_BRASS: "bronze", V_BRASS_HI: "bronze",
            V_CREAM: "polymer", V_EARTH: "leather", V_DARK: "stone", V_GLASS: "glass", V_KHAKI: "leather",
            V_GRASS: "fur", "#6E8A4E": "fur", GOLD: "gold", "team": "cloth"}
LW.opt_in(BANK_VAULT, BV_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Future: the Gold Printer
# A glossy white printer pod on a charcoal plinth with a team band, and on its lane side a print bay: the gantry's
# nozzle crosses the bed while it prints, then the tray shoots out with a fresh gold chip on every payout. A mint scan
# ring rides up and down the pod (idle). The printed hex chips stack in a dispenser rack.
F_WHITE = "#E9EDF2"
F_WHITE_DK = "#C9D0D9"
F_TRIM = "#A9B1BD"
F_CHAR = "#2E323C"
F_CHAR_LT = "#444A57"
F_GUN = "#3A3F4A"
F_VISOR = "#1B1E25"
F_MINT = "#3AF0B4"
F_MINT_CORE = "#D6FFF1"
F_HOLO = "#9FF5D8"
F_EARTH = "#8C8A86"
F_PAD = "#6E7380"

POD_C = (-16.0, 4.0)
BAY_X0, BAY_X1, BAY_Y, BAY_TOP = 2.0, 24.0, -4.0, 16.0


def _hex_pts(cx, cz, r, rot=0.0):
    return [(cx + r * math.cos(math.radians(rot + 60 * k)), cz + r * math.sin(math.radians(rot + 60 * k)))
            for k in range(6)]


def _gold_printer(f):
    f.add(Geo().blob((0, 0, 0), (42, 18, 2.2), p=2.6), F_EARTH, "body", 0, 3)
    f.add(Geo().blob((0, 0, 0), (43, 19, 2.0), p=2.6), F_EARTH, "rubble")
    # a hex landing pad under it all
    f.add(Geo().lathe([(0.01, 0), (24.0, 0), (24.0, 1.4), (0.01, 1.4)], (-8.0, 2.0, 1.4), None, segs=6,
                      squash=(1.4, 0.8)), F_PAD, "body", 0, 3, outline=0.4)
    # the pod: a charcoal plinth, a white shell with a domed top, a team band, a visor slot glowing mint
    px, py = POD_C
    f.add(Geo().lathe([(0.01, 0), (15.6, 0), (16.0, 1.0), (15.0, 5.0), (0.01, 5.0)], (px, py, 2.0), None, segs=32),
          F_CHAR, "body", 0, 3)

    def shell(fallen):
        if fallen:
            return None, None
        return Geo().lathe([(0.01, 0), (14.4, 0), (15.0, 4.0), (15.0, 26.0), (13.8, 34.0), (10.0, 40.0), (5.0, 43.0),
                            (0.01, 43.6)], (px, py, 6.0), None, segs=36), F_WHITE
    f.breakable(shell, 2)
    f.add(Geo().lathe([(0.01, 0), (14.0, 0), (14.0, 20.0), (9.0, 24.0), (0.01, 24.0)], (px, py, 6.0), None, segs=32),
          F_WHITE_DK, "body", 2, 3)
    f.add(Geo().lathe([(15.1, 0), (15.5, 0.4), (15.5, 4.2), (15.1, 4.6)], (px, py, 26.0), None, segs=36), None, "body",
          0, 1, team=True, outline=0.5)
    f.add(Geo().slab(_hex_pts(px - 2.0, 28.3, 1.8, 30.0), py - 15.6, 0.6), F_WHITE, "body", 0, 1, outline=0.3)
    f.add(Geo().blob((px - 2.0, py - 14.2, 16.0), (7.0, 1.6, 3.0), p=4.0, rot=(0, 0, 10)), F_VISOR, "body", 0, 2,
          outline=0.5)
    f.add(Geo().blob((px - 2.0, py - 15.2, 16.0), (5.6, 0.6, 1.0), p=3.0, rot=(0, 0, 10)), None, "body", 0, 2,
          glow=F_MINT, outline=0)
    g = Geo()                 # panel seams
    for z in (10.0, 22.0):
        g.lathe([(15.05, 0), (15.25, 0.15), (15.05, 0.3)], (px, py, z), None, segs=36)
    f.add(g, F_TRIM, "body", 0, 1, outline=0)
    f.add(Geo().capsule((px + 4.0, py + 2.0, 48.0), (px + 4.0, py + 2.0, 56.0), 0.6)
          .sphere((px + 4.0, py + 2.0, 56.6), 1.2, cuts=2), F_TRIM, "body", 0, 0, finish="metal", outline=0.35)
    f.add(Geo().sphere((px + 4.0, py + 2.0, 56.6), 0.8, cuts=2), None, "body", 0, 0, glow=F_MINT, outline=0)
    # the print bay on the lane side: a white housing, a dark bed recess, the gantry rails
    bx0, bx1, by = BAY_X0, BAY_X1, BAY_Y

    def bay(fallen):
        if fallen:
            g = Geo()
            g.blob((14.0, -10.0, 2.6), (9.0, 6.0, 2.6), p=5.0, rot=(0, 0, 12))
            return g, F_WHITE_DK
        return Geo().blob(((bx0 + bx1) / 2, by + 6.0, 9.0), ((bx1 - bx0) / 2, 9.0, 8.0), p=6.0), F_WHITE
    f.breakable(bay, 3)
    f.add(Geo().blob(((bx0 + bx1) / 2 + 1.0, by - 3.2, 8.4), ((bx1 - bx0) / 2 - 3.0, 0.8, 4.6), p=5.0), F_VISOR,
          "body", 0, 2)
    f.add(Geo().blob((bx1 + 0.4, by + 2.0, 7.0), (0.8, 6.4, 3.0), p=5.0), F_VISOR, "body", 0, 2)
    f.add(Geo().blob((bx1 + 0.8, by + 9.0, 13.0), (0.6, 2.6, 2.6), p=4.0), None, "body", 0, 2, team=True,
          outline=0.4)
    f.add(Geo().lathe([(0.01, 0), (1.5, 0), (1.5, 0.4), (0.01, 0.4)], (bx1 + 1.3, by + 9.0, 13.0),
                      (bx1 + 2.3, by + 9.0, 13.0), segs=6), F_WHITE, "body", 0, 2, outline=0.2)
    f.add(Geo().blob(((bx0 + bx1) / 2, by + 6.0, BAY_TOP + 1.2), ((bx1 - bx0) / 2 + 0.6, 9.6, 1.0), p=6.0), F_CHAR_LT,
          "body", 0, 2)
    g = Geo()                 # warning chevrons on the bay lip
    for k in range(4):
        x = bx0 + 3.0 + k * 4.4
        g.slab([(x, 2.4), (x + 1.6, 2.4), (x + 3.0, 4.4), (x + 1.4, 4.4)], by - 3.2, 0.4)
    f.add(g, F_CHAR, "body", 0, 2, outline=0)
    # power conduits from pod to bay, a charging post, a cargo crate
    f.add(Geo().capsule((px + 14.0, py - 2.0, 4.0), (bx0 + 1.0, by + 4.0, 4.0), 1.3), F_GUN, "body", 0, 3,
          outline=0.4)
    f.add(Geo().blob((-40.0, -8.0, 4.0), (3.6, 3.6, 4.0), p=6.0), F_WHITE_DK, "body", 0, 3, outline=0.45)
    f.add(Geo().blob((-40.0, -11.8, 5.0), (2.4, 0.3, 0.6), p=3.0), None, "body", 0, 3, team=True, outline=0.2)
    # rubble
    g = Geo()
    for k in range(8):
        g.blob((-36 + k * 7.0, -4 + (k % 3) * 5, 2.4), (4.0, 3.0, 1.6), p=3.0, rot=(0, 20 * (k % 3) - 20, 25 * k))
    f.add(g, F_WHITE, "rubble")
    f.add(Geo().blob((-14, 6, 2.4), (10, 8, 2.4), p=4.0), F_CHAR, "rubble")
    f.add(Geo().blob((4, -12, 1.2), (5, 3, 0.6), p=3.0), None, "rubble", team=True)
    g = Geo()
    for k in range(5):
        g.sphere((-24 + k * 9, -10 + (k % 2) * 6, 1.4), 0.7, cuts=1)
    f.add(g, None, "rubble", glow=F_MINT, outline=0)
    scaffold(f, -36, 28, -14, 18, 50, wood=F_TRIM, rope=F_CHAR_LT, levels=3)

    # -- the work part: the gantry nozzle crossing the bed ("nozzle") and the tray with its chip ("tray")
    noz = f.pivot("work", "nozzle", (bx0 + 6.0, by - 2.0, 14.0))
    f.add(Geo().capsule((bx0 + 1.0, by - 3.6, 14.6), (bx1 - 1.0, by - 3.6, 14.6), 0.7), F_TRIM, "work", 0,
          WORK_FRAMES - 1, finish="metal", outline=0.35)
    f.on(noz, Geo().blob((bx0 + 6.0, by - 3.6, 13.6), (1.8, 1.4, 1.8), p=4.0), F_WHITE_DK, outline=0.35)
    f.on(noz, Geo().capsule((bx0 + 6.0, by - 3.6, 11.8), (bx0 + 6.0, by - 3.6, 10.2), 0.6, 0.2), F_CHAR, outline=0.3)
    f.on(noz, Geo().sphere((bx0 + 6.0, by - 3.6, 9.6), 0.55, cuts=1), None, glow=F_MINT_CORE, outline=0)
    tray = f.pivot("work", "tray", (bx1 - 4.0, by + 2.0, 5.0))
    g = Geo()
    box(g, (bx1 - 5.0, by + 1.0, 5.0), (6.0, 4.6, 0.8), p=5.0)
    f.on(tray, g, F_CHAR_LT)
    f.on(tray, Geo().blob((bx1 - 5.0, by - 3.5, 5.0), (6.2, 0.5, 1.0), p=5.0), F_MINT, outline=0.3)
    f.on(tray, Geo().slab(_hex_pts(bx1 - 4.0, 8.2, 2.4, 30.0), by - 1.0, 1.0), GOLD, finish="metal", outline=0.4)

    # -- the idle loop: a mint scan ring riding up and down the pod
    for i in range(IDLE_FRAMES):
        z = 10.0 + (0, 6, 12, 18, 12, 6)[i] * 1.2
        rr = 15.6 if z < 32 else 14.0
        g = Geo()
        n = 16                # the camera half only (the pod hides the back half; the layer draws over the body)
        for k in range(n):
            a0 = math.radians(170 + 200 * k / n)
            a1 = math.radians(170 + 200 * (k + 1) / n)
            g.capsule((px + (rr + 0.4) * math.cos(a0), py + (rr + 0.4) * math.sin(a0), z),
                      (px + (rr + 0.4) * math.cos(a1), py + (rr + 0.4) * math.sin(a1), z), 0.6)
        f.add(g, None, "idle", i, i, glow=F_HOLO, outline=0.25)

    # -- the heap: printed hex chips stacking in a white dispenser rack (front left of the bay)
    hx, hy = 10.0, -16.0
    g = Geo()
    box(g, (hx, hy, 1.4), (5.4, 3.6, 1.4), p=6.0)
    box(g, (hx, hy + 2.8, 9.0), (5.4, 0.8, 9.0), p=6.0)
    f.add(g, F_WHITE, "heap", 0, HEAP_FRAMES - 1)
    g = Geo()
    for dx in (-5.0, 5.0):
        g.capsule((hx + dx, hy - 2.4, 2.4), (hx + dx, hy - 2.4, 17.6), 0.5)
    g.capsule((hx - 5.0, hy - 2.4, 17.6), (hx + 5.0, hy - 2.4, 17.6), 0.5)
    f.add(g, F_TRIM, "heap", 0, HEAP_FRAMES - 1, finish="metal", outline=0.3)
    f.add(Geo().blob((hx, hy + 1.8, 17.0), (3.0, 0.3, 0.5), p=3.0), None, "heap", 0, HEAP_FRAMES - 1, glow=F_MINT,
          outline=0)
    counts = [0, 3, 6, 10, 14]
    for i in range(1, HEAP_FRAMES):
        g = Geo()
        for k in range(counts[i]):
            col, row = k % 2, k // 2
            cx = hx - 2.0 + col * 4.0
            cz = 3.4 + row * 2.0
            g.lathe([(0.01, 0), (1.9, 0), (1.9, 1.5), (0.01, 1.5)], (cx, hy, cz), None, segs=6)
        f.add(g, GOLD, "heap", i, i, finish="metal", outline=0.35)

    # -- the shutter: the bay's white blast panel down over the bed
    f.add(Geo().blob(((bx0 + bx1) / 2, by - 4.4, 9.0), ((bx1 - bx0) / 2 + 0.4, 0.9, 7.6), p=6.0), F_WHITE_DK,
          "shutter", 0, 0)
    f.add(Geo().blob(((bx0 + bx1) / 2, by - 5.4, 9.0), (3.6, 0.3, 0.6), p=3.0), F_CHAR, "shutter", 0, 0, outline=0)


def _printer_work():
    noz = [0.0, 4.0, 8.0, 12.0, 6.0]
    tray = [0.0, 0.0, 0.0, 0.6, 7.0]
    return [{"nozzle": {"x": a}, "tray": {"x": b}} for a, b in zip(noz, tray)]


GOLD_PRINTER = make_mint(
    "gold_printer", "Gold Printer", "future", _gold_printer, canvas=(300, 250), feet=(150, 216), height=88,
    hit=(0, 30), material="metal", foot=30.0, work_poses=_printer_work(), idle_ms=150,
    coin=(BAY_X1 + 3.0, BAY_Y - 2.0, 9.0), glow=((POD_C[0] - 2.0, POD_C[1] - 15.0, 16.0), 10.0), yaw=-22.0)
GP_KINDS = {F_WHITE: "polymer", F_WHITE_DK: "polymer", F_TRIM: "iron", F_CHAR: "polymer", F_CHAR_LT: "polymer",
            F_GUN: "iron", F_VISOR: "glass", F_EARTH: "stone", F_PAD: "stone", GOLD: "gold", "team": "polymer"}
LW.opt_in(GOLD_PRINTER, GP_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


# ================================================================================== Cosmic: the Ore Crane
# A captured comet chunk held in star-white clamps on a void dais, under a gantry crane: its drill plunges into the
# rock on every payout, and the gold veins in the comet pulse (idle). The ore hovers in a gravity cradle in front.
C_VOID = "#241A38"
C_VOID_LT = "#3A2D56"
C_VOID_DK = "#170F26"
C_STAR = "#E4E0F4"
C_STAR_DK = "#C6C0DA"
C_TRIM = "#ABA3C6"
C_LILAC = "#C9B6EE"
C_LILAC_DK = "#9C86C8"
C_MINT = "#3FE0B0"
C_GLOW = "#C08CFF"
C_ROCK = "#6A6078"
C_ROCK_DK = "#4E465C"
C_ROCK_LT = "#857B92"
C_VISOR = "#140E22"
C_GROUND = "#7E7A86"
C_VEIN = "#F2DA5A"
C_VEIN_DIM = "#CDB94C"
C_VEIN_HI = "#FFF2B8"

COMET = (-12.0, 4.0, 19.0)
DRILL_X = -12.0
GANTRY_TOP = 50.0


def _ore_crane(f):
    f.add(Geo().blob((0, 0, 0), (42, 18, 2.2), p=2.6), C_GROUND, "body", 0, 3)
    f.add(Geo().blob((0, 0, 0), (43, 19, 2.0), p=2.6), C_GROUND, "rubble")
    # the void dais: a stepped round plinth with a team facing and the pale star on it
    cx, cy, cz = COMET
    f.add(Geo().lathe([(0.01, 0), (24.0, 0), (24.0, 2.4), (20.0, 3.0), (20.0, 4.6), (0.01, 4.6)], (cx, cy, 0.8),
                      None, segs=40, squash=(1.25, 0.8)), C_VOID, "body", 0, 3)
    f.add(Geo().blob((cx, cy - 15.4, 2.2), (8.0, 1.0, 1.6), p=4.0), None, "body", 0, 3, team=True, outline=0.4)
    f.add(Geo().star((cx, cy - 16.6, 2.2), 1.5, 0.65, 0.5), C_STAR, "body", 0, 3, outline=0.2)
    g = Geo()
    for k in range(10):
        a = 2 * math.pi * k / 10
        g.sphere((cx + 23.0 * 1.25 * math.cos(a), cy + 23.0 * 0.8 * math.sin(a), 3.6), 0.6, cuts=1)
    f.add(g, None, "body", 0, 2, glow=C_MINT, outline=0)
    # the comet chunk: a lumpy violet-grey rock with lilac crystals and frost
    def comet(fallen):
        g = Geo()
        if fallen:
            rock(g, (cx + 2, cy - 2, 7.0), (15.0, 11.0, 7.0), seed=402, jag=0.2, p=2.2)
        else:
            rock(g, (cx, cy, cz), (15.0, 11.0, 11.5), seed=401, jag=0.34, p=2.0)
        return g, C_ROCK
    f.breakable(comet, 4)
    g = Geo()
    rock(g, (cx - 6.0, cy - 6.0, cz + 6.0), (6.0, 4.0, 4.6), seed=403, jag=0.2, p=2.2)
    rock(g, (cx + 7.0, cy - 5.0, cz - 5.0), (5.0, 4.0, 4.0), seed=404, jag=0.2, p=2.2)
    f.add(g, C_ROCK_LT, "body", 0, 2)
    g = Geo()
    rock(g, (cx + 4.0, cy + 2.0, cz + 9.0), (6.0, 6.0, 4.0), seed=405, jag=0.2, p=2.2)
    f.add(g, C_ROCK_DK, "body", 0, 1)
    g = Geo()
    for k, (dx, dz, a, h) in enumerate(((-11.0, 4.0, 40, 5.0), (-13.0, -2.0, 70, 3.6), (10.0, 8.0, -35, 4.4),
                                         (12.0, 1.0, -60, 3.2))):
        g.capsule((cx + dx, cy - 3.0, cz + dz), (cx + dx + h * math.cos(math.radians(a + 90)) * (1 if dx < 0 else -1),
                                                 cy - 4.0, cz + dz + h * math.sin(math.radians(a + 90))), 1.3, 0.3)
    f.add(g, C_LILAC, "body", 0, 2, outline=0.4)
    f.add(Geo().blob((cx - 2.0, cy - 2.0, cz + 12.0), (6.0, 5.0, 1.4), p=2.2), C_STAR, "body", 0, 1, outline=0.3)
    # the clamps: three star-white arms from the dais gripping the rock, team bands
    for k, (ax, ay) in enumerate(((cx - 17.0, cy - 6.0), (cx + 17.0, cy - 6.0), (cx, cy + 12.0))):
        st = (3, 2, 4)[k]
        tx = cx + (ax - cx) * 0.62
        ty = cy + (ay - cy) * 0.62

        def arm(fallen, ax=ax, ay=ay, tx=tx, ty=ty, k=k):
            g = Geo()
            if fallen:
                g.capsule((ax, ay - 8, 2.0), (ax + 10, ay - 10, 2.2), 1.6)
                return g, C_STAR_DK
            g.capsule((ax, ay, 4.0), (ax * 0.95 + cx * 0.05, ay, cz - 2.0), 1.8, 1.5)
            g.capsule((ax * 0.95 + cx * 0.05, ay, cz - 2.0), (tx, ty, cz + 2.0), 1.5, 1.1)
            return g, C_STAR
        f.breakable(arm, st)
        if st > 1:
            f.add(Geo().blob((ax, ay, 9.0), (2.3, 2.3, 1.4), p=3.0), None, "body", 0, st - 1, team=True, outline=0.4)
    # the gantry: two star-white legs on void feet, a top beam with the trolley, mint lights
    for x, st in ((cx - 22.0, 2), (cx + 22.0, 3)):
        def leg(fallen, x=x):
            g = Geo()
            if fallen:
                g.capsule((x - 4, -12, 2.4), (x + 22, -16, 2.6), 2.0)
                return g, C_STAR
            g.blob((x, cy, GANTRY_TOP / 2 + 2.0), (2.2, 2.6, GANTRY_TOP / 2), p=5.0, taper=(1.3, 0.8))
            return g, C_STAR
        f.breakable(leg, st)
        f.add(Geo().blob((x, cy, 2.4), (4.4, 4.4, 2.0), p=4.0), C_VOID_LT, "body", 0, 3)
        f.add(Geo().blob((x, cy - 2.3, 30.0), (2.0, 0.6, 3.4), p=4.0), None, "body", 0, st - 1, team=True,
              outline=0.35)
        f.add(Geo().sphere((x, cy - 2.4, 42.0), 0.8, cuts=1), None, "body", 0, st - 1, glow=C_MINT, outline=0.2)

    def beam(fallen):
        if fallen:
            return Geo().blob((cx + 4, cy - 12, 2.4), (20.0, 2.6, 2.0), p=5.0, rot=(0, 0, 8)), C_STAR_DK
        return Geo().blob((cx, cy, GANTRY_TOP + 2.0), (25.0, 3.0, 2.6), p=5.0), C_STAR
    f.breakable(beam, 2)
    f.add(Geo().blob((cx, cy - 3.1, GANTRY_TOP + 2.0), (23.0, 0.4, 0.9), p=4.0), C_VOID_LT, "body", 0, 1, outline=0)
    f.add(Geo().blob((DRILL_X, cy, GANTRY_TOP - 2.0), (4.6, 4.0, 2.6), p=4.0), C_VOID_LT, "body", 0, 1)
    f.add(Geo().blob((DRILL_X, cy - 4.0, GANTRY_TOP - 2.0), (2.4, 0.4, 0.9), p=3.0), None, "body", 0, 1, glow=C_GLOW,
          outline=0)
    # ore crates by the leg, a beacon post
    f.add(Geo().blob((32.0, 8.0, 3.2), (3.4, 3.4, 3.2), p=6.0), C_VOID_LT, "body", 0, 3, outline=0.4)
    f.add(Geo().blob((32.0, 4.5, 3.6), (2.2, 0.3, 0.6), p=3.0), None, "body", 0, 3, glow=C_VEIN, outline=0)
    # rubble
    g = Geo()
    for k in range(7):
        rock(g, (-34 + k * 9.0, -6 + (k % 3) * 5, 2.4), (4.0, 3.0, 2.2), seed=420 + k, jag=0.2, p=2.4)
    f.add(g, C_ROCK, "rubble")
    f.add(Geo().capsule((-30, -10, 2.4), (8, -6, 2.6), 2.0), C_STAR, "rubble")
    f.add(Geo().blob((14, -10, 1.4), (5, 3, 0.8), p=3.0), None, "rubble", team=True)
    g = Geo()
    for k in range(4):
        g.sphere((-20 + k * 10, -12 + (k % 2) * 5, 1.4), 0.8, cuts=1)
    f.add(g, None, "rubble", glow=C_VEIN, outline=0)
    scaffold(f, -40, 16, -16, 20, 56, wood=C_TRIM, rope=C_LILAC_DK, levels=3)

    # -- the work part: the drill ("drill") drops from the trolley and spins into the comet's crown
    drill = f.pivot("work", "drill", (DRILL_X, cy, 40.0))
    f.on(drill, Geo().capsule((DRILL_X, cy, GANTRY_TOP - 4.0), (DRILL_X, cy, cz + 18.0), 1.0), C_TRIM,
         finish="metal", outline=0.4)
    f.on(drill, Geo().lathe([(0.01, 0), (3.4, 0), (3.6, 2.4), (2.6, 3.4), (0.01, 3.6)], (DRILL_X, cy, cz + 18.0),
                            None, segs=20), C_STAR, outline=0.45)
    f.on(drill, Geo().blob((DRILL_X, cy - 3.4, cz + 19.6), (1.6, 0.5, 0.9), p=3.0), None, team=True, outline=0.3)
    g = Geo()
    prof = [(2.6, 0.0), (0.2, 7.0), (0.01, 7.2)]
    g.lathe([(0.01, 0)] + prof[:1] + prof[1:], (DRILL_X, cy, cz + 18.0), (DRILL_X, cy, cz + 10.8), segs=14)
    f.on(drill, g, C_LILAC_DK, finish="metal", outline=0.4)
    g = Geo()
    for k in range(3):
        z0 = cz + 17.0 - k * 2.2
        g.capsule((DRILL_X - (2.4 - k * 0.7), cy - 1.6, z0), (DRILL_X + (2.4 - k * 0.7), cy - 1.6, z0 - 1.1), 0.35)
    f.on(drill, g, C_LILAC, outline=0.2)

    # -- the idle loop: the gold veins in the comet pulse, bright and dim
    import random
    vr = random.Random(41)
    veins = []                # short jagged cracks on the rock's camera face (on its surface: the ellipsoid's front)
    for start in ((-9.0, 3.0), (-2.0, -4.0), (5.0, 2.0), (1.0, 7.0), (-6.0, -8.0), (9.0, -5.0)):
        x, z = start
        for s in range(3):
            nx, nz = x + vr.uniform(-3.4, 3.4), z + vr.uniform(-3.0, 3.0)
            def surf(px_, pz_):
                u = (px_ / 15.0) ** 2 + (pz_ / 11.5) ** 2
                return cy - 11.0 * math.sqrt(max(0.05, 1.0 - u)) - 1.8
            veins.append(((cx + x, surf(x, z), cz + z), (cx + nx, surf(nx, nz), cz + nz)))
            x, z = nx, nz
    # the comet itself is drawn again in the idle layer (every frame), so the layer's outline runs round the rock and
    # not round each thin vein
    g = Geo()
    rock(g, (cx, cy, cz), (15.0, 11.0, 11.5), seed=401, jag=0.34, p=2.0)
    f.add(g, C_ROCK, "idle", 0, IDLE_FRAMES - 1)
    g = Geo()
    rock(g, (cx - 6.0, cy - 6.0, cz + 6.0), (6.0, 4.0, 4.6), seed=403, jag=0.2, p=2.2)
    rock(g, (cx + 7.0, cy - 5.0, cz - 5.0), (5.0, 4.0, 4.0), seed=404, jag=0.2, p=2.2)
    f.add(g, C_ROCK_LT, "idle", 0, IDLE_FRAMES - 1)
    f.add(Geo().blob((cx - 2.0, cy - 2.0, cz + 12.0), (6.0, 5.0, 1.4), p=2.2), C_STAR, "idle", 0, IDLE_FRAMES - 1,
          outline=0.3)
    g = Geo()
    for k, (dx, dz, a, h) in enumerate(((-12.0, 4.0, 40, 6.0), (-14.0, -3.0, 70, 4.4), (11.0, 7.0, -35, 5.4),
                                         (13.0, 0.0, -60, 4.0))):
        g.capsule((cx + dx, cy - 4.0, cz + dz), (cx + dx + h * math.cos(math.radians(a + 90)) * (1 if dx < 0 else -1),
                                                 cy - 5.0, cz + dz + h * math.sin(math.radians(a + 90))), 1.5, 0.3)
    f.add(g, C_LILAC, "idle", 0, IDLE_FRAMES - 1, outline=0.4)
    for i in range(IDLE_FRAMES):
        k_ = (1.0, 0.85, 0.7, 0.6, 0.7, 0.85)[i]
        g = Geo()
        for a_, b_ in veins:
            g.capsule(a_, b_, 0.5 + 0.3 * k_)
        f.add(g, C_VEIN if i in (0, 1, 5) else C_VEIN_DIM, "idle", i, i, outline=0)
        if i in (0, 5):
            g = Geo()
            for a_, _b in veins[::4]:
                g.sphere((a_[0], a_[1] - 0.4, a_[2]), 0.7, cuts=1)
            f.add(g, C_VEIN_HI, "idle", i, i, outline=0)

    # -- the heap: ore lumps hovering in a gravity cradle (a void disc with a mint ring) front right
    hx, hy = 24.0, -12.0
    f.add(Geo().lathe([(0.01, 0), (6.4, 0), (6.8, 1.2), (5.6, 2.0), (0.01, 2.0)], (hx, hy, 0.4), None, segs=28),
          C_VOID_LT, "heap", 0, HEAP_FRAMES - 1)
    f.add(Geo().lathe([(5.0, 0), (5.6, 0.2), (5.6, 0.6), (5.0, 0.8)], (hx, hy, 2.2), None, segs=28), C_MINT, "heap", 0,
          HEAP_FRAMES - 1, outline=0)
    import random
    rnd = random.Random(44)
    lumps = []
    for k in range(14):
        a = rnd.uniform(0, 2 * math.pi)
        rr = rnd.uniform(0.5, 4.6)
        lumps.append(((hx + rr * math.cos(a), hy + rr * math.sin(a) * 0.6, 6.0 + rnd.uniform(0, 1) * 7.0 + (k // 5) * 1.6),
                      rnd.uniform(1.1, 1.8), k))
    counts = [0, 3, 6, 10, 14]
    for i in range(1, HEAP_FRAMES):
        g = Geo()
        for c, r, k in lumps[:counts[i]]:
            rock(g, c, (r * 1.1, r, r * 0.9), seed=460 + k, jag=0.22, p=2.2, cuts=3)
        f.add(g, NUGGET, "heap", i, i, finish="metal", outline=0.4)

    # -- the shutter: star-white shield petals folded down over the drill and comet's crown
    f.add(Geo().blob((cx, cy - 2.0, cz + 8.0), (15.0, 12.0, 13.0), p=2.6, taper=(1.0, 0.7)), C_STAR_DK, "shutter", 0,
          0)
    g = Geo()
    for dx in (-7.0, 0.0, 7.0):
        g.capsule((cx + dx, cy - 13.6, cz - 3.0), (cx + dx * 0.6, cy - 11.0, cz + 18.0), 0.5)
    f.add(g, C_TRIM, "shutter", 0, 0, outline=0.2)


def _crane_work():
    z = [0.0, 1.6, 3.2, 4.4, -6.0]
    rz = [0.0, 20.0, 40.0, 60.0, 120.0]
    return [{"drill": {"z": a, "rz": b}} for a, b in zip(z, rz)]


ORE_CRANE = make_mint(
    "ore_crane", "Ore Crane", "cosmic", _ore_crane, canvas=(300, 250), feet=(150, 216), height=88, hit=(0, 30),
    material="energy", foot=30.0, work_poses=_crane_work(), idle_ms=160,
    coin=(DRILL_X, COMET[1] - 6.0, COMET[2] + 12.0), glow=((COMET[0], COMET[1] - 10.0, COMET[2]), 11.0), yaw=-22.0)
OC_KINDS = {C_VOID: "polymer", C_VOID_LT: "polymer", C_VOID_DK: "polymer", C_STAR: "polymer", C_STAR_DK: "polymer",
            C_TRIM: "iron", C_LILAC: "glass", C_LILAC_DK: "glass", C_ROCK: "stone", C_ROCK_DK: "stone",
            C_ROCK_LT: "stone", C_GROUND: "stone", C_VEIN: "gold", C_VEIN_DIM: "gold", C_VEIN_HI: "gold", C_MINT: "energy", NUGGET: "gold", GOLD_DK: "gold", "team": "polymer"}
LW.opt_in(ORE_CRANE, OC_KINDS, highlight=1.8, shade=KW.SHADE_WORLD)


MINTS = [GOLD_SLUICE, COIN_PRESS, PENNY_FORGE, ASSAY_HOUSE, STAMP_MILL, BANK_VAULT, GOLD_PRINTER, ORE_CRANE]


# ================================================================================== the runner
def portrait(mod, out, size=256):
    """The card still: the body at rest, the moving part at rest, the idle loop's first frame and a full heap, in the
    view's layer order, padded to a square; `<slug>.portrait.png` and its grey team layer `<slug>.portrait_team.png`
    (the fort stills' format)."""
    import numpy as np
    from PIL import Image
    js = json.load(open(os.path.join(out, mod.SLUG + ".hd.json")))
    img = Image.open(os.path.join(out, mod.SLUG + ".hd.png")).convert("RGBA")
    meta = js["meta"]["ageborn"]

    def frame(name):
        fr = js["frames"][name]
        r = fr["frame"]
        crop = img.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"]))
        full = Image.new("RGBA", (fr["sourceSize"]["w"], fr["sourceSize"]["h"]), (0, 0, 0, 0))
        full.paste(crop, (fr["spriteSourceSize"]["x"], fr["spriteSourceSize"]["y"]))
        return np.asarray(full, np.float32) / 255.0

    def over(dst, src):
        a = src[..., 3:4]
        rgb = src[..., :3] * a + dst[..., :3] * dst[..., 3:4] * (1 - a)
        al = a + dst[..., 3:4] * (1 - a)
        dst[..., :3] = np.where(al > 1e-4, rgb / np.maximum(al, 1e-4), 0)
        dst[..., 3:4] = al

    def layer(clip, i):
        n = f"{mod.SLUG}_{clip}_{i:02d}"
        return frame(n), frame(n + "_team")
    mm = meta["mint"]
    order = []
    if "flag" in js["animations"]:
        order.append(("flag", 0))
    if mm["idle"] == "back":
        order.append(("idle", 0))
    if mm["work"] == "back":
        order.append(("work", 0))
    order.append(("body", 0))
    if mm["work"] == "front":
        order.append(("work", 0))
    if mm["idle"] == "front":
        order.append(("idle", 0))
    order.append(("heap", HEAP_FRAMES - 1))
    first = frame(f"{mod.SLUG}_body_00")
    H, W = first.shape[:2]
    canvas = np.zeros((H, W, 4), np.float32)
    tcanvas = np.zeros_like(canvas)
    for clip, i in order:
        b, t = layer(clip, i)
        over(tcanvas, t)
        over(canvas, b)
    a = np.maximum(canvas[..., 3], tcanvas[..., 3])
    ys, xs = np.nonzero(a > 0.05)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    side = int(max(y1 - y0, x1 - x0) * 1.08) + 8
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2

    def square(arr):
        sq = np.zeros((side, side, 4), np.float32)
        ox, oy = side // 2 - cx, side // 2 - cy
        sy0, sx0 = max(0, -oy), max(0, -ox)
        dy0, dx0 = max(0, oy), max(0, ox)
        h = min(arr.shape[0] - sy0, side - dy0)
        w = min(arr.shape[1] - sx0, side - dx0)
        sq[dy0:dy0 + h, dx0:dx0 + w] = arr[sy0:sy0 + h, sx0:sx0 + w]
        pm = sq.copy()
        pm[..., :3] *= pm[..., 3:4]
        ch_ = [np.asarray(Image.fromarray(pm[..., i]).resize((size, size), Image.LANCZOS)) for i in range(4)]
        o = np.clip(np.stack(ch_, -1), 0, 1)
        al = o[..., 3:4]
        o[..., :3] = np.where(al > 1e-4, o[..., :3] / np.maximum(al, 1e-4), 0)
        return Image.fromarray((o * 255 + 0.5).astype(np.uint8), "RGBA")

    def save(im, name):
        im.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(os.path.join(d, name),
                                                                                         optimize=True)
    d = os.path.join(REPO, "public", "art", "forts", mod.AGE)
    save(square(canvas), f"{mod.SLUG}.portrait.png")
    save(square(tcanvas), f"{mod.SLUG}.portrait_team.png")     # the team layer (the tint multiplies it)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--only", default="")
    ap.add_argument("--install", action="store_true")
    ap.add_argument("--previews", action="store_true")
    a = ap.parse_args()
    from ageborn_art import config, pipeline, retime
    retime.retime = lambda mod, clips: clips          # the Mint's clips keep their authored timing
    only = [s for s in a.only.split(",") if s]
    out = os.path.abspath(a.out)
    frames = os.path.join(out, "_frames")
    os.makedirs(out, exist_ok=True)
    t0 = time.time()
    for mod in MINTS:
        if only and mod.SLUG not in only:
            continue
        print(f"[{mod.SLUG}]", flush=True)
        if not hasattr(mod, "OUTER_OUTLINE"):
            mod.OUTER_OUTLINE = config.UNIT_OUTLINE_V3
        pipeline.run_unit(mod, out, frames, previews=a.previews, v3=True)
        finish_meta(mod, out)
        if a.install:
            d = os.path.join(REPO, "public", "art", "forts", mod.AGE)
            os.makedirs(d, exist_ok=True)
            for ext in (".png", ".json", ".hd.png", ".hd.json"):
                shutil.copyfile(os.path.join(out, mod.SLUG + ext), os.path.join(d, mod.SLUG + ext))
            portrait(mod, out)
            print(f"  installed {mod.AGE}/{mod.SLUG}", flush=True)
    print(f"done in {time.time() - t0:.1f} s", flush=True)


if __name__ == "__main__":
    main()
