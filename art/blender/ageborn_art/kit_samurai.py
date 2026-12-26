"""Samurai Age (`shogun`) body kit: the art pilot (docs/design-history/item15-samurai-age.md 6.1-6.4 and 6.11, the
cultural review's art guards in item15-samurai-cultural-review.md).

The age's look in one place, so the starters and every later troop share it:

  palette       lacquer black, aged cedar, undyed hemp, plaster white, iron grey, indigo-grey, plum, a muted lacquer
                red, pale old gold; gold leaf, vermilion and persimmon as small accents only
  face row      `heads.AGE["shogun"]`, added here at import (shared kit, round eyes, the normal tone range, mixed hair:
                topknots and cropped heads; moustaches and beards on grown men)
  crests        the two side marks as fixed vector shapes: a plaster-white empty ring (the player) and a plain diamond
                outline (the enemy), never a filled disc, a sun or rays; `crest_kind(rig)` picks one
  sashimono     the back banner: the whole team field, flat cloth on a cedar pole, the side's crest on it
  kabuto        the samurai helmet: a lacquered bowl with ridges, a short peak clear of the eyes, a medium laced neck
                guard with small turned-back flaps, and a crest of our own shapes (a gilt bamboo culm, a half-open fan;
                never a crescent, and no pair of side horns: they read as cat ears)
  jingasa       the foot soldier's war hat: low, wide and shallow, lacquered, rivet lines, a team band, the side's mark
                on the front and a chin cord (never the peaked "coolie" cone)
  cuirasses     the samurai's close laced cuirass (lacing team-dark, lacquer lames between) with a laced flared skirt
                and smaller squared shoulder guards; the ashigaru's plain black plate cuirass with sparse paired team
                cords and no shoulder boards
  katana, saya  a curved two-hand sword with a bright blade and a hamon line; a lacquer scabbard worn edge-up
  legs          hakama or short trousers, iron shin guards, straw sandals over dark tabi
  native horse  the stocky native breed: short legs, a round barrel, a thick neck, a big head, a heavy mane and forelock

No hand shields anywhere in the age. Every number is in lu at rest, character space (x forward, y away from the
camera, z up), the same space as kit_medieval's biped (`skeleton_v3`).

Team crests and shared sheets: the unit sheets are shared by both teams (a grey team pass tinted at runtime), so a
per-side crest cannot live in the sheet. The pilot renders each side with its own crest (`AGEBORN_CREST=ring|diamond`
or `rig.crest`); a shipping age needs a runtime crest overlay spot (like the level marks). See
docs/reports/cloud-samurai-pilot.md.
"""
import math
import os

from . import face as F
from . import heads as H
from . import look
from .geometry import Geo

# -- palette (design 6.1) ----------------------------------------------------------------------------------------
# Review round 1 (item 7): at #23201F the samurai sat a value step under their neighbours (36-37% of pixels under
# luminance 0.2 against 16-25%). The lacquer is lifted a step, so each plate's designed highlight shows at 62 px; it
# stays the age's black, the darkest large colour in the game.
LACQUER = "#312C2A"
LACQUER_HI = "#6A615B"    # the lacquer's lit edge (a polished rim on plates and the hat)
CEDAR = "#6E5644"
CEDAR_DK = "#54412F"
HEMP = "#C9BFA8"
HEMP_DK = "#9C927C"
PLASTER = "#ECE7DB"
IRON = "#666B72"
IRON_HI = "#8D939B"
INDIGO = "#5A5F6B"
INDIGO_DK = "#474B55"
PLUM = "#4E3247"
RED = "#6E4A44"
OLDGOLD = "#B5A67F"
GOLD = "#C9A54A"          # accent: rivet heads, a crest's edge, the habaki
VERMILION = "#B5482F"     # accent: the cross-knots on the bottom lame
PERSIMMON = "#8F4A3E"
TABI = "#4C4846"
BLADE = "#D7DDE4"
BLADE_HI = "#F4F7FA"
BLADE_DK = "#8F99A4"
WRAP = "#C4BBA6"          # the hilt's cord wrap: pale silk, so the hilt reads as a light line at 62 px
SAME = "#DCD5C4"          # the ray-skin under the wrap

KINDS = {LACQUER: "wood", LACQUER_HI: "wood", CEDAR: "wood", CEDAR_DK: "wood", HEMP: "cloth", HEMP_DK: "cloth",
         PLASTER: "cloth", IRON: "iron", IRON_HI: "iron", INDIGO: "cloth", INDIGO_DK: "cloth", PLUM: "cloth",
         RED: "cloth", OLDGOLD: "gold", GOLD: "gold", VERMILION: "gold", PERSIMMON: "cloth", TABI: "cloth",
         BLADE: "iron", BLADE_HI: "iron", BLADE_DK: "iron", WRAP: "cloth", SAME: "bone", "team": "cloth"}

# -- the face row (shared heads kit; the review's face guard: round eyes, the normal tone range, mixed hair) --------
H.AGE.setdefault("shogun", {
    "bruiser": dict(hair="crop", moustache="bushy", beard="short", tone="tan"),
    "lean": dict(hair="topknot", moustache="droopy", beard="goatee", tone="warm"),
    "round": dict(hair="crop", beard="stubble", tone="olive"),
    "youth": dict(hair="mop", tone="fair"),
    "elder": dict(hair="receding", moustache="droopy", beard="long", hair_col="grey", tone="tan"),
})


# -- crests --------------------------------------------------------------------------------------------------------
def crest_kind(rig):
    """The side's mark for this render: "ring" (the player) or "diamond" (the enemy)."""
    k = getattr(rig, "crest", None) or os.environ.get("AGEBORN_CREST", "ring")
    return "diamond" if k == "diamond" else "ring"


