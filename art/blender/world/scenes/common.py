"""Shared building blocks for the backdrop scenes (PLAN 2b; DESIGN A11 Split-age lane, A17.7, B5).

A scene is the scenery of one age: its own daylight sky colours, an optional `back` strip, the `far`
and `mid` strips, a props atlas for ambient motion (sprites rendered with the same toon light), light
points that night skies switch on, and a 320 x 180 thumbnail. Every strip is rendered with the toon
shader and light of the units and bases, then desaturated and hazed toward the scene's horizon colour
(A11: backdrops stay desaturated and low contrast; far more than mid, back most).

Geometry is authored in lane lu (x = 0 at the left gate, z up, y depth away from the camera); the
camera looks along +y, tilted down a little (back 5, far 8, mid 12 degrees).

Format 2 (`public/art/backdrops/<age>/<scene>/`): `layers.json` + `back.webp` (optional), `far.webp`,
`mid.webp`, `props.webp` (optional) and `thumb.webp`. Format 1 (the classic strips of the first five
ages, `public/art/backdrops/<age>/{far,mid}.webp` + `layers.json`) keeps working until those ages get
their format 2 classic (round 3).
"""
import json
import math
import os
import random
import shutil

import numpy as np
from PIL import Image

from ageborn_art import config as C
from ageborn_art import render, scene, sheet
from ageborn_art.geometry import Geo
from ageborn_art.rig import Rig

from world.common import _jitter, box, cyl, rock  # noqa: F401  (re-exported for the age modules)
from world.scenes import kit, lint, skyline

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE))))

# layer frames in lane lu (must match src/visuals/backdrops: BACK_FRAME, FAR_FRAME, MID_FRAME, GROUND_FRAME)
X0, WIDTH = -260.0, 1720.0
FRAMES = {
    "back": {"yTop": -600.0, "height": 420.0, "ppl": 0.7, "elev": 5.0},
    "far": {"yTop": -560.0, "height": 580.0, "ppl": 0.9, "elev": 8.0},
    "mid": {"yTop": -300.0, "height": 320.0, "ppl": 1.2, "elev": 12.0},
    "ground": {"yTop": -40.0, "height": 290.0, "ppl": 1.3, "elev": 16.0},
}
# post-render look per layer: desaturation, haze toward the horizon colour (top, foot). Job 5 (item 55's T-R3: "a soft
# haze washes out every age") took about a third off each: the far and back strips keep their depth step, the
# palettes stay the age's (from back 0.30/0.30/0.40, far 0.22/0.14/0.26, mid 0.14/0.04/0.12)
LOOK = {"back": (0.24, 0.24, 0.32), "far": (0.15, 0.08, 0.17), "mid": (0.09, 0.02, 0.07)}
# the mid strip's 2D outline (sheet.outline width px, fill factor, value cap)
MID_OUTLINE = (1.6, 0.62, 0.55)
# PLAN 2b size budget per scene (bytes)
BUDGET = {"back": 14 * 1024, "far": 38 * 1024, "mid": 48 * 1024, "props": 14 * 1024, "thumb": 8 * 1024,
          "json": 3 * 1024, "total": 110 * 1024}
# the lane multiplies the mid strip a little darker (backdropView MID_LAYER_TINT)
MID_LANE_TINT = 0xDCDAD6
THUMB = {"w": 320, "h": 180, "x0": 170.0, "x1": 1080.0, "y1": 36.0}


# -- colours ------------------------------------------------------------------------------------
def hx(v):
    return "#%06X" % v


def mixc(a, b, t):
    ar, ag, ab = (a >> 16) & 255, (a >> 8) & 255, a & 255
    br, bg, bb = (b >> 16) & 255, (b >> 8) & 255, b & 255
    return (round(ar + (br - ar) * t) << 16) | (round(ag + (bg - ag) * t) << 8) | round(ab + (bb - ab) * t)


def dk(a, p):
    return mixc(a, 0, p)


def lt(a, p):
    return mixc(a, 0xFFFFFF, p)


def rgb01(v):
    return np.array([(v >> 16) & 255, (v >> 8) & 255, v & 255], np.float32) / 255.0


def hexint(s):
    return int(s.lstrip("#"), 16)


