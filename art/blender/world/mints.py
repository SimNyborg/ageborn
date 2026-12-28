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
    f.add(Geo().lathe([(9.0, 0.0), (10.0, 1.6), (9.4, 3.6), (8.2, 3.8), (7.8, 1.4), (0.01, 1.2)], (36.0, -12.0, 0.0),
                      None, segs=24, squash=(1.0, 0.62)), S_WOOD_DK, "heap", 0, HEAP_FRAMES - 1)
    heap_nuggets(f, 36.0, -12.0, [0, 4, 8, 13, 19], spread=(6.0, 3.6), z0=3.0, seed=4, r=(1.4, 2.2))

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


MINTS = [GOLD_SLUICE]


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