def crest_geo(c, r, kind, w=None, y=None, depth=0.5, n=20):
    """The side's mark as a flat outline facing the camera (-Y), centred at c (x, y, z): an empty ring of radius r
    (stroke w) or a plain diamond outline of the same size. Never filled."""
    cx, cy, cz = c
    y = cy if y is None else y
    w = w or max(0.9, 0.24 * r)
    g = Geo()
    if kind == "diamond":
        pts = [(cx, cz + r * 1.12), (cx + r * 0.92, cz), (cx, cz - r * 1.12), (cx - r * 0.92, cz)]
        for (x0, z0), (x1, z1) in zip(pts, pts[1:] + pts[:1]):
            L = math.hypot(x1 - x0, z1 - z0)
            nx, nz = -(z1 - z0) / L * w * 0.5, (x1 - x0) / L * w * 0.5
            ex, ez = (x1 - x0) / L * w * 0.5, (z1 - z0) / L * w * 0.5     # mitre the corners a little
            g.slab([(x0 - nx - ex, z0 - nz - ez), (x1 - nx + ex, z1 - nz + ez), (x1 + nx + ex, z1 + nz + ez),
                    (x0 + nx - ex, z0 + nz - ez)], y, depth)
        return g
    ro, ri = r + w * 0.5, r - w * 0.5
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1.04) / n
        g.slab([(cx + ri * math.cos(a0), cz + ri * math.sin(a0)), (cx + ro * math.cos(a0), cz + ro * math.sin(a0)),
                (cx + ro * math.cos(a1), cz + ro * math.sin(a1)), (cx + ri * math.cos(a1), cz + ri * math.sin(a1))],
               y, depth)
    return g