# -- the stage ----------------------------------------------------------------------------------
class Stage:
    """A static scene: parts on the root joint of a rig, rendered once.

    `layer` picks the camera elevation, px per lu and post look; `frame` overrides the frame
    (x0, width, yTop, height in lu) for a prop canvas."""

    def __init__(self, layer, frame=None):
        f = dict(FRAMES[layer])
        f.update({"x0": X0, "width": WIDTH})
        if frame:
            f.update(frame)
        self.layer = layer
        self.f = f
        C.set_render_scale(f["ppl"] / C.PX_PER_LU_1X)
        C.FILTER_WIDTH = 1.0
        C.CAMERA_ELEVATION_DEG = f["elev"]
        scene.reset()
        self.w = int(round(f["width"] * f["ppl"]))
        self.h = int(round(f["height"] * f["ppl"]))
        self.feet = (-f["x0"] * f["ppl"], -f["yTop"] * f["ppl"])
        cam = scene.camera(self.w, self.h, self.feet)
        e = math.radians(f["elev"])
        from mathutils import Vector
        cam.location = cam.location - Vector((0.0, math.cos(e), -math.sin(e))) * 3000.0
        cam.data.clip_end = 12000.0
        self.rig = Rig("bd", yaw=0.0)
        self.rig.joint("all", "root", (0, 0, 0))
        self.ambient = []
        self.lights = []

    def part(self, g, color, outline=0.6, finish="matte", glow=None, highlight=True, joint="all"):
        if glow:
            self.rig.part(joint, g, glow=glow, outline=0)
        else:
            self.rig.part(joint, g, hx(color) if isinstance(color, int) else color, outline=outline, finish=finish,
                          highlight=highlight)

    def screen(self, p):
        """Screen lu (x right, y DOWN, lane space) of a 3D point."""
        e = math.radians(C.CAMERA_ELEVATION_DEG)
        x, y, z = p
        return (round(x, 1), round(-(z * math.cos(e) + y * math.sin(e)), 1))

    def amb(self, kind, part, p, layer=None, **k):
        """A code-drawn ambient spec (emit, blink, rotate, drift) at a 3D point."""
        x, y = self.screen(p)
        spec = {"kind": kind, "part": part, "x": x, "y": y, "layer": layer or self.layer}
        spec.update(k)
        self.ambient.append(spec)

    def light(self, p, r=5.0):
        """A window or lantern point that night skies light up (PLAN 2b `lights`)."""
        x, y = self.screen(p)
        self.lights.append({"layer": self.layer, "x": x, "y": y, "r": round(r, 1)})

    def mark(self, name, role, lo, hi):
        """(job 6) Tags a piece for the HUD fit's guard (backdropFit.test.ts): `role` "landmark" (a hero the player must
        see whole) or "near" (a nearer piece composed beside a landmark of a farther strip). `lo`/`hi` are opposite
        corners of its 3D box; layers.json keeps the screen box (strip lu, y down). The test fails when, after the fit
        has scaled and panned the strips on a phone, a landmark slides behind a nearer strip's tagged piece."""
        xs, ys = [], []
        for cx in (lo[0], hi[0]):
            for cy in (lo[1], hi[1]):
                for cz in (lo[2], hi[2]):
                    sx, sy = self.screen((cx, cy, cz))
                    xs.append(sx)
                    ys.append(sy)
        if not hasattr(self, "marks"):
            self.marks = []
        self.marks.append({"id": name, "role": role, "box": [int(math.floor(min(xs))), int(math.floor(min(ys))), int(math.ceil(max(xs))),
                                                              int(math.ceil(max(ys)))]})

    def render(self, path):
        self.rig.apply({})
        render._update()
        self.rig.set_pass(False)
        render.render_to(path)
        return path

    def render_depth(self, path):
        """(job 6) A second pass after `render`: every part's surface as its world position (an emission of x, y, z,
        scene-linear float EXR), the outline hulls hidden. Returns float32 (h, w, 4): x, y (depth), z in lu and the
        coverage, rows top down. A paint pass uses it to lay light and shade on the ground plan, so whatever stands on
        a patch of cloud shadow is in it from its foot to its top. Everything it changes is put back."""
        return self.render_pass(path, "Position")

    def render_normals(self, path):
        """(job 6) Like `render_depth`, the surface's shading normal (world space, smooth where the part is smooth):
        a paint pass lights the forms from the scene's sun at the side (the toon shader lights from the camera)."""
        out = self.render_pass(path, "Normal")
        n = out[..., :3]
        ln = np.sqrt((n * n).sum(-1, keepdims=True))
        out[..., :3] = np.where(ln > 1e-6, n / np.maximum(ln, 1e-6), 0.0)
        return out

    def render_pass(self, path, output):
        """A data pass: every part's surface as the Geometry node's `output` (Position or Normal), see render_depth."""
        import bpy
        off = 4096.0                                    # (positions kept positive)
        sc = bpy.context.scene
        mat = bpy.data.materials.new("wd_depth_pos")
        mat.use_nodes = True
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        nodes.clear()
        geo = nodes.new("ShaderNodeNewGeometry")
        add = nodes.new("ShaderNodeVectorMath")
        add.operation = "ADD"
        add.inputs[1].default_value = (off, off, off)
        links.new(geo.outputs[output], add.inputs[0])
        em = nodes.new("ShaderNodeEmission")
        em.inputs["Strength"].default_value = 1.0
        links.new(add.outputs[0], em.inputs["Color"])
        outn = nodes.new("ShaderNodeOutputMaterial")
        outn.target = "CYCLES"
        links.new(em.outputs[0], outn.inputs["Surface"])
        meshes, hulls = {}, []
        for part in self.rig.parts:
            o, hull = part["obj"], part["hull"]
            me = o.data
            if me is not None and me.name not in meshes:
                meshes[me.name] = (me, list(me.materials))
                for i in range(len(me.materials)):
                    me.materials[i] = mat
                if not len(me.materials):
                    me.materials.append(mat)
            if hull is not None:
                hulls.append((hull, hull.hide_render))
                hull.hide_render = True
        fmt = sc.render.image_settings
        old = (fmt.file_format, fmt.color_mode, fmt.color_depth)
        fmt.file_format, fmt.color_mode, fmt.color_depth = "OPEN_EXR", "RGBA", "32"
        try:
            render._update()
            render.render_to(path)
        finally:
            fmt.file_format, fmt.color_mode, fmt.color_depth = old
            for me, mats in meshes.values():
                me.materials.clear()
                for m in mats:
                    me.materials.append(m)
            for hull, hid in hulls:
                hull.hide_render = hid
            render._update()
        img = bpy.data.images.load(path)
        img.alpha_mode = "CHANNEL_PACKED"
        img.colorspace_settings.name = "Non-Color"
        w, h = img.size
        px = np.empty(w * h * 4, np.float32)
        img.pixels.foreach_get(px)
        bpy.data.images.remove(img)
        os.remove(path)
        px = px.reshape(h, w, 4)[::-1].copy()
        a = px[..., 3:4]
        pos = np.where(a > 1e-4, px[..., :3] / np.maximum(a, 1e-4) - off, 0.0)
        return np.concatenate([pos, a], -1).astype(np.float32)


# -- shared shapes (the first five ages' classic strips use these unchanged) ----------------------
def pine(g, x, y, h, r):
    for k in range(3):
        z0 = h * (0.22 + k * 0.24)
        g.lathe([(0, 0), (r * (1 - k * 0.22), 0), (r * 0.08, h * 0.42), (0, h * 0.44)], (x, y, z0), (x, y, z0 + h * 0.44), segs=9)
    return g


def round_tree(g, x, y, r, seed):
    rnd = random.Random(seed)
    for k in range(5):
        a = k * 1.3
        g.sphere((x + math.cos(a) * r * 0.45, y - 2, r * 1.3 + math.sin(a) * r * 0.35 + rnd.uniform(-2, 2)),
                 r * rnd.uniform(0.55, 0.75), cuts=3)
    return g


def ridge(st, color, x0, x1, base_z, height, depth, seed, lumps=9, jag=0.18, peaks=True, outline=0.0):
    """A mountain or hill ridge: overlapping peaks (lathed cones with a shoulder, lumpy) whose lit and
    shaded flanks give the toon light real form; `peaks=False` makes rounded hills."""
    g = Geo()
    rnd = random.Random(seed)
    n = lumps
    for i in range(n):
        x = x0 + (x1 - x0) * (i + rnd.uniform(0.1, 0.9)) / n
        h = height * rnd.uniform(0.6, 1.1)
        rx = (x1 - x0) / n * rnd.uniform(0.9, 1.4)
        if peaks:
            n0 = len(g.bm.verts)
            prof = [(0, 0), (rx, 0), (rx * 0.62, h * 0.42), (rx * rnd.uniform(0.18, 0.3), h * 0.9), (rx * 0.06, h), (0, h * 1.01)]
            g.lathe(prof, (x, depth + rnd.uniform(-30, 30), base_z), (x, depth, base_z + h), segs=10,
                    rot=(0, 0, rnd.uniform(0, 36)), squash=(1.0, 0.5))
            _jitter(g, n0, (x, depth, base_z + h * 0.4), jag * 0.6, seed + i, 2.2 / max(1.0, rx * 0.5))
        else:
            rock(g, (x, depth, base_z), (rx, 60, h), seed=seed + i, jag=jag, p=2.2, cuts=4)
    st.part(g, color, outline=outline)


def castle(g_body, g_roof, x, y, z, s):
    box(g_body, (x, y, z + 40 * s), (60 * s, 20, 40 * s), p=6)
    for dx in (-66, 66):
        cyl(g_body, (x + dx * s, y, z), (x + dx * s, y, z + 110 * s), 16 * s, bevel=1, segs=16)
        g_roof.lathe([(0, 0), (19 * s, 0), (0.5, 42 * s), (0, 44 * s)], (x + dx * s, y, z + 110 * s), (x + dx * s, y, z + 154 * s), segs=16)
    box(g_body, (x, y + 10, z + 90 * s), (22 * s, 18, 70 * s), p=6)
    g_roof.lathe([(0, 0), (30 * s, 0), (0.5, 56 * s), (0, 58 * s)], (x, y + 10, z + 160 * s), (x, y + 10, z + 218 * s), segs=4, rot=(0, 0, 45))
    for k in range(7):
        box(g_body, (x - 54 * s + k * 18 * s, y - 16, z + 84 * s), (5 * s, 4, 6 * s), p=5)


def ground_band(st, color, z=30, seed=1, depth=80):
    """A low band of soft hills under a mid strip (so its trees and houses never float)."""
    g = Geo()
    rnd = random.Random(seed)
    for i in range(14):
        x = -300 + i * 140
        rock(g, (x, depth, z - 30), (100, 60, 30 + rnd.uniform(0, 14)), seed=i, jag=0.05, p=2.4)
    st.part(g, color, outline=0.0)


# -- post-processing ------------------------------------------------------------------------------
def horizon_of(P):
    return rgb01(mixc(P["skyBottom"], P["light"], 0.35))


def haze_at(layer, y_lu, look=None):
    """The haze amount `finish_layer` gives a row at screen y (lu) of a layer."""
    desat, haze_top, haze_foot = look or LOOK[layer]
    f = FRAMES[layer]
    t = min(1.0, max(0.0, (y_lu - f["yTop"]) / max(1.0, -f["yTop"])))
    return haze_top + (haze_foot - haze_top) * t ** 2