# -- the back banner (sashimono) -----------------------------------------------------------------------------------
def sashimono(rig, parent, foot, top_z, flag=(13.0, 24.0), crest_r=3.6, name="banner", y=4.0, crest=None,
              max_deg=9.0, gain=1.0):
    """A cedar pole held at the back (two lacquer holders), a crossbar at its top and a flat team flag hanging from
    the crossbar behind the pole: the age's team field. `foot` (x, z) is where the pole leaves its lower holder.
    The flag carries the side's crest (`crest` or crest_kind(rig)). The pole, the flag and the crest ride one
    follow-through joint `name` from the upper holder, so the banner lags the body; returns (pivot, tip)."""
    fx, fz = foot
    pivot = (fx, y, fz + 8.0)
    tip = (fx, y, top_z)
    rig.secondary(name, parent, pivot, tip, max_deg=max_deg, gain=gain)
    # the holders on the back (the lower cup and the upper bracket), lacquer on the parent
    g = Geo().capsule((fx, y, fz - 1.0), (fx, y, fz + 2.6), 1.7, 1.6)
    g.blob((fx + 1.8, y, fz + 8.0), (2.2, 1.6, 1.3), p=3.0)
    rig.part(parent, g, LACQUER, finish="gloss", outline=0.6)
    # the pole in the upper holder up to the crossbar (pale cedar)
    g = Geo().capsule((fx, y, fz - 0.5), (fx, y, top_z + 1.2), 0.95, 0.85)
    rig.part(name, g, CEDAR, outline=0.6)
    fw, fh = flag
    g = Geo().capsule((fx + 1.2, y, top_z), (fx - fw - 0.6, y, top_z), 0.75)
    rig.part(name, g, CEDAR, outline=0.5)
    # the flag: flat cloth from the crossbar down beside the pole, a hoist sleeve along the pole (team-dark: the
    # team field in two tones), a team-dark hem
    x0, x1 = fx - fw, fx - 0.9
    z0, z1 = top_z - fh, top_z - 0.6
    flagg = Geo().slab([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y, 0.9)
    rig.part(name, flagg, team=True, outline=0.8)
    g = Geo().slab([(x1 - 1.8, z0 - 0.2), (x1 + 0.4, z0 - 0.2), (x1 + 0.4, z1 + 0.2), (x1 - 1.8, z1 + 0.2)], y, 1.3)
    look.team_part(rig, name, g, outline=0)
    g = Geo().slab([(x0 - 0.2, z0 - 0.3), (x1 - 1.8, z0 - 0.3), (x1 - 1.8, z0 + 1.6), (x0 - 0.2, z0 + 1.6)], y, 1.2)
    look.team_part(rig, name, g, outline=0)
    kind = crest or crest_kind(rig)
    cg = crest_geo(((x0 + x1 - 1.8) / 2, y, (z0 + 1.6 + z1) / 2 + 1.2), crest_r, kind, y=y - 0.75, depth=0.4)
    rig.part(name, cg, PLASTER, outline=0, highlight=False)
    return pivot, tip


# -- helmets -------------------------------------------------------------------------------------------------------
def _ridges(g, c, radii, n=7, r=0.45, a0=-150.0, a1=-30.0, top=0.94, stop=None):
    """Raised ridges down a helmet bowl (the plates' riveted seams): meridians on the ellipsoid at azimuths a0..a1
    (the camera's half), from near the crown to the rim. `stop` = (dx, dy, radius): each ridge ends where it reaches
    that horizontal distance from the vertical axis at c + (dx, dy) (a crown ring it runs up to)."""
    cx, cy, cz = c
    rx, ry, rz = radii
    for k in range(n):
        az = math.radians(a0 + (a1 - a0) * k / max(1, n - 1))
        el_top = 90 * top
        if stop is not None:
            sx, sy, sr = stop

            def gap(el_deg):
                e = math.radians(el_deg)
                return math.hypot(1.02 * rx * math.cos(e) * math.cos(az) - sx,
                                  1.02 * ry * math.cos(e) * math.sin(az) - sy) - sr
            if gap(el_top) < 0:
                lo, hi = 8.0, el_top
                for _ in range(32):
                    mid = 0.5 * (lo + hi)
                    lo, hi = (mid, hi) if gap(mid) >= 0 else (lo, mid)
                el_top = lo
        pts = []
        for j in range(7):
            el = math.radians(8 + (el_top - 8) * j / 6)
            pts.append((cx + 1.02 * rx * math.cos(el) * math.cos(az), cy + 1.02 * ry * math.cos(el) * math.sin(az),
                        cz + 1.02 * rz * math.sin(el)))
        for p, q in zip(pts, pts[1:]):
            g.capsule(p, q, r, r, segs=6, rings=2)
    return g


def kabuto(rig, joint, c=(1.5, 0.0, 55.4), r=(12.6, 12.3, 10.6), crest="culm", laced=True, flaps=True,
           guard_lames=3):
    """The samurai helmet on `joint`: a lacquered bowl (its rim at c's z) with ridges running up to a low gold crown
    ring (tehen) round a dark opening, a short peak lifted clear of the eyes, a medium flared neck guard of
    `guard_lames` laced lames (team-dark lacing, lacquer edges) open at the face from the ear forward, two small
    turned-back flaps at its front edges behind the cheek, and the crest (`culm`: a single front crest, a gilt bamboo
    culm, two nodes and a flat-cut top, no leaf; `fan`: a plain half-open fan turned to the camera; None).

    Review round 1 (docs/feedback/samurai-pilot.md items 3 and 4): the two side horns read as cat ears, and the peak
    and the flaps covered the near eye. The face must keep its eye white and pupil at 62 px, as under every Medieval
    helmet, so the peak sits above the brow and the guard opens behind the cheek."""
    cx, cy, cz = c
    rx, ry, rz = r
    g = Geo().blob((cx, cy, cz), (rx, ry, rz), p=2.15)
    g.clip((0, 0, cz - 0.2), (0, 0, -1))
    rig.part(joint, g, LACQUER)
    # the crown ring (tehen): a low, thin gold rim round a dark opening, set almost flush in the crown as the ring
    # fitting round a real helmet's crown hole is. Review round 3 (F1) found a pale disc in it; two things made it:
    # - Geo.lathe closes a profile's last ring with a flat face, so a flat gold metal cap covered the opening, and any
    #   face turned up on a metal part takes the white highlight (+Z is 27 deg from HIGHLIGHT_DIR, inside the metal
    #   threshold). Now the ring is open: the metal band shows only its near-upright outer wall (no highlight), the
    #   rolled lip over it is plain lit gold (no highlight, no grazing rim), the opening is a flat dark lacquer plug
    #   0.2 lu under the lip, and the band's and the lip's closing faces lie under the plug.
    # - The detail standard's 2D top rim (look2d.top_rim, L3) repaints the top 1.35 lu of the silhouette with a lifted
    #   copy of the colour beneath (here the bowl's grey and its white ridges). Standing 1.3 lu proud of the crown,
    #   the ring was the silhouette's top, so the rim turned its whole top into a pale cap on a gold band. Now the lip
    #   stands 0.3 lu proud of the crown point (the plug 0.1, so the bowl never shows through it): the rim runs over
    #   the crown as on every helmet, with no bump to make a cap, and the ring keeps its gold rim and dark centre.
    # The ridges end at the ring (stop), so none pokes through the plug.
    tx, tr = cx - 0.8, 2.80                              # the ring's axis (a little behind the crest) and outer radius
    g = _ridges(Geo(), (cx, cy, cz), (rx, ry, rz), n=5, r=0.32, a0=-150, a1=-30, stop=(tx - cx, 0.0, tr + 0.16))
    rig.part(joint, g, LACQUER_HI, finish="gloss", outline=0)
    t0 = (tx, cy, cz + rz - 1.0)                         # the lathe origin, 1 lu under the crown: the band's foot
    g = Geo().lathe([(2.35, 0.0), (2.75, 0.45), (2.72, 1.05), (1.90, 1.05)], t0, segs=18)
    rig.part(joint, g, GOLD, finish="metal", outline=0.5)
    g = Geo().lathe([(2.72, 1.0), (tr, 1.12), (2.64, 1.24), (2.30, 1.30), (2.00, 1.22), (1.90, 0.9)], t0, segs=18)
    rig.part(joint, g, GOLD, outline=0.3, highlight=False)
    g = Geo().lathe([(0.0, 0.4), (2.0, 0.4), (2.0, 1.10), (0.0, 1.10)], t0, segs=18)
    rig.part(joint, g, LACQUER, outline=0, highlight=False)
    # the brow band and the short peak (mabizashi): a thin lit lip standing out level from the band, its front tipped
    # up a little, so it shades the brow but never the eye
    g = Geo().lathe([(rx * 1.0, 0), (rx * 1.04, 0.4), (rx * 1.04, 1.9), (rx * 1.0, 2.3)], (cx, cy, cz - 0.4), segs=28,
                    squash=(1.0, ry / rx))
    rig.part(joint, g, LACQUER_HI, finish="gloss", outline=0.4)
    g = Geo().blob((cx + rx * 0.80, cy, cz + 1.2), (4.2, ry * 0.86, 0.75), p=2.4, rot=(0, -8, 0))
    g.clip((cx + rx * 0.42, 0, 0), (-1, 0, 0))
    rig.part(joint, g, LACQUER_HI, finish="gloss", outline=0.5)
    # the neck guard: lames stepping out and down round the back and sides, open at the face from the ear forward
    zt = cz - 0.2
    open_x = cx - rx * 0.10
    for k in range(guard_lames):
        z1 = zt - 3.0 * k
        z0 = z1 - 3.4
        ra, rb = rx * (1.02 + 0.07 * k), rx * (1.09 + 0.07 * k)
        lame = Geo().lathe([(ra, 0.0), (rb, 3.4 * 0.85), (rb - 0.2, 3.4)], (cx - 0.6, cy, z0), segs=30,
                           squash=(1.0, ry / rx))
        lame.clip((open_x - 0.6 * k, 0, 0), (1, 0, 0))
        if laced:
            look.team_part(rig, joint, lame)
        else:
            rig.part(joint, lame, LACQUER, finish="gloss")
        edge = Geo().lathe([(ra - 0.15, -0.4), (ra + 0.35, 0.0), (ra + 0.1, 0.5)], (cx - 0.6, cy, z0), segs=30,
                           squash=(1.0, ry / rx))
        edge.clip((open_x - 0.6 * k, 0, 0), (1, 0, 0))
        rig.part(joint, edge, LACQUER, finish="gloss", outline=0)
    if flaps:
        # the small turned-back flaps (fukigaeshi) at the guard's front edges, high on the temple behind the cheek:
        # lacquer, a gold rim
        for sy in (-1, 1):
            y = cy + sy * ry * 1.0
            g = Geo().blob((open_x - 0.4, y, zt - 1.0), (2.2, 0.8, 2.6), p=3.0, rot=(sy * 18, -10, 0))
            rig.part(joint, g, LACQUER, finish="gloss", outline=0.6)
            g = Geo().blob((open_x + 0.9, y - sy * 0.4, zt - 1.0), (0.7, 0.6, 2.3), p=2.4, rot=(sy * 18, -10, 0))
            rig.part(joint, g, GOLD, finish="metal", outline=0)
    if crest == "culm":
        # a single front crest: a gilt bamboo culm standing on the brow plate and leaning forward, two raised nodes
        # and a flat-cut top. An object from the age's own kit (design 6.3), drawn in the side plane so it reads at
        # 62 px as one upright shape: never a crescent or a disc, and no leaf (a leaf, swept back or forward, made a
        # second point that read as antlers or ears at 62 px).
        bx, bz = cx + rx * 0.86, cz + 1.4
        g = Geo().blob((bx - 0.6, cy - 0.4, bz + 0.4), (2.4, 2.6, 1.9), p=2.6)
        rig.part(joint, g, LACQUER_HI, finish="gloss", outline=0.5)            # the brow plate
        # review round 2 nit: at 1.75 lu the culm's outer outline rounded it into a lobe; taller and slimmer, with
        # nodes that stand out of its line, it keeps the read of a cut bamboo stem at 62 px
        lean = math.radians(10.0)
        L, rr = 16.5, 1.4
        d = (math.sin(lean), math.cos(lean))
        p0 = (bx, cy - 1.2, bz + 0.6)

        def along(t, off=0.0):
            return (p0[0] + d[0] * L * t + d[1] * off, p0[1], p0[2] + d[1] * L * t - d[0] * off)
        g = Geo().capsule(along(0.0), along(1.0), rr, rr * 0.92, segs=10, rings=2)
        rig.part(joint, g, OLDGOLD, finish="metal", outline=0.35)
        g = Geo()
        for t in (0.36, 0.70):                                                   # the nodes, a lit gold ring each
            g.lathe([(rr * 0.98, -0.5), (rr * 1.45, 0.0), (rr * 0.98, 0.5)], along(t), along(t + 0.1), segs=10)
        tip = along(1.0)
        g.lathe([(rr * 0.95, -0.3), (rr * 1.12, 0.0), (rr * 0.6, 0.35)], tip, along(1.05), segs=10)
        rig.part(joint, g, GOLD, finish="metal", outline=0)
    elif crest == "fan":
        # a plain half-open fan rising from a brow plate: a sector of 96 degrees with its ribs, never a disc
        px, pz = cx + rx * 0.78, cz + 3.0
        g = Geo().blob((px, cy, pz - 0.2), (1.5, 3.0, 1.8), p=2.6)
        rig.part(joint, g, LACQUER_HI, finish="gloss", outline=0.5)
        R = 9.6
        a0, a1 = 58.0, 154.0
        pts = [(px, pz)] + [(px + R * math.cos(math.radians(a0 + (a1 - a0) * i / 8)),
                             pz + R * math.sin(math.radians(a0 + (a1 - a0) * i / 8))) for i in range(9)]
        g = Geo().slab(pts, cy - 0.4, 0.8)
        rig.part(joint, g, OLDGOLD, finish="metal", outline=0.6)
        g = Geo()
        for i in range(1, 8):
            a = math.radians(a0 + (a1 - a0) * i / 8)
            g.capsule((px + 1.6 * math.cos(a), cy - 0.95, pz + 1.6 * math.sin(a)),
                      (px + (R - 0.9) * math.cos(a), cy - 0.95, pz + (R - 0.9) * math.sin(a)), 0.32, 0.32, segs=6,
                      rings=2)
        rig.part(joint, g, CEDAR_DK, outline=0, highlight=False)


def _prof_z(prof, r):
    """Height and slope (dz/dr) of a lathe profile [(radius, height)] at radius r (linear between its points, as the
    lathe builds it)."""
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        if min(r0, r1) <= r <= max(r0, r1) and r0 != r1:
            k = (z1 - z0) / (r1 - r0)
            return z0 + k * (r - r0), k
    raise ValueError(f"radius {r:.2f} is off the profile")


def _view_axes(rig):
    """The sprite camera's right, up and forward directions in character space (the root carries the view yaw)."""
    from mathutils import Matrix, Vector
    from . import config as C
    e = math.radians(C.CAMERA_ELEVATION_DEG)
    m = Matrix.Rotation(-getattr(rig, "yaw", 0.0), 3, "Z")
    return (m @ Vector((1.0, 0.0, 0.0)), m @ Vector((0.0, math.sin(e), math.cos(e))),
            m @ Vector((0.0, math.cos(e), -math.sin(e))))


def seat_mark(rig, geo, at, normal, lift=0.3, depth=0.3):
    """Lay a mark built facing the camera at the origin (crest_geo: the XZ plane, its face toward -Y) onto a surface:
    each point moves along the camera's line of sight onto the tangent plane at `at` (normal `normal`, outward),
    `lift` above it, and the slab's depth runs along the normal. Seen from the sprite camera the mark keeps the fixed
    asset's exact outline (a true ring, a true diamond), whatever the slope; on a convex surface the tangent plane lies
    above the surface everywhere, so no part of the mark sinks into it."""
    import bmesh
    from mathutils import Matrix, Vector
    rt, up, fw = _view_axes(rig)
    n = Vector(normal).normalized()
    fn = fw.dot(n)
    if fn > -0.2:
        raise ValueError("the mark's surface faces away from the camera")
    ax = rt - fw * (rt.dot(n) / fn)
    az = up - fw * (up.dot(n) / fn)
    o = Vector(at) + n * (lift + depth / 2)
    m = Matrix(((ax.x, -n.x, az.x, o.x), (ax.y, -n.y, az.y, o.y), (ax.z, -n.z, az.z, o.z), (0.0, 0.0, 0.0, 1.0)))
    bmesh.ops.transform(geo.bm, matrix=m, verts=geo.bm.verts)
    return geo


def jingasa(rig, joint, c=(1.6, 0.0, 55.6), R=17.2, h=5.4, crest=None, yaw_mark=-38.0, mark_r=2.7):
    """The foot soldier's war hat on `joint`: low, wide and shallow (rim radius R, crown h above the rim at c),
    lacquered, with rivet lines, a team band and the side's mark on the band's front-near face, and a hemp chin cord.

    Review round 2 (F1): the mark stood on a plane cutting into the slope, so the hat and the band buried half of it
    (an open arc, a caret). It is now laid on the band's real surface (`seat_mark`): centred on the band as the camera
    sees it, lifted off it along the local normal, the whole ring or diamond in view, and no rivet under it."""
    from mathutils import Euler, Vector
    cx, cy, cz = c
    tilt = Euler((0.0, math.radians(-5.0), 0.0), "XYZ").to_matrix()    # the hat's forward tip (lathe rot below)
    # lathe profiles run from the bottom up: build the hat as an outer shell and an underside
    outer = [(R * 0.98, -0.7), (R, 0.0), (R * 0.95, h * 0.10), (R * 0.72, h * 0.42), (R * 0.42, h * 0.78),
             (R * 0.16, h + 0.2), (0.0, h + 0.35)]
    g = Geo().lathe(outer, (cx, cy, cz), segs=36, rot=(0, -5, 0))
    under = Geo().lathe([(0.0, 0.6), (R * 0.40, 0.3), (R * 0.72, -0.35), (R * 0.98, -0.72)], (cx, cy, cz), segs=36,
                        rot=(0, -5, 0))
    rig.part(joint, g, LACQUER)
    rig.part(joint, under, LACQUER_HI, outline=0)
    # the team band round the hat's slope, wide (bright team: the hat's share of the team zone, a body cue that
    # survives a crowd)
    band_prof = [(R * 0.95 + 0.25, h * 0.08), (R * 0.72 + 0.25, h * 0.42), (R * 0.40 + 0.25, h * 0.80)]
    band = Geo().lathe(band_prof, (cx, cy, cz), segs=36, rot=(0, -5, 0))
    rig.part(joint, band, team=True, outline=0)

    def on_band(r, az):
        """A point of the band's surface at radius r, azimuth az (radians), and its outward normal."""
        z, k = _prof_z(band_prof, r)
        p = Vector((cx, cy, cz)) + tilt @ Vector((r * math.cos(az), r * math.sin(az), z))
        return p, tilt @ Vector((-k * math.cos(az), -k * math.sin(az), 1.0)).normalized()

    # the side's mark: centred between the band's upper and lower edges as the camera sees them (the band is about
    # 7.5 lu tall on screen there), so the fixed ring or diamond sits whole on the band
    rt, up, fw = _view_axes(rig)
    a = math.radians(yaw_mark)
    lo, hi = band_prof[-1][0] + 0.05, band_prof[0][0] - 0.05

    def scr(p):
        return Vector((p.dot(rt), p.dot(up)))

    def gap(r):
        s = scr(on_band(r, a)[0])
        d_in = min((scr(on_band(lo, a + math.radians(b))[0]) - s).length for b in range(-40, 41, 2))
        d_out = min((scr(on_band(hi, a + math.radians(b))[0]) - s).length for b in range(-40, 41, 2))
        return d_in, d_out
    r_lo, r_hi = lo, hi
    for _ in range(24):                                   # bisect: the radius where both edges are equally far
        r_mid = (r_lo + r_hi) / 2
        d_in, d_out = gap(r_mid)
        r_lo, r_hi = (r_mid, r_hi) if d_in < d_out else (r_lo, r_mid)
    room = min(gap(r_mid))
    kind = crest or crest_kind(rig)
    w = 1.0
    reach = mark_r * (1.12 if kind == "diamond" else 1.0) + w / 2
    if reach > room - 0.3:
        raise ValueError(f"the war hat's mark ({reach:.1f} lu) does not fit on the band ({room:.1f} lu)")
    mp, mn = on_band(r_mid, a)
    # rivet lines: radial rows of small iron heads on the camera half, none under the mark
    g = Geo()
    for az in (-160, -128, -96, -64, -32, 0):
        b = math.radians(az)
        for t in (0.26, 0.44, 0.86):
            rr = R * (0.16 + (0.95 - 0.16) * t)
            zz = h + 0.2 - (h + 0.1) * (t ** 1.15) + 0.35
            p = Vector((cx + rr * math.cos(b), cy + rr * math.sin(b), cz + zz))
            if (scr(p) - scr(mp)).length < reach + 1.0:
                continue
            g.sphere(tuple(p), 0.55, cuts=2)
    rig.part(joint, g, IRON_HI, finish="metal", outline=0)
    g = Geo().lathe([(1.9, 0.0), (1.6, 0.9), (0.0, 1.3)], (cx, cy, cz + h + 0.1), segs=12)
    rig.part(joint, g, IRON_HI, finish="metal", outline=0.4)              # the crown boss
    mg = crest_geo((0.0, 0.0, 0.0), mark_r, kind, w=w, y=0.0, depth=0.3, n=24)   # the fixed asset, never a dot
    seat_mark(rig, mg, mp, mn, lift=0.3, depth=0.3)
    rig.part(joint, mg, PLASTER, outline=0, highlight=False)


def chin_cord(rig, joint, pts, r=0.55, fill=HEMP):
    g = Geo()
    for a, b in zip(pts, pts[1:]):
        g.capsule(a, b, r, r, segs=6, rings=2)
    rig.part(joint, g, fill, outline=0.4)


# -- cuirasses -----------------------------------------------------------------------------------------------------
TORSO_C = (0.0, 0.0, 28.5)
TORSO_R = (11.2, 10.2, 11.6)


def _band(center, radii, z0, z1, p=2.3, taper=(1.1, 0.95), grow=0.3):
    g = Geo().blob(center, tuple(v + grow for v in radii), p=p, taper=taper)
    g.clip((0, 0, z1), (0, 0, 1))
    g.clip((0, 0, z0), (0, 0, -1))
    return g


def laced_cuirass(rig, joint, center=TORSO_C, radii=TORSO_R, top=36.4, bottom=19.6, lames=4, knots=True):
    """The samurai's close laced cuirass: a lacquer breastplate on top (pale gold rim), then `lames` laced lames to
    the waist (team-dark lacing, a lacquer edge between each), cross-knots on the bottom lame. Returns the body geo's
    Face for decals."""
    body = Geo().blob(center, radii, p=2.3, taper=(1.1, 0.95))
    body.clip((0, 0, top), (0, 0, 1))
    bface = F.Face(rig, joint, [body])
    rig.part(joint, body, LACQUER, finish="gloss")
    zb = top - 5.2                                        # the breastplate's lower edge
    step = (zb - bottom) / lames
    for k in range(lames):
        z1 = zb - k * step
        z0 = z1 - step + 0.9
        look.team_part(rig, joint, _band(center, radii, z0, z1, grow=0.28))
    for k in range(lames + 1):                            # the lames' lacquer edges, lit
        z = zb - k * step
        rig.part(joint, _band(center, radii, z - 0.45, z + 0.45, grow=0.42), LACQUER_HI, finish="gloss", outline=0)
    rig.part(joint, _band(center, radii, top - 1.0, top, grow=0.5), OLDGOLD, finish="metal", outline=0.4)
    if knots:
        g = Geo()
        for x in (-6.0, -2.0, 2.0, 6.0, 9.6):
            c = bface.hit(x, bottom + step * 0.45)
            bface.stroke(g, c, [(-0.9, -0.9), (0.9, 0.9)], 0.55, 0.45)
            bface.stroke(g, c, [(-0.9, 0.9), (0.9, -0.9)], 0.55, 0.45)
        rig.part(joint, g, VERMILION, outline=0, highlight=False)
    return bface


def plate_cuirass(rig, joint, center=TORSO_C, radii=TORSO_R, top=36.2, cords=((-3.0, 2.0), (5.0, 2.0))):
    """The ashigaru's plain black plate cuirass: lacquer in four riveted horizontal lames, each with a lit upper edge
    (the plates read at 62 px instead of one dark mass, review round 1 item 7), a lit rim, and sparse paired team
    cords down its front (`cords`: (x, gap) of each pair, screen lu)."""
    body = Geo().blob(center, radii, p=2.4, taper=(1.08, 0.96))
    body.clip((0, 0, top), (0, 0, 1))
    bface = F.Face(rig, joint, [body])
    rig.part(joint, body, LACQUER, finish="gloss")
    rig.part(joint, _band(center, radii, top - 1.0, top, p=2.4, taper=(1.08, 0.96), grow=0.45), LACQUER_HI,
             finish="gloss", outline=0)
    lames = (32.6, 29.2, 25.8, 22.4)
    for z in lames:
        rig.part(joint, _band(center, radii, z - 0.55, z + 0.55, p=2.4, taper=(1.08, 0.96), grow=0.35), LACQUER_HI,
                 finish="gloss", outline=0)
    g = Geo()
    for x in (-8.0, -4.0, 0.0, 4.0, 8.0):
        for z in lames[1:]:
            g.sphere(bface.hit(x, z) - bface.view * 0.3, 0.42, cuts=2)
    rig.part(joint, g, IRON_HI, finish="metal", outline=0)
    from units import medieval_w2 as MW
    g = Geo()
    for x, gap in cords:
        for dx in (-gap / 2, gap / 2):
            MW.ribbon(g, bface, [(x + dx, top - 1.6), (x + dx + 0.3, 27.0), (x + dx + 0.5, 21.6)], 1.15, 0.5)
    look.team_part(rig, joint, g, outline=0)
    return bface


def kusazuri(rig, joint, top=20.4, bottom=10.0, r_top=11.6, r_bot=14.4, lames=3, laced=True, splits=7,
             center_x=0.6):
    """The flared skirt of tassets hanging from the waist: `lames` rows (team-dark lacing with lacquer edges, or
    plain lacquer), split into panels by lacquer gaps."""
    h = (top - bottom) / lames
    for k in range(lames):
        z1 = top - k * h
        z0 = z1 - h + 0.6
        t0, t1 = (top - z0) / (top - bottom), (top - z1) / (top - bottom)
        r0, r1 = r_top + (r_bot - r_top) * t0, r_top + (r_bot - r_top) * t1
        g = Geo().lathe([(r0, 0.0), (r1, z1 - z0)], (center_x, 0.0, z0), segs=32, squash=(1.0, 0.93))
        if laced:
            look.team_part(rig, joint, g)
        else:
            rig.part(joint, g, LACQUER, finish="gloss")
        e = Geo().lathe([(r0 + 0.1, -0.3), (r0 + 0.45, 0.2), (r0 + 0.1, 0.6)], (center_x, 0.0, z0), segs=32,
                        squash=(1.0, 0.93))
        rig.part(joint, e, LACQUER_HI, finish="gloss", outline=0)
    g = Geo()
    for i in range(splits):
        a = math.radians(-170 + 160 * i / max(1, splits - 1))
        p0 = (center_x + (r_top + 0.3) * math.cos(a), (r_top + 0.3) * 0.93 * math.sin(a), top - 0.4)
        p1 = (center_x + (r_bot + 0.3) * math.cos(a), (r_bot + 0.3) * 0.93 * math.sin(a), bottom + 0.2)
        g.capsule(p0, p1, 0.42, 0.5, segs=6, rings=2)
    rig.part(joint, g, LACQUER, outline=0, highlight=False)


def sode(rig, joint, at, size=(9.0, 10.0), lames=4, laced=True, tilt=8.0):
    """A small squared shoulder guard hanging over the upper arm (samurai class only): a slightly curved plate,
    laced in team-dark with lacquer lames, a lit top edge. `at` is its top-centre (x, y, z)."""
    x, y, z = at
    w, hh = size
    g = Geo().blob((x, y, z - hh / 2), (w / 2, 1.3, hh / 2), p=4.0, rot=(0, tilt, 0))
    if laced:
        look.team_part(rig, joint, g, outline=0.7)
    else:
        rig.part(joint, g, LACQUER, finish="gloss", outline=0.7)
    gl = Geo()
    side = -1.0 if y < 0 else 1.0
    for k in range(lames + 1):
        zz = z - 0.6 - k * (hh - 1.2) / lames
        dx = math.tan(math.radians(tilt)) * (zz - (z - hh / 2))
        gl.capsule((x - w / 2 + 0.5 + dx, y + side * 1.35, zz), (x + w / 2 - 0.5 + dx, y + side * 1.35, zz), 0.5, 0.5,
                   segs=6, rings=2)
    rig.part(joint, gl, LACQUER_HI if laced else IRON_HI, finish="gloss", outline=0)


# -- the sword ---------------------------------------------------------------------------------------------------
def katana(rig, joint, base, blade=34.0, sori=2.4, grip=(-9.6, 4.0)):
    """A two-hand sword in the hand on `joint`, modelled pointing up (+Z) from the hand joint `base`: a long grip in
    a pale silk cord wrap over ray skin, a squared guard (never a disc), a gold collar and a curved bright blade (edge
    forward, +X) with a hamon line along the edge. Returns the tip point (rest)."""
    hx, hy, hz = base
    g0, g1 = grip
    g = Geo().lathe([(0, g0 - 1.0), (1.9, g0 - 0.6), (2.0, g0), (2.1, g1), (0, g1 + 0.2)], (hx, hy, hz), segs=12,
                    squash=(1.0, 0.8))
    rig.part(joint, g, SAME)
    g = Geo()
    n = 6
    for k in range(n):                                       # the cord wrap's bands (pale silk: a light hilt line)
        z = g0 + 0.8 + (g1 - g0 - 1.6) * (k + 0.5) / n
        g.lathe([(2.08, -0.65), (2.28, 0.0), (2.08, 0.65)], (hx, hy, hz + z), segs=12, squash=(1.0, 0.8))
    rig.part(joint, g, WRAP, outline=0)
    g = Geo().lathe([(0, -0.7), (2.3, -0.5), (2.3, 0.5), (0, 0.7)], (hx, hy, hz + g0 - 1.2), segs=12)
    rig.part(joint, g, IRON, finish="metal", outline=0.5)                     # the pommel cap
    g = Geo().blob((hx + 0.2, hy, hz + g1 + 0.8), (3.6, 3.2, 0.75), p=3.4)  # the squared guard
    rig.part(joint, g, IRON, finish="metal", outline=0.7)
    g = Geo().blob((hx + 0.2, hy, hz + g1 + 2.0), (1.5, 0.9, 0.9), p=2.6)
    rig.part(joint, g, GOLD, finish="metal", outline=0.4)                     # the collar
    z0 = hz + g1 + 2.6
    back, edge = [], []
    m = 8
    for i in range(m + 1):
        t = i / m
        off = -sori * t * t
        back.append((hx - 0.9 + off, z0 + blade * t))
        edge.append((hx + 1.2 + off - 0.9 * t ** 6, z0 + blade * t))
    tip = (hx - sori - 0.4, z0 + blade + 2.4)
    # the blade as convex strips (a slab's cap must be convex)
    gb = Geo()
    for i in range(m):
        quad = [back[i], edge[i], edge[i + 1], back[i + 1]]
        gb.slab(quad, hy, 0.9)
    gb.slab([back[m], edge[m], tip], hy, 0.9)
    rig.part(joint, gb, BLADE, finish="metal", outline_hex="#6F7780", outline=0.6)
    g = Geo()
    for i in range(1, m):
        a, b = edge[i], edge[i + 1]
        g.capsule((a[0] - 0.5, hy - 0.5, a[1]), (b[0] - 0.5, hy - 0.5, b[1]), 0.28, 0.28, segs=6, rings=2)
    rig.part(joint, g, BLADE_HI, finish="metal", outline=0, highlight=False)
    return (tip[0], hy, tip[1])


def saya(rig, joint, mouth, length=36.0, ang=-152.0, drop=2.0, hilt=True, grip_len=13.6):
    """The lacquer scabbard worn edge-up through the sash: its mouth at `mouth` (x, y, z), running back at `ang`
    degrees in the side plane (180 = straight back), its spine curved down (`drop` lu at the middle), a gold mouth
    ring, a cord knob and a plum cord. `hilt`: the sheathed sword's guard and grip pointing forward out of the mouth.
    Returns (mouth, end, hilt_end)."""
    mx, my, mz = mouth
    a = math.radians(ang)
    d = (math.cos(a), math.sin(a))
    nrm = (-d[1], d[0])                       # up-ish normal in the side plane
    pts = []
    for i in range(7):
        t = i / 6
        bow = drop * 4 * t * (1 - t)
        pts.append((mx + d[0] * length * t - nrm[0] * bow, my, mz + d[1] * length * t - nrm[1] * bow))
    g = Geo()
    for i, (p, q) in enumerate(zip(pts, pts[1:])):
        g.capsule(p, q, 1.75 - 0.05 * i, 1.75 - 0.05 * (i + 1), segs=10, rings=2)
    rig.part(joint, g, LACQUER, finish="gloss")
    g = Geo().capsule(pts[0], (pts[0][0] + d[0] * 1.6, my, pts[0][2] + d[1] * 1.6), 1.95, 1.95)
    rig.part(joint, g, GOLD, finish="metal", outline=0.4)
    g = Geo().capsule(pts[-1], (pts[-1][0] - d[0] * 1.4, my, pts[-1][2] - d[1] * 1.4), 1.6, 1.6)
    rig.part(joint, g, IRON, finish="metal", outline=0.4)                # the end cap
    k = (pts[1][0] + nrm[0] * 1.8, my - 1.0, pts[1][2] + nrm[1] * 1.8)   # the cord knob on the upper side
    g = Geo().sphere(k, 0.9, cuts=2)
    rig.part(joint, g, LACQUER_HI, outline=0.4)
    g = Geo().capsule(k, (k[0] - 2.0, my - 1.6, k[2] - 4.2), 0.55, 0.55).capsule((k[0] - 2.0, my - 1.6, k[2] - 4.2),
                                                                                 (k[0] + 3.0, my - 1.8, k[2] - 6.4), 0.55)
    rig.part(joint, g, PLUM, outline=0.4)
    hilt_end = None
    if hilt:
        hd = (-d[0], -d[1])                    # forward out of the mouth, the edge (up) side leading
        gx, gz = mx + hd[0] * 0.8, mz + hd[1] * 0.8
        g = Geo().blob((gx, my, gz), (0.8, 3.2, 3.6), p=3.4, rot=(0, -math.degrees(math.atan2(hd[1], hd[0])), 0))
        rig.part(joint, g, IRON, finish="metal", outline=0.6)
        e = (gx + hd[0] * grip_len, my, gz + hd[1] * grip_len)
        g = Geo().capsule((gx + hd[0] * 0.8, my, gz + hd[1] * 0.8), e, 1.95, 1.9)
        rig.part(joint, g, SAME)
        g = Geo()
        for i in range(5):
            t = (i + 0.6) / 5.4
            c0 = (gx + hd[0] * (1.0 + (grip_len - 1.6) * t), my, gz + hd[1] * (1.0 + (grip_len - 1.6) * t))
            c1 = (c0[0] + hd[0] * 1.1, my, c0[2] + hd[1] * 1.1)
            g.capsule(c0, c1, 2.1, 2.1, segs=10, rings=2)
        rig.part(joint, g, WRAP, outline=0)
        g = Geo().capsule(e, (e[0] + hd[0] * 1.0, my, e[2] + hd[1] * 1.0), 2.0, 1.7)
        rig.part(joint, g, IRON, finish="metal", outline=0.4)
        hilt_end = e
    return pts[0], pts[-1], hilt_end


# -- legs ----------------------------------------------------------------------------------------------------------
def shin_guards(rig, far=0.8):
    """Iron shin guards (suneate) over the trousers and straw sandal soles under dark tabi, on a skeleton_v3 biped
    whose feet and shafts legs_v3 drew."""
    from . import colors as C
    from . import rigs_medieval as B
    for s in ("r", "l"):
        y = B.LEG_Y * B.SIDE_Y[s]
        k = 1.0 if s == "r" else far
        side = -1.0 if s == "r" else 1.0
        g = Geo().blob((1.9, y, 7.6), (2.6, 4.2, 3.6), p=3.0, taper=(0.85, 1.05))
        rig.part(f"shin_{s}", g, C.scale(IRON, k), finish="metal", outline=0.5)
        g = Geo()
        for z in (6.0, 9.0):
            g.capsule((3.9, y + side * 1.6, z), (3.9, y - side * 1.6, z), 0.35, 0.35, segs=6, rings=2)
        rig.part(f"shin_{s}", g, C.scale(IRON_HI, k), finish="metal", outline=0)
        g = Geo().blob((2.8, y, 0.55), (5.0, 4.6, 0.75), p=3.0)            # the straw sole
        rig.part(f"foot_{s}", g, C.scale(HEMP_DK, k), outline=0.5)
        g = Geo().capsule((4.6, y + side * 3.4, 1.8), (4.6, y - side * 3.4, 1.8), 0.45, 0.45, segs=6, rings=2)
        rig.part(f"foot_{s}", g, C.scale(HEMP, k), outline=0)               # the sandal's thong over the toes


# -- the native horse ----------------------------------------------------------------------------------------------
# Review round 1 (item 1): the first frame was a squat block (a 43 lu barrel). The barrel now reads longer than the
# horse stands at the withers (about 57 lu point of chest to buttock against 46), the legs stand straight under
# shoulder and hip, and the belly line runs clear above short legs.
NATIVE = dict(leg_top_f=31.0, leg_top_b=33.0, knee=14.5, fetlock=5.6, x_f=18.5, x_b=-19.0, y=6.0,
              barrel=(0.0, 0.0, 34.5), barrel_r=(27.0, 11.6, 11.0), withers=(19.5, 0.0, 41.0))


def native_leg(rig, name, parent, x, y, z_top, front, coat, points, hoof, n=NATIVE):
    """A short shaped leg of the native horse (knee or hock at n['knee'], a short cannon, a tufted fetlock and a
    round hoof). Returns the IK end (sole) point."""
    kz, fz = n["knee"], n["fetlock"]
    rig.joint(name, parent, (x, y, z_top))
    x2 = x + (0.4 if front else -3.0)
    rig.joint(f"{name}2", name, (x2, y, kz))
    if front:
        g = Geo().capsule((x, y, z_top), (x2, y, kz), 6.4, 3.9)
        g.blob((x2 + 0.5, y, kz + 0.5), (3.9, 3.8, 3.3), p=2.2)
    else:
        g = Geo().capsule((x, y, z_top), (x2, y, kz), 7.6, 3.7)
        g.blob((x2 - 1.1, y, kz + 0.6), (3.8, 3.6, 3.5), p=2.2)
    rig.part(name, g, coat)
    fx = x2 + (0.3 if front else 2.4)
    g = Geo().capsule((x2, y, kz), (fx, y, fz), 3.4, 3.1)
    rig.part(f"{name}2", g, points)
    g = Geo().blob((fx - 0.5, y, fz + 0.2), (4.2, 4.2, 3.0), p=2.2)
    for dx in (-2.8, -0.6):
        g.lathe([(1.6, 0), (0, -2.6)], (fx + dx, y, fz - 1.8), (fx + dx - 1.1, y, fz - 4.0), segs=8)
    rig.part(f"{name}2", g, points, finish="hair")
    g = Geo().blob((fx + 1.0, y, 2.4), (4.8, 4.4, 2.6), p=3.0, taper=(1.05, 0.84))
    rig.part(f"{name}2", g, hoof, finish="gloss")
    return (fx + 1.0, y, 0.3)


# -- posing helpers ------------------------------------------------------------------------------------------------
def arm_to(side, target, w=None, elbow_down=True, w_rest=90.0):
    """Arm on `side` with its hand joint on `target` (x, z) in torso rest space (the shoulder at x 0)."""
    from . import rigs_medieval as B
    a, f = B.ik2((0.0, B.SHOULDER_Z), target, elbow_down=elbow_down)
    return B.arm(side, a, f, w, w_rest)


def _apply(rig, pose):
    from . import gait as G
    rig.apply(pose)
    G._update()


def at(rig, pose, tracker):
    """Where tracker `tracker` sits (character space) in `pose`."""
    _apply(rig, pose)
    return rig.char_matrix(rig.trackers[tracker]).translation.copy()


def reach(rig, pose, side, point, elbow_down=True):
    """Arm channels for `side` so its hand joint reaches `point` (character space) in `pose`."""
    from mathutils import Vector
    _apply(rig, pose)
    mt = rig.char_matrix(rig.joints["torso"])
    p = mt.inverted() @ Vector(point) + rig.rest["torso"]
    return arm_to(side, (p.x, p.z), elbow_down=elbow_down)


def aim(pose, side, deg, chain=("body", "hips", "torso")):
    """Turns hand `side` so the item it holds (modelled pointing up) points `deg` above the horizon (0 forward)."""
    s = sum(pose.get(j, {}).get("r", 0.0) for j in chain + (f"arm_{side}", f"fore_{side}"))
    pose.setdefault(f"hand_{side}", {})["r"] = deg - 90.0 - s
    return pose