def finish_layer(arr, P, layer, haze_y=None, look=None):
    """Desaturate and haze toward the horizon colour (more at the foot). `haze_y` fixes the haze at
    one row (a prop canvas, whose rows are not the layer's); `look` overrides the layer's LOOK (a scene
    without air, such as the moon, keeps more contrast)."""
    desat, haze_top, haze_foot = look or LOOK[layer]
    rgb, a = arr[..., :3], arr[..., 3:4]
    luma = (rgb * np.array([0.3, 0.59, 0.11], np.float32)).sum(-1, keepdims=True)
    rgb = rgb + (luma - rgb) * desat
    horizon = horizon_of(P)
    if haze_y is not None:
        haze = haze_at(layer, haze_y, look)
    else:
        h = arr.shape[0]
        f = FRAMES[layer]
        foot = (-f["yTop"]) * f["ppl"]            # the ground line's row
        rows = np.arange(h, dtype=np.float32)[:, None, None]
        t = np.clip(rows / max(1.0, foot), 0, 1)
        haze = haze_top + (haze_foot - haze_top) * t ** 2
    rgb = rgb + (horizon - rgb) * haze
    return np.concatenate([np.clip(rgb, 0, 1), a], -1)


def fade_bottom(arr, layer, lu):
    """Fades a strip's alpha out over its lowest `lu` (the back strip ends in the sky, never a cut edge)."""
    f = FRAMES[layer]
    h = arr.shape[0]
    n = max(1, int(round(lu * f["ppl"])))
    w = np.ones((h,), np.float32)
    ramp = np.linspace(1.0, 0.0, n, dtype=np.float32)
    w[h - n:] = ramp ** 1.6
    out = arr.copy()
    out[..., 3] *= w[:, None]
    return out


def save_webp(arr, path, alpha=True, q=86):
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    if not alpha:
        im = im.convert("RGB")
    im.save(path, "WEBP", quality=q, method=6)
    return os.path.getsize(path)


def save_webp_budget(arr, path, budget, q=86, q_min=60, alpha_q=None):
    """Saves at the highest quality (steps of 4) that fits `budget` bytes; past `q_min` it lowers the alpha
    quality (the soft edges of a props atlas cost the most) before giving up; returns (size, q)."""
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    size = 0
    while True:
        kw = {"quality": q, "method": 6}
        if alpha_q is not None:
            kw["alpha_quality"] = alpha_q
        im.save(path, "WEBP", **kw)
        size = os.path.getsize(path)
        if size <= budget:
            return size, q
        if q <= q_min:
            break
        q -= 4
    for aq in (80, 60, 40):
        if alpha_q is not None and aq >= alpha_q:
            continue
        im.save(path, "WEBP", quality=q, method=6, alpha_quality=aq)
        size = os.path.getsize(path)
        if size <= budget:
            break
    return size, q


# -- the colour rule (PLAN 2b, DESIGN A11) ---------------------------------------------------------
def hsv_arrays(rgb):
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    d = np.maximum(mx - mn, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60.0
    s = np.where(mx > 1e-6, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return h, s, mx


def color_rule_share(arr, min_alpha=0.5):
    """Share of opaque pixels in a team-hue band (350-81, 182-254 degrees) with saturation above 40%
    and value above 40% (A11: backdrops stay desaturated; dark pixels and small accents are fine)."""
    rgb, a = arr[..., :3], arr[..., 3]
    h, s, v = hsv_arrays(rgb)
    band = (h >= 350) | (h <= 81) | ((h >= 182) & (h <= 254))
    op = a > min_alpha
    bad = band & (s > 0.40) & (v > 0.40) & op
    return float(bad.sum()) / max(1, int(op.sum()))


# -- props: small rigs rendered with the layer's camera, packed into props.webp -------------------
class Prop:
    """A sprite for ambient motion on a layer: `build(rig)` adds parts to joints under `all`; `poses` is
    one pose dict per frame. `box` is the canvas (w, up, down) in lu around the anchor (the rig's
    origin, ax/ay); `haze_y` is the screen y (lu, layer space) the prop sits at, for its haze."""

    def __init__(self, name, layer, build, poses, box, haze_y, outline=None, ppl=None):
        self.name = name
        self.layer = layer
        self.build = build
        self.poses = poses
        self.box = box
        self.haze_y = haze_y
        self.outline = (layer == "mid") if outline is None else outline
        # (job 6) px per lu to render at, when not the layer's: a big turning sprite (a mill's sails) drawn a little
        # softer to keep the props sheet in its budget; the runtime scales each frame by its own ppl
        self.ppl = ppl


class PaintedProp:
    """A sprite drawn in 2D rather than rendered (soft fog banks, a waterfall's sheen, light shafts):
    `paint(i)` returns frame i as an RGBA float array, already in its final colours (no layer haze is
    added), with the anchor at (ax, ay) as a fraction of the frame and `ppl` px per lu."""

    def __init__(self, name, layer, paint, n, ax=0.5, ay=0.5, ppl=None):
        self.name = name
        self.layer = layer
        self.paint = paint
        self.n = n
        self.ax = ax
        self.ay = ay
        self.ppl = ppl or FRAMES[layer]["ppl"]


def soft_blob(w_px, h_px, color, alpha=0.6, lumps=5, seed=0, edge=0.45):
    """A soft-edged cloud shape (a fog bank or a mist puff) as an RGBA float array: a few overlapping
    elliptic lumps with a smooth falloff, flat colour, low alpha (A11: backdrops stay soft)."""
    rnd = random.Random(seed)
    yy, xx = np.mgrid[0:h_px, 0:w_px].astype(np.float32)
    a = np.zeros((h_px, w_px), np.float32)
    for k in range(lumps):
        cx = w_px * (0.15 + 0.7 * (k + rnd.uniform(0.2, 0.8)) / lumps)
        cy = h_px * rnd.uniform(0.5, 0.66)
        rx = w_px * rnd.uniform(0.16, 0.26)
        ry = h_px * rnd.uniform(0.28, 0.42)
        d = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)
        a = np.maximum(a, np.clip((1.0 - d) / edge, 0, 1) ** 1.6)
    # flatter underside (fog lies on the ground)
    a *= np.clip((h_px * 0.92 - yy) / (h_px * 0.25), 0, 1)
    out = np.zeros((h_px, w_px, 4), np.float32)
    out[..., :3] = rgb01(color)
    out[..., 3] = a * alpha
    return out


def render_props(props, P, out_dir, log=print, looks=None):
    """Renders every prop frame, finishes it like its layer, trims and packs. Returns (atlas image,
    frames dict) or (None, {})."""
    if not props:
        return None, {}
    frames = []
    for pr in props:
        if isinstance(pr, PaintedProp):
            for i in range(pr.n):
                im = sheet.to_image(pr.paint(i))
                frames.append((f"{pr.name}_{i}", im, pr.ax, pr.ay, pr.ppl))
            log(f"  prop {pr.name}: {pr.n} painted frames")
            continue
        w, up, down = pr.box
        f = FRAMES[pr.layer]
        fr = {"x0": -w / 2, "width": w, "yTop": -up, "height": up + down}
        if pr.ppl:
            fr["ppl"] = pr.ppl
        st = Stage(pr.layer, fr)
        rig = st.rig
        pr.build(rig)
        for i, pose in enumerate(pr.poses):
            rig.apply(pose)
            render._update()
            rig.set_pass(False)
            path = os.path.join(out_dir, f"prop_{pr.name}_{i}.png")
            render.render_to(path)
            arr = sheet.load(path)
            if pr.outline:
                arr, _ = sheet.outline(arr, None, *MID_OUTLINE, seed_inset_px=2)
            arr = finish_layer(arr, P, pr.layer, haze_y=pr.haze_y, look=(looks or {}).get(pr.layer))
            im = sheet.to_image(arr)
            x0, y0, x1, y1 = sheet.bbox(im)
            crop = im.crop((x0, y0, x1, y1))
            ax = (st.feet[0] - x0) / max(1, x1 - x0)
            ay = (st.feet[1] - y0) / max(1, y1 - y0)
            frames.append((f"{pr.name}_{i}", crop, round(ax, 4), round(ay, 4), pr.ppl or f["ppl"]))
            os.remove(path)
        log(f"  prop {pr.name}: {len(pr.poses)} frames")
    atlas, pos = sheet.pack([fr[1] for fr in frames])
    # each frame as [x, y, w, h, ax, ay, ppl]: px in the atlas, the anchor as a fraction, px per lu
    meta = {}
    for (name, crop, ax, ay, ppl), (x, y) in zip(frames, pos):
        meta[name] = [x, y, crop.size[0], crop.size[1], _num(float(ax)), _num(float(ay)), _num(float(ppl))]
    return atlas, meta


# -- the thumbnail --------------------------------------------------------------------------------
def sky_strip(sky, w, h, y0, y1):
    """The scene's daylight sky as an RGBA array over screen rows y0..y1 (lu): zenith, mid band,
    horizon glow (the gradient the game paints from the same colours)."""
    top, bottom, horizon = rgb01(hexint(sky["top"])), rgb01(hexint(sky["bottom"])), rgb01(hexint(sky["horizon"]))
    ys = np.linspace(y0, y1, h, dtype=np.float32)
    t = np.clip((ys - (-780.0)) / 800.0, 0, 1)[:, None]
    zen = top * 0.82 + rgb01(0x1C2030) * 0.18 if sky.get("night") else top
    c = np.where(t < 0.35, zen + (top - zen) * (t / 0.35),
                 np.where(t < 0.72, top + ((top * 0.25 + bottom * 0.75) - top) * ((t - 0.35) / 0.37),
                          np.where(t < 0.9, (top * 0.25 + bottom * 0.75) + (bottom - (top * 0.25 + bottom * 0.75)) * ((t - 0.72) / 0.18),
                                   bottom + (horizon - bottom) * ((t - 0.9) / 0.1))))
    out = np.ones((h, w, 4), np.float32)
    out[..., :3] = np.repeat(c[:, None, :], w, axis=1)
    return out


def _resample(arr, layer, crop, k, w, h):
    """The part of a layer strip under the crop, at k px per lu, as an RGBA canvas w x h."""
    f = FRAMES[layer]
    ppl = f["ppl"]
    im = sheet.to_image(arr)
    sx0 = (crop["x0"] - X0) * ppl
    sx1 = (crop["x1"] - X0) * ppl
    sy0 = (crop["y0"] - f["yTop"]) * ppl
    sy1 = (crop["y1"] - f["yTop"]) * ppl
    # crop in source px (may extend past the strip: pad with transparency)
    pad = Image.new("RGBA", (im.size[0] + 2000, im.size[1] + 2000), (0, 0, 0, 0))
    pad.paste(im, (1000, 1000))
    box_ = (int(round(sx0 + 1000)), int(round(sy0 + 1000)), int(round(sx1 + 1000)), int(round(sy1 + 1000)))
    part = pad.crop(box_).resize((w, h), Image.LANCZOS)
    return np.asarray(part, dtype=np.float32) / 255.0


def thumbnail(sky, layers, ground, out_path, budget=BUDGET["thumb"]):
    """A 320 x 180 tile: sky gradient, back, far, mid (with the lane's mid tint) and a neutral ground strip."""
    w, h = THUMB["w"], THUMB["h"]
    k = w / (THUMB["x1"] - THUMB["x0"])
    y1 = THUMB["y1"]
    y0 = y1 - h / k
    crop = {"x0": THUMB["x0"], "x1": THUMB["x1"], "y0": y0, "y1": y1}
    canvas = sky_strip(sky, w, h, y0, y1)
    sun = sky.get("sunAt")
    if sun and sky.get("celestial") == "sun":
        sxp, syp, sr = (sun[0] - crop["x0"]) * k, (sun[1] - y0) * k, sun[2] * k
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        d = np.sqrt((xx - sxp) ** 2 + (yy - syp) ** 2)
        glow = np.clip(1 - d / (sr * 6), 0, 1) ** 2 * 0.45
        disc = np.clip(sr + 0.8 - d, 0, 1)
        sc = rgb01(0xFFF6E2)
        canvas[..., :3] = canvas[..., :3] + (sc - canvas[..., :3]) * np.maximum(glow, disc)[..., None]
    for layer in ("back", "far", "mid"):
        if layer not in layers:
            continue
        part = _resample(layers[layer], layer, crop, k, w, h)
        if layer == "mid":
            part[..., :3] *= rgb01(MID_LANE_TINT)
        canvas = sheet.over(part, canvas)
    # the ground strip: the verge edge, a worn lane and a darker front lip
    gy = lambda y: int(round((y - y0) * k))  # noqa: E731
    g = ground
    canvas[gy(-30):gy(-24), :, :3] = rgb01(g["grass"])
    canvas[gy(-24):gy(26), :, :3] = rgb01(g["top"])
    canvas[gy(-10):gy(8), :, :3] = rgb01(g["path"])
    canvas[gy(26):, :, :3] = rgb01(g["face"])
    canvas[gy(26):gy(28), :, :3] = rgb01(dk(g["top"], 0.15))
    canvas[..., 3] = 1.0
    im = sheet.to_image(canvas).convert("RGB")
    q = 82
    while True:
        im.save(out_path, "WEBP", quality=q, method=6)
        size = os.path.getsize(out_path)
        if size <= budget or q <= 50:
            return size, canvas
        q -= 4


def _still_path_point(sp):
    """A path sprite's Reduce-motion pose, as the game holds it (`stillPathTime`): the middle of its
    longest visible span. Returns (x, y, dir) or None."""
    keys = sp["keys"]
    best, seg = 0.0, None
    for a, b in zip(keys, keys[1:]):
        if b[0] - a[0] > best and min(a[3], b[3]) > 0.5:
            best, seg = b[0] - a[0], (a, b)
    if seg is None:
        return None
    a, b = seg
    return (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, (1 if b[1] >= a[1] else -1)


def with_still_props(arrays, atlas, frames, sprites, limit=6):
    """Copies of the layer strips with the props drawn in at the pose the lane holds under Reduce motion
    (a loop or bob on its first frame at its point, a path group in the middle of its longest visible
    span; emitters left out): every anchored sprite and the lane's High limit of travelling ones, so the thumbnail
    shows the sails, palm crowns, boats and herds the battle shows."""
    if atlas is None or not frames:
        return arrays
    out = {k: v.copy() for k, v in arrays.items()}
    moving, paths = [], 0      # job 6: every anchored sprite (sails, crowns, a bridge's leaf) and the first `limit` paths, as the lane draws
    for s in sprites:
        if s.get("kind") in ("loop", "bob"):
            moving.append(s)
        elif s.get("kind") == "path" and paths < limit:
            moving.append(s)
            paths += 1
    for sp in moving:
        layer = sp.get("layer")
        if layer not in out:
            continue
        items = []
        if sp["kind"] in ("loop", "bob"):
            items.append((sp["frames"][0], sp["at"][0], sp["at"][1], False))
        elif sp["kind"] == "path":
            p = _still_path_point(sp)
            if p is None:
                continue
            flip = sp.get("face", "motion") == "motion" and p[2] < 0
            for m in sp["group"]:
                dx = m.get("dx", 0)
                items.append((m["frames"][0], p[0] + (-dx if flip else dx), p[1] + m.get("dy", 0), flip))
        f = FRAMES[layer]
        lppl = f["ppl"]
        H, W = out[layer].shape[:2]
        for name, lx, ly, flip in items:
            fr = frames.get(name)
            if not fr:
                continue
            fx, fy, fw, fh, ax, ay, ppl = fr
            im = atlas.crop((fx, fy, fx + fw, fy + fh))
            if flip:
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
                ax = 1 - ax
            sw, sh = max(1, int(round(fw * lppl / ppl))), max(1, int(round(fh * lppl / ppl)))
            part = np.asarray(im.resize((sw, sh), Image.LANCZOS), dtype=np.float32) / 255.0
            px0 = int(round((lx - X0) * lppl - ax * sw))
            py0 = int(round((ly - f["yTop"]) * lppl - ay * sh))
            x0, y0, x1, y1 = max(0, px0), max(0, py0), min(W, px0 + sw), min(H, py0 + sh)
            if x1 <= x0 or y1 <= y0:
                continue
            out[layer][y0:y1, x0:x1] = sheet.over(part[y0 - py0:y1 - py0, x0 - px0:x1 - px0], out[layer][y0:y1, x0:x1])
    return out


NEUTRAL_GROUND = {
    "earth": dict(top=0x9C9478, path=0xA89E80, grass=0x7E8A56, face=0x6C6252),
    "deck": dict(top=0x8E8CA0, path=0x9A98AA, grass=0x6E6A88, face=0x4A4660),
}


# -- the scene ------------------------------------------------------------------------------------
class Scene:
    """One age's scenery. `pal`: colours for the haze and builders (skyTop, skyBottom, light, ...);
    `sky`: the daylight sky the game paints (hex strings: top, bottom, horizon, cloudTint, celestial,
    sunAt [x, y, r], stars, smog, night); `far`, `mid`, `back`: builders `fn(st, P)`; `props()`:
    returns (list of Prop, list of sprite specs); `hints`: celestial keep|own, weather ground|space, and
    skyGrade 0..1 (how strongly a light sky theme may grade the scene; pale or dark scenes take less).
    Every scene writes layer format 2 (round 3 retired format 1, the first five ages' old classics)."""

    def __init__(self, age, sid, pal, far, mid, back=None, sky=None, props=None, hints=None,
                 ground="earth", back_fade=26.0, look=None, paint=None, quality=None):
        self.age = age
        self.sid = sid
        self.pal = pal
        self.far = far
        self.mid = mid
        self.back = back
        self.sky = sky
        self.props = props
        self.hints = hints or {"celestial": "keep", "weather": "ground"}
        self.ground = ground
        self.back_fade = back_fade
        self.look = look or {}
        # (job 6) per layer, a 2D pass over the finished render: fn(arr, frame) -> RGBA (skypaint: clouds under the back
        # strip, soft cloud shadows over the far fields)
        self.paint = paint or {}
        # (job 6) a strip's starting WebP quality where a scene's detail needs the total budget's room elsewhere
        self.quality = quality or {}

    @property
    def key(self):
        return f"{self.age}.{self.sid}"


MAX_LIGHTS = 16


def compact_ambient(specs):
    """Ambient specs without their layer (the strip that holds them implies it), numbers rounded, and
    specs that differ only in position merged into one with `at: [[x, y], ...]`."""
    out, groups = [], {}
    for a in specs:
        b = {k: (round(v, 1) if isinstance(v, float) else v) for k, v in a.items() if k != "layer"}
        key = json.dumps({k: v for k, v in b.items() if k not in ("x", "y")}, sort_keys=True)
        if key in groups:
            g = groups[key]
            if "at" not in g:
                g["at"] = [[g.pop("x"), g.pop("y")]]
            g["at"].append([b["x"], b["y"]])
        else:
            groups[key] = b
            out.append(b)
    return out


def _num(v):
    """A number as short as the files allow: integral floats as ints, the rest to 2 decimals."""
    if isinstance(v, float):
        r = round(v, 2)
        return int(r) if r == int(r) else r
    return v


def frame_range(names):
    """A run of frames `a_0, a_1, ... a_n` as the range string "a_0-n" (the loader expands it); anything
    else stays a list."""
    import re
    if len(names) >= 3:
        m = [re.fullmatch(r"(.*_)(\d+)", n) for n in names]
        if all(m) and len({x.group(1) for x in m}) == 1:
            idx = [int(x.group(2)) for x in m]
            if idx == list(range(idx[0], idx[0] + len(idx))):
                return f"{m[0].group(1)}{idx[0]}-{idx[-1]}"
    return names


def compact_sprites(sprites):
    """Path group members without zero offsets or phases (the loader's defaults), frame runs as ranges,
    numbers rounded."""
    out = []
    for s in sprites:
        s = {k: (frame_range(v) if k == "frames" else v) for k, v in s.items()}
        if "group" in s:
            s["group"] = [{k: (frame_range(v) if k == "frames" else _num(v)) for k, v in m.items() if not (k in ("dx", "dy", "phase") and v == 0)}
                          for m in s["group"]]
        if "keys" in s:
            s["keys"] = [[_num(v) for v in k] for k in s["keys"]]
        if "at" in s:
            s["at"] = [_num(v) for v in s["at"]]
        out.append(s)
    return out


def compact_lights(lights):
    """At most MAX_LIGHTS light points, spread evenly over the scene, grouped by strip as [x, y, r]."""
    if len(lights) > MAX_LIGHTS:
        lights = sorted(lights, key=lambda l: l["x"])
        step = len(lights) / MAX_LIGHTS
        lights = [lights[int(i * step)] for i in range(MAX_LIGHTS)]
    out = {}
    for l in lights:
        out.setdefault(l["layer"], []).append([round(l["x"]), round(l["y"]), round(l["r"], 1)])
    return out


def layer_meta(layer, image, ambient):
    f = FRAMES[layer]
    return {"image": image, "x0": _num(X0), "width": _num(WIDTH), "yTop": _num(f["yTop"]), "height": _num(f["height"]), "pxPerLu": _num(f["ppl"]),
            "ambient": ambient}


def render_scene(sc, out, install=True, log=print):
    """Renders, finishes, packs and (optionally) installs one scene. Returns a size report dict."""
    tag = sc.key
    work = os.path.join(out, tag)
    os.makedirs(work, exist_ok=True)
    P = sc.pal
    arrays, meta, sizes, lights = {}, {}, {}, []
    order = [("back", sc.back), ("far", sc.far), ("mid", sc.mid)]
    lint.check_sources(log)
    kit.begin_scene()
    for layer, fn in order:
        if fn is None:
            continue
        st = Stage(layer)
        kit.begin_layer(layer)
        fn(st, P)
        lint.check_layer(sc, layer, log)
        raw = st.render(os.path.join(work, f"{layer}_raw.png"))
        arr = sheet.load(raw)
        os.remove(raw)
        if layer == "mid":
            arr, _ = sheet.outline(arr, None, *MID_OUTLINE, seed_inset_px=2)
        arr = finish_layer(arr, P, layer, look=sc.look.get(layer))
        if layer in sc.paint:
            fnp = sc.paint[layer]
            kw = {}
            if getattr(fnp, "wants_depth", False):      # (job 6) light and shade laid on the ground plan
                kw["depth"] = st.render_depth(os.path.join(work, f"{layer}_pos.exr"))
            if getattr(fnp, "wants_normals", False):    # (job 6) the forms lit from the sun at the side
                kw["normals"] = st.render_normals(os.path.join(work, f"{layer}_nrm.exr"))
            arr = fnp(arr, st.f, **kw)
        if layer == "back":
            arr = fade_bottom(arr, layer, sc.back_fade)
        arrays[layer] = arr
        dst = os.path.join(work, f"{layer}.webp")
        sizes[layer], q = save_webp_budget(arr, dst, BUDGET[layer], q=sc.quality.get(layer, 88))
        log(f"[{tag}.{layer}] {sizes[layer] / 1024:.1f} KB (q{q}), {len(st.ambient)} ambient, {len(st.lights)} lights")
        meta[layer] = layer_meta(layer, f"{layer}.webp", compact_ambient(st.ambient))
        if getattr(st, "marks", None):                   # (job 6) the HUD fit guard's tagged pieces
            meta[layer]["marks"] = st.marks
        lights += st.lights
    doc = {"version": 2, "age": sc.age, "scene": sc.sid, "sky": sc.sky}
    for layer in ("back", "far", "mid"):
        if layer in meta:
            doc[layer] = meta[layer]
    atlas, frames, sprites = None, {}, []
    if sc.props:
        props, sprites = sc.props()
    lint.check_anchors(sc, sprites, log)
    lint.check_lanes(sc, arrays, sprites, log)
    lint.check_falls(sc, log)
    if sc.props:
        atlas, frames = render_props(props, P, work, log, looks=sc.look)
        if atlas is not None:
            p = os.path.join(work, "props.webp")
            arr = np.asarray(atlas, dtype=np.float32) / 255.0
            sizes["props"], q = save_webp_budget(arr, p, BUDGET["props"], q=90)
            log(f"[{tag}.props] {sizes['props'] / 1024:.1f} KB (q{q}), {len(frames)} frames")
            doc["props"] = {"image": "props.webp", "frames": frames, "sprites": compact_sprites(sprites)}
    # (job 6, owner item 56) each far and mid strip's skyline, art and props: the runtime fits them under the HUD by it
    for layer, t in skyline.tops_for(doc, arrays).items():
        doc[layer]["top"] = t
    if lights:
        doc["lights"] = compact_lights(lights)
    doc["hints"] = sc.hints
    doc["thumb"] = "thumb.webp"
    sizes["thumb"], _ = thumbnail(sc.sky, with_still_props(arrays, atlas, frames, sprites), NEUTRAL_GROUND[sc.ground],
                                  os.path.join(work, "thumb.webp"))
    text = json.dumps(doc, separators=(",", ":"))
    with open(os.path.join(work, "layers.json"), "w") as fh:
        fh.write(text)
    sizes["json"] = len(text.encode())
    total = sum(sizes.values())
    rule = {layer: round(color_rule_share(arrays[layer]) * 100, 2) for layer in arrays}
    log(f"[{tag}] total {total / 1024:.1f} KB of {BUDGET['total'] // 1024} KB; colour rule {rule} %")
    if install:
        dest = os.path.join(REPO, "public", "art", "backdrops", sc.age, sc.sid)
        os.makedirs(dest, exist_ok=True)
        for name in os.listdir(work):
            if name.endswith(".webp") or name == "layers.json":
                shutil.copyfile(os.path.join(work, name), os.path.join(dest, name))
    return {"scene": tag, "version": 2, "sizes": sizes, "total": total, "rule": rule}
