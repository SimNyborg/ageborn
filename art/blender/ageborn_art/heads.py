"""Head kit (Track FACES, owner item 55, audit finding T-R2): faces vary inside an age.

Every human unit used to get the same round head, the same ball nose and the same big eye, so at card size a
Stone hunter, a Medieval friar and a Modern medic were one person in different hats. This kit builds a head from
a *type* (a skull and jaw sculpt with its own nose, eyes, brows and age) plus per-card features (beard, moustache,
hair, marks, complexion, the resting expression), in the unit's own head frame, so hats, helmets and hoods still
sit where they sat and every joint the clips drive is unchanged:

    fc = H.head(rig, H.card("medieval", "veteran", moustache="walrus"), skin=SKIN, hair=HAIR,
                c=(2, 0, 48.5), r=(11.6, 11.0, 11.4), cx=12.0, cz=48.6, nose=(14.2, -0.6, 45.6),
                mouth_x=12.6, mouth_dz=-7.2, capped=True)

Joints (as `kit_medieval.face2` makes them): the eye whites and the skin on `joint` (default `head`); `pupils`,
`brow` and `mouth` (the default mouth decal) as children; the face kit's hidden `lids`, `squeeze`, `ko_x`,
`ko_spiral`, `grit`, `yell2`, `mouth_o` and `tongue` (`face.expr` shows them). New parts never get new joints, so
no clip, timing, anchor or tracker moves.

What reads at game scale (a head is 20-30 px on a phone, seen close to profile): the nose and chin in profile, the
jaw's mass, the brows and beard as dark shapes, hair and complexion as value, and the eye's size and lid. Marks
(creases, freckles, a scar) are 1.0-1.3 lu strokes: texture, never the carrier of a type.

The types per age, the card table and the rule are in `art/blender/README.md` ("Detail standard", "Faces vary
inside an age") and `docs/art-round/reports/faces.md`.
"""
import math

from . import face as F
from .colors import hex_to_rgb, mix, rgb_to_hex, scale
from .geometry import Geo

EYE = "#FAF6EE"
PUPIL = "#221C19"
MOUTH = "#4A2424"
TOOTH = "#F4EEDC"
ROSE = "#D88A7A"      # mixed into the skin for rosy cheeks and a drinker's nose (stays under 38% saturation)

# complexions, light to deep, spread in value so they read apart. Porcelain to deep are at or under 38% HSV saturation
# (the A11 skin rule as look.py applies it). Deep skin at 38% renders ashen grey-brown, so the three deep warm
# complexions under them keep the saturation deep skin has (0.50-0.57) at values of 0.42-0.27 (the creator's old
# deepest was #4E2C1C): no team colour, lit or shaded, is that dark, and the colour rule's dark-warm exemption
# (DESIGN A11; sheet.dark_warm) leaves such colours out of the rule and out of look.py's 38% clamp. Three cards in
# each age from Stone to Modern wear them (docs/art-round/reports/faces.md, sections 9 and 10).
TONES = {
    "porcelain": "#F0CFB4",
    "fair": "#EBC4A0",
    "rosy": "#E9BCA2",
    "warm": "#E0B490",
    "tan": "#D2A886",
    "olive": "#C2A07F",
    "brown": "#A47F67",
    "deep": "#7E6151",
    "umber": "#6B4736",
    "mahogany": "#57362A",
    "ebony": "#45291E",
}
DEEP_WARM = (0.38, 0.45)   # a skin over this HSV saturation and under this value is one of the deep warm complexions

# hair: every one at or under 40% saturation, so hair never counts toward the colour rule
HAIRS = {
    "black": "#2E2724",
    "dark": "#3B2D25",
    "brown": "#5A4638",
    "auburn": "#7E5E4C",
    "ginger": "#94705C",
    "blond": "#C2A77A",
    "flax": "#D8C49C",
    "grey": "#8E8A84",
    "silver": "#BDB9B2",
    "white": "#E6E2DA",
}

# -- the parameters of a head ------------------------------------------------------------------------------
# cranium   std | dome | flat | small          (only when the head is bare: a capped head keeps the unit's skull)
# jaw       soft | square | jut | long | jowl | pointed | weak | small
# ridge     0..1: a heavy brow ridge over the eyes (brutes)
# cheekbones  True: high cheekbones (gaunt, old)
# nose      ball | button | long | hook | bulb | boxer | snub | pointed     nose_k scales it; nose_col tints it
# eyes      round | small | wide (size); eye_shape oval | almond (narrow and wide) | tall; pupil_k the pupil's size;
#           look (u, v) where the pupil looks (forward or back, up or down, -1..1); lid 0..1 covers the top of the eye
#           (0.35 sleepy or sly, 0.5 narrowed, 1 shut: a happy closed arc), lid_tilt (lu) drops the lid toward the nose
#           (angry, +) or toward the ear (sad, -); low_lid the bottom; smile_lid 0..1 a lower lid arched up (smiling
#           eyes); lash a lash line and flick (women)
# brow      angry | stern | bushy | thin | worried | arched | none     brow_w thickness, brow_dz height
# mouth     grim | smile | frown | smirk | grin | open | pursed | none
# moustache bushy | walrus | handlebar | droopy | None
# beard     full | short | long | goatee | chops | stubble | braids | None
# hair      (bare heads) bald | crop | mop | fringe | topknot | ponytail | tonsure | receding | wild | curly | bun |
#           knot (a bun high at the back, set off by a wrap) | long | braid (a plait down the back on its own joint,
#           under a hat too) | None (the unit draws its own); hair_back (capped heads) tuft | long | crop | none
# ears      ear | big | None
# marks     cheeks, freckles, crow, fold, bags, scar (chin), scarbrow, soot, lines (forehead), mole
# the women's silhouette cues (REVIEW nit 1: one cue that survives at 20-30 px, a shape off the head's silhouette).
# KNOT: its centre as fractions of the head's radii (back -, up +), its radii in k, and its wrap (a band round the
# knot where it leaves the skull, between these fractions of the centre's offset from the head's centre, standing
# `proud` k proud of the knot so the side view shows it as a stripe with a notch above and below; dark, or a spec's
# `hair_tie` colour, "team" for a ribbon in the team colour).
# BRAID: its root and tip as fractions of the head's radii (back -, up +) and of ry (y: toward the camera -), its swing,
# (the default: from behind the near ear, over the near shoulder, where it reads at 20-30 px; down the back it hid
# behind a ruff or a cape)
# its plaits and their radius in k, and the colour of the tie at its end (None: the hair's shadow; a spec's `hair_tie`
# wins, so the tie can match the card's costume).
# (REVIEW job 8 item 4, 2026-12-22: the knot at the back, (-1.00, 0.22) and r (3.1, 3.4, 3.8), did not read; the knot
# sits on the back of the crown again. Without the ring of hair it used to clear, the Alchemist's HD sheet measures
# 1.016 x its shipped pixels, inside the 2% rule: the orchestrator's 1.027 x exception was not needed)
KNOT = dict(at=(-0.90, 0.82), r=(3.9, 4.2, 3.9), wrap=(0.84, 0.90), proud=0.7)
BRAID = dict(top=(-0.07, 0.21), tip=(-0.52, -1.29), y=(-0.91, -1.16), max_deg=14, n=7, r=2.3, tie=None)

DEFAULT = dict(cranium="std", jaw="soft", ridge=0.0, cheekbones=False, nose="ball", nose_k=1.0, nose_dx=0.0,
               nose_dz=0.0, nose_col=None, eyes="round", eye_k=1.0, eye_shape="oval", pupil_k=1.0, look=(0.0, 0.0),
               lid=0.0, lid_tilt=0.0, low_lid=0.0, smile_lid=0.0, lash=False,
               brow="angry", brow_w=1.0, brow_dz=0.0, mouth="grim", mouth_k=1.0, moustache=None, beard=None,
               hair=None, hair_back="tuft", ears=None, marks=(), tone=None, hair_col=None, beard_col=None,
               brow_col=None, chin_k=1.0, jaw_k=1.0, age="adult", hair_tie=None)

# -- the head types, five per age family (the plan table in docs/art-round/reports/faces.md assigns them) ----
# Each age shares the five sculpts (bruiser, lean, round, youth, elder); what makes them belong to an age is the
# hair, the beard, the complexions and how the age wears them. A card picks a type and its own features.
BASE = {
    # big square jaw and jutting chin, a heavy brow ridge, small deep-set eyes, a broad broken nose
    "bruiser": dict(jaw="square", ridge=1.0, nose="boxer", eyes="small", pupil_k=1.3, lid=0.2, lid_tilt=1.0,
                    brow="stern",
                    brow_w=1.35, mouth="grim", cranium="flat"),
    # a long narrow face, a long or hooked nose, narrowed eyes, thin brows, a pointed chin
    "lean": dict(jaw="long", nose="long", eyes="round", eye_k=0.95, eye_shape="almond", pupil_k=0.85, lid=0.3,
                 low_lid=0.14, brow="thin", brow_w=0.8,
                 mouth="grim", cranium="std"),
    # a round, full face: jowls and a double chin, a big bulb nose, smiling eyes, rosy cheeks
    "round": dict(jaw="jowl", nose="bulb", eyes="round", eye_k=0.88, lid=0.12, smile_lid=0.45, pupil_k=0.9,
                  brow="worried", brow_w=0.9,
                  mouth="smile", marks=("cheeks",), cranium="std"),
    # a small soft chin and a button nose under a big cranium, big bright eyes, freckles
    "youth": dict(jaw="small", nose="button", eyes="wide", eye_k=1.0, eye_shape="tall", pupil_k=1.2, brow="thin",
                  brow_w=0.75, mouth="open",
                  marks=("freckles",), cranium="std", age="young"),
    # gaunt: high cheekbones, a big hooked nose, heavy lids, bushy pale brows, creases
    "elder": dict(jaw="pointed", cheekbones=True, nose="hook", nose_k=1.1, eyes="round", eye_k=0.85, pupil_k=0.75,
                  lid=0.36, lid_tilt=-1.1, brow="bushy", brow_w=1.2, mouth="frown", marks=("crow", "fold", "bags"),
                  cranium="dome",
                  age="old"),
}

# what each age family wears on these sculpts (defaults a card can override)
AGE = {
    "stone": {
        "bruiser": dict(hair="wild", beard="short", tone="tan"),
        "lean": dict(nose="hook", hair="topknot", beard=None, tone="brown"),
        "round": dict(hair="mop", beard="full", tone="warm"),
        "youth": dict(hair="mop", tone="fair"),
        "elder": dict(hair="long", beard="long", hair_col="white", tone="olive"),
    },
    "bronze": {
        "bruiser": dict(hair="curly", beard="full", tone="olive"),
        "lean": dict(nose="long", hair="crop", beard="goatee", tone="tan"),
        "round": dict(hair="curly", beard="short", tone="warm"),
        "youth": dict(hair="curly", tone="olive"),
        "elder": dict(hair="receding", beard="long", hair_col="white", tone="tan"),
    },
    "medieval": {
        "bruiser": dict(hair="crop", moustache="bushy", beard="stubble", tone="rosy"),
        "lean": dict(hair="crop", beard="short", tone="fair"),
        "round": dict(hair="tonsure", beard=None, tone="rosy"),
        "youth": dict(hair="mop", tone="porcelain"),
        "elder": dict(hair="receding", beard="long", hair_col="grey", tone="fair"),
    },
    "gunpowder": {
        "bruiser": dict(hair="crop", beard="chops", tone="rosy"),
        "lean": dict(nose="pointed", hair="ponytail", moustache="handlebar", tone="fair"),
        "round": dict(hair="crop", beard=None, tone="rosy"),
        "youth": dict(hair="mop", tone="fair"),
        "elder": dict(hair="receding", moustache="droopy", hair_col="white", tone="warm"),
    },
    "industrial": {
        "bruiser": dict(hair="crop", moustache="walrus", tone="rosy"),
        "lean": dict(nose="long", hair="crop", beard="stubble", tone="fair"),
        "round": dict(hair="receding", beard="chops", tone="rosy"),
        "youth": dict(hair="mop", tone="fair"),
        "elder": dict(hair="receding", beard="full", hair_col="silver", tone="fair"),
    },
    "modern": {
        "bruiser": dict(hair="crop", beard="stubble", tone="tan"),
        "lean": dict(nose="long", hair="crop", tone="fair"),
        "round": dict(hair="crop", moustache="bushy", tone="rosy"),
        "youth": dict(hair="mop", tone="fair"),
        "elder": dict(hair="receding", moustache="walrus", hair_col="grey", tone="warm"),
    },
    "future": {
        "bruiser": dict(hair="crop", beard="stubble", tone="brown"),
        "lean": dict(nose="pointed", hair="crop", tone="porcelain"),
        "round": dict(hair="bun", tone="warm"),
        "youth": dict(hair="mop", tone="tan"),
        "elder": dict(hair="bald", beard="goatee", hair_col="silver", tone="deep"),
    },
    "cosmic": {
        "bruiser": dict(hair="crop", beard="short", tone="deep"),
        "lean": dict(nose="long", hair="long", tone="olive"),
        "round": dict(hair="bun", tone="tan"),
        "youth": dict(hair="mop", tone="warm"),
        "elder": dict(hair="bald", beard="long", hair_col="white", tone="brown"),
    },
}


def card(age, kind, **over):
    """A head spec: the base sculpt, the age's features for it, then the card's own overrides."""
    s = dict(DEFAULT)
    s.update(BASE[kind])
    s.update(AGE[age][kind])
    s.update(over)
    s["kind"] = kind
    return s


def tone(name_or_hex):
    return TONES.get(name_or_hex, name_or_hex)


def hair_hex(name_or_hex):
    return HAIRS.get(name_or_hex, name_or_hex)


def _sat(h):
    r, g, b = hex_to_rgb(h)
    mx, mn = max(r, g, b), min(r, g, b)
    return 0.0 if mx <= 0 else (mx - mn) / mx


def deep_warm(skin):
    """Whether `skin` is one of the deep warm complexions (over the 38% skin cap and darker than 0.45: no complexion a
    card uses today, so none of today's heads changes)."""
    return _sat(skin) > DEEP_WARM[0] and max(hex_to_rgb(skin)) < DEEP_WARM[1]


def rosy(skin, t):
    """A rosy mix of `skin` for a cheek or a drinker's nose, inside the skin rule. On a deep warm skin it mixes toward a
    rose of the skin's own value at the skin's own saturation (the light ROSE would lift deep skin into a pale patch).
    Public so a unit's own cheek colour can follow its complexion."""
    if not deep_warm(skin):
        return _under(mix(skin, ROSE, t))
    rose = scale(ROSE, min(1.0, 1.15 * max(hex_to_rgb(skin)) / max(hex_to_rgb(ROSE))))
    return _under(mix(skin, rose, t), cap=_sat(skin))


def mouth_col(skin):
    """The mouth's dark red; on a deep warm skin a deeper one, so the mouth still reads darker than the skin."""
    return scale(MOUTH, 0.62) if skin and deep_warm(skin) else MOUTH


def ebony(skin):
    """Whether `skin` is the deepest complexion or one of its shaded copies (a scaled copy keeps ebony's 0.56
    saturation; mahogany's keep 0.52): the ones look.py gives the deep skin light structure (look.deep_skin)."""
    import colorsys
    _, s_, v_ = colorsys.rgb_to_hsv(*hex_to_rgb(skin))
    return bool(skin) and deep_warm(skin) and s_ >= 0.54 and v_ < 0.33


EYE_WARM = "#D6CBBC"   # a warm off-white about 15% darker than EYE (REVIEW 09389a0, then the kit default by tone: on a
                       # deep face the near-white sclera was the strongest contrast at 1x; on a light face it looks dingy)


def eye_col(skin, s=None):
    """The eye whites: EYE_WARM on umber, mahogany and ebony (heads.deep_warm, and their shaded copies), so every deep
    face has the same white; the kit's EYE on every lighter complexion."""
    return EYE_WARM if skin and deep_warm(skin) else EYE


def lip_col(skin):
    """A closed resting mouth's line: the mouth's dark red, but on the deepest complexion a warm rose-brown a little
    lighter than the skin (a darker line vanished into it, REVIEW of the Squire Pair, 2026-12-24); kept in the
    skin's own family (its saturation, a little redder), never a pale or pink lip."""
    if not (skin and ebony(skin)):
        return mouth_col(skin)
    import colorsys
    h_, s_, v_ = colorsys.rgb_to_hsv(*hex_to_rgb(skin))
    return rgb_to_hex(colorsys.hsv_to_rgb(max(0.0, h_ - 6.0 / 360.0), s_ * 0.92, v_ + 0.10))


def _under(h, cap=0.38):
    """`h` with its HSV saturation brought down to `cap` (value kept): rosy mixes stay inside the skin rule."""
    r, g, b = hex_to_rgb(h)
    mx = max(r, g, b)
    s = _sat(h)
    if s <= cap or mx <= 0:
        return h
    k = cap / s
    return rgb_to_hex(tuple(mx - (mx - c) * k for c in (r, g, b)))


# -- geometry ---------------------------------------------------------------------------------------------
class Frame:
    """The unit's head frame: where its skull, eyes, nose and mouth sat before (so hats keep fitting)."""

    def __init__(self, c, r, cx, cz, nose, mouth_x, mouth_dz, eye_dy, eye_r, pupil_r, mouth_w):
        self.c, self.r = c, r
        self.cx, self.cz = cx, cz
        self.nose = nose if nose is not None else (cx + 2.2, -0.6, cz - 3.0)
        self.mx = mouth_x if mouth_x is not None else cx + 1.2
        self.mz = cz + mouth_dz
        self.eye_dy, self.eye_r, self.pupil_r = eye_dy, eye_r, pupil_r
        self.mouth_w = mouth_w
        self.k = r[2] / 11.4          # feature scale against the Medieval head (radius 11.4 lu)


def _jaw_blobs(s, f):
    """The jaw and chin of spec `s` as [(centre, radii, p, taper)]: the skull uses them, and a beard is the same
    shapes inflated, so a beard always covers the jaw it grows on."""
    (x0, y0, z0), (rx, ry, rz) = f.c, f.r
    k = f.k
    j = s["jaw"]
    jk, ck = s["jaw_k"], s["chin_k"]
    J = (x0 + 0.34 * rx, y0, z0 - 0.48 * rz)
    one = (1.0, 1.0)
    if j == "soft":
        return [(J, (0.72 * rx * jk, 0.84 * ry * jk, 0.52 * rz), 2.2, one)]
    if j == "square":
        return [((J[0] + 0.8 * k, y0, J[2] - 1.0 * k), (0.84 * rx * jk, 0.98 * ry * jk, 0.60 * rz), 3.1, one),
                ((x0 + 0.94 * rx, y0, z0 - 0.84 * rz), (0.40 * rx * ck, 0.60 * ry * ck, 0.34 * rz * ck), 2.9, one)]
    if j == "jut":
        return [((J[0] + 0.4 * k, y0, J[2] - 0.8 * k), (0.78 * rx * jk, 0.90 * ry * jk, 0.56 * rz), 2.8, one),
                ((x0 + 1.04 * rx, y0, z0 - 0.92 * rz), (0.42 * rx * ck, 0.58 * ry * ck, 0.36 * rz * ck), 2.6, one)]
    if j == "long":
        return [((J[0] + 0.2 * k, y0, J[2] - 2.0 * k), (0.66 * rx * jk, 0.76 * ry * jk, 0.66 * rz), 2.25, (0.82, 1.0)),
                ((x0 + 0.82 * rx, y0, z0 - 1.08 * rz), (0.26 * rx * ck, 0.34 * ry * ck, 0.27 * rz * ck), 2.3, one)]
    if j == "jowl":
        return [((J[0] - 0.3 * k, y0, J[2] - 0.6 * k), (0.84 * rx * jk, 1.04 * ry * jk, 0.62 * rz), 2.2, one),
                ((x0 + 0.60 * rx, y0, z0 - 0.92 * rz), (0.52 * rx * ck, 0.68 * ry * ck, 0.30 * rz * ck), 2.2, one)]
    if j == "pointed":
        return [((J[0] + 0.4 * k, y0, J[2] - 0.9 * k), (0.66 * rx * jk, 0.72 * ry * jk, 0.60 * rz), 2.2, (0.5, 1.0)),
                ((x0 + 0.84 * rx, y0, z0 - 0.98 * rz), (0.21 * rx * ck, 0.25 * ry * ck, 0.25 * rz * ck), 2.2, one)]
    if j == "weak":
        return [((J[0] - 1.6 * k, y0, J[2] + 0.5 * k), (0.64 * rx * jk, 0.80 * ry * jk, 0.48 * rz), 2.2, one)]
    if j == "small":
        return [((J[0] - 0.2 * k, y0, J[2] + 0.8 * k), (0.62 * rx * jk, 0.78 * ry * jk, 0.46 * rz), 2.2, one)]
    raise ValueError(f"unknown jaw {j!r}")


def _skull(s, f, capped):
    """Cranium, jaw, chin, brow ridge and cheekbones as one skin geo."""
    (x0, y0, z0), (rx, ry, rz) = f.c, f.r
    k = f.k
    g = Geo()
    cr = "std" if capped else s["cranium"]
    if cr == "dome":
        g.blob((x0 - 0.5 * k, y0, z0 + 0.06 * rz), (rx * 0.98, ry * 0.95, rz * 1.06), p=2.25)   # top +1.4 lu
        g.blob((x0, y0, z0 - 0.05 * rz), (rx, ry, rz * 0.9), p=2.3)
    elif cr == "flat":
        g.blob((x0 + 0.2 * k, y0, z0 - 0.07 * rz), (rx * 1.04, ry * 1.04, rz * 0.9), p=2.75)
    else:
        g.blob(f.c, f.r, p=2.3)
    for c, rr, p, tp in _jaw_blobs(s, f):
        g.blob(c, rr, p=p, taper=tp)
    if s["ridge"] > 0:
        rr = 2.3 * k * s["ridge"]
        zr = f.cz + 3.4 * k
        g.capsule((f.cx - 1.2 * k, f.eye_dy[0] - 2.4 * k, zr), (f.cx - 0.6 * k, f.eye_dy[1] + 2.0 * k, zr), rr, rr)
    if s["cheekbones"]:
        for y in f.eye_dy:
            g.blob((f.cx - 1.4 * k, y0 + (y - y0) * 1.15, f.cz - 3.8 * k), (2.6 * k, 2.2 * k, 1.9 * k), p=2.0)
    return g


def _nose(s, f):
    """The nose as its own geo (it is parted with the skin, or tinted for a drinker's nose)."""
    k = f.k * s["nose_k"]
    nx, ny, nz = f.nose
    nx += s["nose_dx"] * f.k
    nz += s["nose_dz"] * f.k
    g = Geo()
    n = s["nose"]
    if n == "ball":
        g.blob((nx, ny, nz), (3.4 * k, 3.2 * k, 3.2 * k), p=2.0)
    elif n == "button":
        g.blob((nx - 1.0 * k, ny, nz + 0.6 * k), (2.3 * k, 2.2 * k, 2.0 * k), p=2.0)
    elif n == "long":
        g.capsule((nx - 2.6 * k, ny, nz + 3.6 * k), (nx + 4.4 * k, ny, nz - 1.2 * k), 1.8 * k, 2.2 * k)
        g.blob((nx + 4.0 * k, ny, nz - 1.2 * k), (2.6 * k, 2.4 * k, 2.4 * k), p=2.0)
        g.blob((nx + 0.2 * k, ny - 1.4 * k, nz - 1.6 * k), (1.7 * k, 1.5 * k, 1.5 * k), p=2.0)   # nostril wing
    elif n == "hook":
        g.capsule((nx - 2.6 * k, ny, nz + 4.2 * k), (nx + 2.2 * k, ny, nz + 1.4 * k), 1.9 * k, 2.6 * k)   # hump
        g.capsule((nx + 2.2 * k, ny, nz + 1.4 * k), (nx + 3.0 * k, ny, nz - 2.6 * k), 2.6 * k, 1.5 * k)   # beak
        g.blob((nx + 0.2 * k, ny - 1.4 * k, nz - 1.4 * k), (1.8 * k, 1.6 * k, 1.6 * k), p=2.0)
    elif n == "bulb":
        g.blob((nx + 0.7 * k, ny, nz - 0.9 * k), (4.4 * k, 4.0 * k, 4.2 * k), p=2.0)
        g.blob((nx - 0.8 * k, ny - 2.6 * k, nz - 2.0 * k), (2.0 * k, 1.8 * k, 1.8 * k), p=2.0)
    elif n == "boxer":
        g.blob((nx - 0.3 * k, ny, nz - 0.7 * k), (2.8 * k, 4.3 * k, 2.9 * k), p=2.4)
        g.blob((nx - 1.6 * k, ny, nz + 2.4 * k), (1.8 * k, 1.9 * k, 1.8 * k), p=2.0)              # the break
    elif n == "snub":
        g.blob((nx - 0.4 * k, ny, nz + 0.1 * k), (2.9 * k, 3.0 * k, 2.4 * k), p=2.0, rot=(0, -22, 0))
    elif n == "pointed":
        g.lathe([(2.5 * k, 0.0), (2.2 * k, 1.8 * k), (1.3 * k, 4.4 * k), (0.0, 6.6 * k)],
                (nx - 1.6 * k, ny, nz + 1.0 * k), (nx + 4.8 * k, ny, nz - 1.4 * k), segs=14)
    return g


def _facial_hair(s, f, skin, hair):
    """(beard geo or None, moustache geo or None, stubble geo or None)."""
    (x0, y0, z0), (rx, ry, rz) = f.c, f.r
    k = f.k
    mx, mz = f.mx, f.mz
    beard = stubble = mous = None
    b = s["beard"]

    def grown(d, drop=0.0):
        """The jaw's blobs inflated by d lu (the chin also dropped `drop`): a beard over the jaw it grows on."""
        g = Geo()
        for n, (c, rr, p, tp) in enumerate(_jaw_blobs(s, f)):
            cz_ = c[2] - (drop if n else drop * 0.5)
            g.blob((c[0] + 0.3 * d, c[1], cz_), (rr[0] + d, rr[1] + d, rr[2] + d + (drop * 0.6 if n else 0.0)), p=min(p, 2.6),
                   taper=tp)
        return g
    if b in ("full", "long", "braids", "short"):
        d, drop = {"full": (1.5 * k, 1.6 * k), "long": (1.5 * k, 1.6 * k), "braids": (1.5 * k, 1.6 * k),
                   "short": (0.9 * k, 0.6 * k)}[b]
        beard = grown(d, drop)
        # cut above the mouth line, rising toward the ear (sideburns up to the eye)
        beard.clip((mx + 0.6 * k, 0, mz + 1.2 * k), (0.62, 0, 1.0))
        if b == "long":
            beard.lathe([(4.6 * k, 0.0), (3.6 * k, 5.0 * k), (1.8 * k, 10.0 * k), (0.0, 13.0 * k)],
                        (mx - 0.6 * k, y0, mz - 2.0 * k), (mx + 0.8 * k, y0, mz - 14.5 * k), segs=14)
        if b == "braids":
            for y in (y0 - 3.0 * k, y0 + 3.0 * k):
                beard.capsule((mx - 1.0 * k, y, mz - 3.0 * k), (mx + 0.2 * k, y, mz - 12.0 * k), 2.0 * k, 1.4 * k)
    elif b == "goatee":
        cx_, _, cz_ = _jaw_blobs(s, f)[-1][0]
        beard = Geo()
        beard.blob((max(cx_, x0 + 0.80 * rx) + 0.6 * k, y0, cz_ - 0.4 * k), (2.8 * k, 3.6 * k, 3.4 * k), p=2.1)
        beard.lathe([(2.2 * k, 0.0), (1.2 * k, 2.6 * k), (0.0, 4.6 * k)], (max(cx_, x0 + 0.80 * rx) + 0.6 * k, y0,
                    cz_ - 2.2 * k), (max(cx_, x0 + 0.80 * rx) + 1.4 * k, y0, cz_ - 6.6 * k), segs=10)
    elif b == "chops":
        # side-whiskers: rounded tufts laid on the cheek from the temple to the jaw corner (no flat cuts)
        beard = Geo()
        jaws = _jaw_blobs(s, f)

        def surf(x, z):
            """|y| of the head's outer surface at (x, z): the skull or the jaw, whichever stands out further."""
            best = 0.0
            for (cx_, _, cz_), (ax, ay, az) in [((x0, y0, z0), (rx, ry, rz))] + [(c, rr) for c, rr, _, _ in jaws]:
                v = 1.0 - ((x - cx_) / ax) ** 2 - ((z - cz_) / az) ** 2
                if v > 0:
                    best = max(best, ay * math.sqrt(v))
            return best
        for u, w_, sz in ((0.04, -0.10, 1.0), (0.22, -0.36, 1.1), (0.42, -0.58, 1.0), (0.58, -0.72, 0.85)):
            x, z = x0 + u * rx, z0 + w_ * rz
            yy = surf(x, z)
            for sgn in (-1, 1):
                beard.blob((x, y0 + sgn * (yy + 0.2 * k), z), (2.6 * k * sz, 1.7 * k, 3.4 * k * sz), p=2.1,
                           rot=(0, -28, 0))
    elif b == "stubble":
        stubble = grown(0.35 * k)
        stubble.clip((mx + 0.6 * k, 0, mz + 0.9 * k), (0.62, 0, 1.0))
    m = s["moustache"]
    if m:
        mous = Geo()
        if m == "bushy":
            for sgn in (-1, 1):
                mous.blob((mx + 0.8 * k, y0 + sgn * 3.4 * k - 0.5 * k, mz + 1.6 * k), (3.4 * k, 4.4 * k, 2.3 * k), p=2.2,
                          rot=(-18 * sgn, 0, -8))
            mous.blob((mx - 0.8 * k, y0 - 7.2 * k, mz + 2.6 * k), (1.8 * k, 1.8 * k, 1.8 * k), p=2.0)
        elif m == "walrus":
            for sgn in (-1, 1):
                mous.blob((mx + 1.0 * k, y0 + sgn * 4.0 * k - 0.4 * k, mz + 0.6 * k), (3.6 * k, 5.8 * k, 3.0 * k), p=2.2,
                          rot=(-16 * sgn, 0, -18))
                mous.blob((mx - 0.6 * k, y0 + sgn * 8.4 * k, mz - 2.2 * k), (2.2 * k, 2.4 * k, 3.4 * k), p=2.0)
        elif m == "handlebar":
            for sgn in (-1, 1):
                mous.capsule((mx + 1.6 * k, y0 - 0.6 * k, mz + 1.7 * k), (mx - 0.2 * k, y0 + sgn * 6.0 * k, mz + 1.0 * k),
                             1.5 * k, 1.1 * k)
                mous.capsule((mx - 0.2 * k, y0 + sgn * 6.0 * k, mz + 1.0 * k), (mx - 1.2 * k, y0 + sgn * 8.0 * k, mz + 3.6 * k),
                             1.1 * k, 0.9 * k)
                mous.sphere((mx - 1.2 * k, y0 + sgn * 8.0 * k, mz + 3.8 * k), 1.2 * k, cuts=2)
        elif m == "droopy":
            for sgn in (-1, 1):
                mous.blob((mx + 0.8 * k, y0 + sgn * 3.2 * k - 0.4 * k, mz + 1.4 * k), (3.0 * k, 4.0 * k, 2.0 * k), p=2.2,
                          rot=(-14 * sgn, 0, -10))
                mous.capsule((mx - 0.2 * k, y0 + sgn * 5.6 * k, mz + 0.6 * k), (mx - 0.6 * k, y0 + sgn * 6.4 * k, mz - 6.4 * k),
                             1.7 * k, 1.2 * k)
    return beard, mous, stubble


def _hair(s, f, capped):
    """Hair on the head. A capped head gets a hat-safe version of its style (nothing that pokes through a brim: the
    hair shows when the hat pops off in a death) plus `hair_back` below the hat. Returns a list of geos."""
    (x0, y0, z0), (rx, ry, rz) = f.c, f.r
    k = f.k
    out = []
    h = s["hair"]
    if capped:
        h = {"mop": "crop", "wild": "crop", "curly": "crop", "topknot": "crop", "fringe": "crop", "receding": "crop",
             "tonsure": "crop"}.get(h, h)
        hb = s["hair_back"]
        if hb not in (None, "none") and h not in (None, "bald"):
            g = Geo()
            if hb == "tuft":
                g.blob((x0 - 0.70 * rx, y0, z0 - 0.22 * rz), (0.50 * rx, 0.89 * ry, 0.60 * rz), p=2.2)
            elif hb == "long":
                g.blob((x0 - 0.72 * rx, y0, z0 - 0.34 * rz), (0.54 * rx, 0.92 * ry, 0.78 * rz), p=2.2)
            elif hb == "crop":
                g.blob((x0 - 0.62 * rx, y0, z0 - 0.10 * rz), (0.46 * rx, 0.92 * ry, 0.46 * rz), p=2.4)
            out.append(g)
    if h in (None, "bald"):
        return out
    if h in ("crop", "mop", "fringe", "topknot", "ponytail", "wild", "curly", "bun", "long", "braid", "knot"):
        cap = Geo()
        cap.blob((x0 - 0.5 * k, y0, z0 + 0.08 * rz), (rx + 0.45 * k, ry + 0.45 * k, rz + 0.4 * k), p=2.25, cuts=12)
        if capped:
            # under a hat only the back of the head shows hair: a hairline behind the ear that slopes back to the
            # nape (a hairline at the temple and a sideburn read, between a low brim and the jaw, as a dark mask
            # round the eye: the Squire and the Sergeant in the pilot)
            cap.clip((x0 - 0.40 * rx, 0, f.cz), (1.0, 0, -0.35))
            cap.clip((x0, 0, z0 - 0.62 * rz), (0, 0, -1.0))
        else:
            # the hairline: high over the brow, steeply down the temple to a sideburn in front of the ear; the nape
            cap.clip((f.cx - 2.2 * k, 0, f.cz + 8.4 * k), (1.0, 0, -0.75))
            cap.clip((x0, 0, z0 - 0.62 * rz), (0, 0, -1.0))
            # one curl at the temple and a sideburn, so short hair reads as hair, not as a cap
            zz = f.cz + 6.0 * k
            xx = f.cx - 3.4 * k - 0.75 * (8.4 * k - (zz - f.cz))          # just behind the temple line
            for yy in (y0 - 0.82 * ry, y0 + 0.82 * ry):
                cap.blob((xx, yy, zz), (2.4 * k, 1.3 * k, 2.0 * k), p=2.0, rot=(0, 30, 0))
            if h == "crop":
                for yy in (y0 - 0.9 * ry, y0 + 0.9 * ry):
                    cap.blob((x0 + 0.06 * rx, yy, f.cz - 0.6 * k), (1.9 * k, 1.3 * k, 3.4 * k), p=2.1)
        if h in ("mop", "fringe"):      # a fringe lying on the forehead, its edge above the brow
            cap.blob((f.cx - 4.6 * k, y0, f.cz + 7.6 * k), (3.2 * k, ry * 0.86, 2.3 * k), p=2.3, rot=(0, 20, 0))
        if h == "mop":
            for y in (y0 - 0.86 * ry, y0 + 0.86 * ry):     # shaggy over the ears
                cap.blob((x0 - 0.05 * rx, y, f.cz + 1.2 * k), (3.4 * k, 2.0 * k, 4.4 * k), p=2.1)
        out.append(cap)
        if h == "topknot":
            g = Geo().blob((x0 - 0.2 * rx, y0, z0 + 1.08 * rz), (4.2 * k, 4.0 * k, 3.6 * k), p=2.1)
            g.capsule((x0 - 0.2 * rx, y0, z0 + 0.92 * rz), (x0 - 0.2 * rx, y0, z0 + 1.02 * rz), 2.6 * k, 2.4 * k)
            out.append(g)
        if h == "bun":      # a bun at the back, low enough to show below a hat's brim
            # compact: a bun that sticks out 5 lu behind the skull widened the Alchemist's frames 4-6 px and her HD
            # sheet packed 1.028 x the shipped one (limit 1.02)
            g = Geo().blob((x0 - 0.9 * rx, y0, z0 + 0.12 * rz), (4.0 * k, 4.6 * k, 4.0 * k), p=2.1)
            g.lathe([(2.6 * k, 0.0), (2.9 * k, 0.8 * k), (2.6 * k, 1.5 * k)], (x0 - 0.98 * rx, y0, z0 + 0.12 * rz),
                    (x0 - 1.22 * rx, y0, z0 + 0.12 * rz), segs=14)           # a wrap round its root
            out.append(g)
        if h == "knot" and not capped:
            # a knot on the back of the crown, set off from the skull by a wrap: its own round shape at 20-30 px (REVIEW
            # nit 1: the Alchemist's bun merged into her ring of fluffy hair; REVIEW job 8 item 4: lower on the back
            # of the head it did not read). With her ring of hair it packed her HD sheet 1.027 x (frames wider in the
            # hit reactions, taller in the throw); without the ring it measures 1.016 x, inside the 2% rule
            (ax, az), kr = KNOT["at"], KNOT["r"]
            g = Geo().blob((x0 + ax * rx, y0, z0 + az * rz), (kr[0] * k, kr[1] * k, kr[2] * k), p=2.1)
            out.append(g)
        if h == "ponytail":
            out.append(Geo().capsule((x0 - 0.96 * rx, y0, z0 + 0.10 * rz), (x0 - 1.30 * rx, y0, z0 - 0.62 * rz),
                                     2.8 * k, 1.8 * k))
        if h == "long":
            out.append(Geo().blob((x0 - 0.66 * rx, y0, z0 - 0.42 * rz), (0.56 * rx, 0.98 * ry, 0.86 * rz), p=2.2))
        if h == "wild":
            g = Geo()
            for a, yy in ((62, 0.0), (90, -0.45), (118, 0.0), (146, -0.45), (174, 0.0), (200, -0.4)):
                t = math.radians(a)
                p0 = (x0 + rx * 0.82 * math.cos(t), y0 + yy * ry, z0 + rz * 0.82 * math.sin(t))
                p1 = (x0 + rx * 1.36 * math.cos(t + 0.18), y0 + yy * ry, z0 + rz * 1.34 * math.sin(t + 0.18))
                L = math.dist(p0, p1)
                g.lathe([(3.4 * k, 0.0), (1.6 * k, L * 0.6), (0.0, L)], p0, p1, segs=8)
            out.append(g)
        if h == "curly":
            g = Geo()
            for a in range(30, 220, 26):
                t = math.radians(a)
                for yy in (y0 - 0.62 * ry, y0, y0 + 0.62 * ry):
                    g.sphere((x0 + rx * 0.98 * math.cos(t), yy, z0 + rz * 0.98 * math.sin(t)), 3.0 * k, cuts=3)
            out.append(g)
    elif h == "tonsure":
        g = Geo()
        for i in range(9):
            t = math.radians(100 + 160 * i / 8)
            g.blob((x0 + rx * 0.96 * math.cos(t), y0 + ry * 0.98 * math.sin(t), z0 + 0.3 * rz + 0.8 * k * math.sin(3 * t)),
                   (4.2 * k, 4.2 * k, 3.6 * k), p=2.1)
        out.append(g)
    elif h == "receding":
        g = Geo()
        for i in range(7):
            t = math.radians(110 + 140 * i / 6)
            g.blob((x0 + rx * 0.96 * math.cos(t), y0 + ry * 0.96 * math.sin(t), z0 - 0.02 * rz), (3.6 * k, 3.6 * k, 4.2 * k),
                   p=2.1)
        out.append(g)
    return out


def _brow(rig, s, f, joint, col, lite=False):
    """The brow on its `brow` joint (the clips move it); `lite`: a part of the head joint itself."""
    k = f.k
    cx, cz = f.cx, f.cz + s["brow_dz"] * k
    bj = joint if lite else "brow"
    if not lite:
        rig.joint("brow", joint, (cx, 0, cz + 5.0 * k))
    b = s["brow"]
    if b == "none":
        return
    w = s["brow_w"]
    y0, y1 = f.eye_dy[0] - 3.4 * k, f.eye_dy[1] + 3.2 * k
    ym0 = (f.eye_dy[0] + f.eye_dy[1]) / 2 - 0.3 * k     # the brow's middle, over the nose
    g = Geo()
    tilt = {"angry": 2.2, "stern": 0.7, "bushy": 1.2, "thin": -0.5, "worried": -2.6, "arched": 0.0}[b]
    if b == "arched":
        for y, ym in ((y0, ym0 - 2.4 * k), (y1, ym0 + 2.4 * k)):
            g.capsule((cx - 2.6 * k, y, cz + 4.6 * k), (cx - 0.8 * k, ym, cz + 6.3 * k), 1.5 * w * k, 1.5 * w * k)
            g.capsule((cx - 0.8 * k, ym, cz + 6.3 * k), (cx + 1.2 * k, ym0, cz + 5.2 * k), 1.5 * w * k,
                      1.3 * w * k)
    else:
        a = tilt
        g.capsule((cx - 2.0 * k, y0, cz + (5.6 + a * 0.45) * k), (cx + 1.0 * k, ym0, cz + (4.2 - a * 0.5) * k),
                  2.0 * w * k, 1.8 * w * k)
        g.capsule((cx + 1.0 * k, ym0, cz + (4.2 - a * 0.5) * k), (cx - 2.0 * k, y1, cz + (5.6 + a * 0.45) * k),
                  1.8 * w * k, 2.0 * w * k)
        if b == "bushy":
            for t in (0.15, 0.5, 0.85):
                for yy, zz in ((y0, cz + (5.6 + a * 0.45) * k), ):
                    x = cx - 2.0 * k + 3.0 * k * t
                    y = yy + (ym0 - yy) * t
                    z = zz + ((cz + (4.2 - a * 0.5) * k) - zz) * t
                    g.blob((x - 0.4 * k, y, z + 1.4 * w * k), (1.7 * w * k, 1.6 * w * k, 1.5 * w * k), p=2.0)
    rig.part(bj, g, col, finish="hair", outline=0.7)


def _mouth(rig, s, f, face, joint, lite=False, skin=None):
    """The default (resting) mouth decal on the `mouth` joint; the face kit's expressions hide it. `lite`: a part of
    the head joint itself."""
    k = f.k
    mx, mz = f.mx, f.mz
    mj = joint if lite else "mouth"
    if not lite:
        rig.joint("mouth", joint, (mx, 0, mz))
    m = s["mouth"]
    if m == "none":
        return
    c = face.hit(mx + 0.6 * k, mz)
    w = f.mouth_w * s["mouth_k"]
    g = Geo()
    if m == "grim":
        face.stroke(g, c, [(-w * 0.5, -w * 0.02), (w * 0.45, w * 0.06)], 1.5 * k, 0.4)
    elif m == "smile":
        face.stroke(g, c, [(-w * 0.5, w * 0.12), (-w * 0.1, -w * 0.16), (w * 0.3, -w * 0.12), (w * 0.55, w * 0.14)],
                    1.5 * k, 0.4)
    elif m == "frown":
        face.stroke(g, c, [(-w * 0.5, -w * 0.16), (0.0, w * 0.06), (w * 0.5, -w * 0.12)], 1.5 * k, 0.4)
    elif m == "smirk":
        face.stroke(g, c, [(-w * 0.5, -w * 0.04), (w * 0.15, -w * 0.08), (w * 0.52, w * 0.18)], 1.5 * k, 0.4)
    elif m == "grin":
        face.decal(g, c, [(-w * 0.55, w * 0.18), (w * 0.55, w * 0.24), (w * 0.4, -w * 0.18), (-w * 0.4, -w * 0.12)],
                   0.4)
        rig.part(mj, g, mouth_col(skin), outline=0, highlight=False)
        g = Geo()
        face.decal(g, c - face.view * 0.25, [(-w * 0.46, w * 0.12), (w * 0.46, w * 0.17), (w * 0.4, w * 0.0),
                                             (-w * 0.4, -w * 0.02)], 0.4)
        rig.part(mj, g, TOOTH, outline=0, highlight=False)
        return
    elif m == "open":
        face.decal(g, c, F.ellipse(0.0, -w * 0.06, w * 0.24, w * 0.2, 12), 0.4)
    elif m == "pursed":
        face.decal(g, c, F.ellipse(0.0, 0.0, w * 0.15, w * 0.14, 10), 0.4)
    # an open mouth keeps its dark inside; a closed line takes the lip colour (the same dark except on ebony)
    rig.part(mj, g, mouth_col(skin) if m in ("open", "pursed") else lip_col(skin), outline=0, highlight=False)


def _lids(s, f, cxw, eye):
    """Skin-coloured upper (and lower) lids over the eye whites: sleepy, sly, squinting, angry or sad eyes."""
    k = f.k
    g = Geo()
    lid, tilt, low = s["lid"], s["lid_tilt"] * k, s["low_lid"]
    rxw, ry, rz = eye
    for y in f.eye_dy:
        if lid > 0:
            u = Geo().blob((cxw, y, f.cz), (rxw * 1.24, ry * 1.12, rz * 1.10), p=2.0)
            h = f.cz + rz * 1.10 * (1.0 - 2.0 * lid)
            n = (tilt / (rxw * 2.0), 0.0, -1.0)
            u.clip((cxw, y, h), n)
            _merge(g, u)
        if low > 0:
            d = Geo().blob((cxw, y, f.cz), (rxw * 1.18, ry * 1.10, rz * 1.08), p=2.0)
            d.clip((cxw, y, f.cz - rz * 1.08 * (1.0 - 2.0 * low)), (0.0, 0.0, 1.0))
            _merge(g, d)
        sm = s["smile_lid"]
        if sm > 0:
            # a cheek pushing up from below: its arched top leaves the white as a smiling crescent
            d = Geo().blob((cxw - 0.2 * k, y, f.cz - rz * (1.45 - 0.75 * sm)), (rxw * 1.38, ry * 1.14, rz * 1.0), p=2.0)
            _merge(g, d)
    return g


def _merge(dst, src):
    """Appends src's bmesh into dst (both Geo)."""
    me_verts = [tuple(v.co) for v in src.bm.verts]
    index = {v: i for i, v in enumerate(src.bm.verts)}
    faces = [[index[v] for v in fc.verts] for fc in src.bm.faces]
    smooth = [fc.smooth for fc in src.bm.faces]
    base = [dst.bm.verts.new(v) for v in me_verts]
    for fc, sm in zip(faces, smooth):
        try:
            nf = dst.bm.faces.new([base[i] for i in fc])
            nf.smooth = sm
        except ValueError:
            continue
    src.bm.free()


def _marks(rig, s, f, face, skin, joint, cxw, rxw, ez_eye):
    """Age and character marks laid on the near side of the face (decals; texture, never a type's carrier)."""
    k = f.k
    marks = s["marks"]
    crease = scale(skin, 0.74)
    if "cheeks" in marks:
        g = Geo()
        c = face.hit(f.cx - 1.0 * k, f.cz - 5.2 * k)
        face.decal(g, c, F.ellipse(0, 0, 2.6 * k, 1.9 * k, 14), 0.3)
        rig.part(joint, g, rosy(skin, 0.55), highlight=False, outline=0)
    if "freckles" in marks:
        # on the cheek under the eye's lower edge (a big eye reaches 5-6 lu below its centre: freckles on the white
        # read as dirt on the eye)
        g = Geo()
        for u, v in ((-2.2, 0.8), (-0.4, 1.6), (1.2, 0.6), (-1.2, 2.7)):
            c = face.hit(f.cx + u * k, f.cz - ez_eye - v * k)
            face.decal(g, c, F.ellipse(0, 0, 0.55 * k, 0.55 * k, 8), 0.3)
        # a deep warm skin keeps its own saturation (capped at 0.38 its freckles would be grey specks)
        rig.part(joint, g, _under(scale(skin, 0.72), cap=_sat(skin) if deep_warm(skin) else 0.38), highlight=False,
                 outline=0)
    if "crow" in marks:
        g = Geo()
        x0 = cxw - rxw - 0.4 * k
        for dz, dx in ((1.6, -2.4), (0.0, -2.8), (-1.6, -2.4)):
            c = face.hit(x0 - 0.2 * k, f.cz + dz * 0.4 * k)
            face.stroke(g, c, [(0.0, 0.0), (dx * k, dz * k)], 1.0 * k, 0.3)
        rig.part(joint, g, crease, highlight=False, outline=0)
    if "fold" in marks:
        g = Geo()
        nx, _, nz = f.nose
        c = face.hit(nx - 2.6 * k, nz - 1.0 * k)
        face.stroke(g, c, [(0.0, 0.0), (-0.8 * k, -2.4 * k), (-0.4 * k, -4.6 * k)], 1.1 * k, 0.3)
        rig.part(joint, g, crease, highlight=False, outline=0)
    if "bags" in marks:
        g = Geo()
        c = face.hit(cxw + 0.4 * k, f.cz - ez_eye - 0.8 * k)
        face.stroke(g, c, [(-2.6 * k, 0.6 * k), (-0.6 * k, -0.4 * k), (1.6 * k, 0.2 * k)], 1.0 * k, 0.3)
        rig.part(joint, g, crease, highlight=False, outline=0)
    if "scar" in marks:
        g = Geo()
        c = face.hit(f.mx - 1.2 * k, f.mz - 3.0 * k)
        face.stroke(g, c, [(-1.8 * k, 1.8 * k), (1.6 * k, -2.0 * k)], 1.2 * k, 0.3)
        for t in (-0.6, 0.6):
            face.stroke(g, c, [(t * 1.6 * k - 0.9 * k, t * -1.8 * k - 0.9 * k),
                               (t * 1.6 * k + 0.9 * k, t * -1.8 * k + 0.9 * k)], 0.8 * k, 0.3)
        rig.part(joint, g, _under(mix(skin, "#F6E6DA", 0.6)), highlight=False, outline=0)
    if "scarbrow" in marks:          # a pale scar across the brow and down the lid
        g = Geo()
        c = face.hit(f.cx - 0.6 * k, f.cz + 3.6 * k)
        face.stroke(g, c, [(-1.4 * k, 3.4 * k), (1.0 * k, -3.0 * k)], 1.2 * k, 0.3)
        for t_ in (-0.5, 0.4):
            face.stroke(g, c, [(t_ * 2.4 * k - 0.9 * k, -t_ * 3.2 * k - 0.4 * k),
                               (t_ * 2.4 * k + 0.9 * k, -t_ * 3.2 * k + 0.4 * k)], 0.8 * k, 0.3)
        rig.part(joint, g, _under(mix(skin, "#F6E6DA", 0.6)), highlight=False, outline=0)
    if "soot" in marks:              # soot smudged on the cheek and the nose bridge
        g = Geo()
        for u, v, rx_, rz_ in ((-1.6, -4.4, 2.4, 1.5), (1.4, -1.4, 1.3, 0.9)):
            c = face.hit(f.cx + u * k, f.cz + v * k)
            face.decal(g, c, F.ellipse(0, 0, rx_ * k, rz_ * k, 12), 0.3)
        rig.part(joint, g, _under(mix(skin, "#4A4440", 0.45)), highlight=False, outline=0)
    if "lines" in marks:
        g = Geo()
        for dz in (8.4, 10.2):
            c = face.hit(f.cx - 1.6 * k, f.cz + dz * k)
            face.stroke(g, c, [(-2.4 * k, 0.2 * k), (0.0, 0.5 * k), (2.0 * k, 0.1 * k)], 1.0 * k, 0.3)
        rig.part(joint, g, crease, highlight=False, outline=0)
    if "mole" in marks:
        g = Geo()
        c = face.hit(f.cx + 1.4 * k, f.cz - 5.6 * k)
        face.decal(g, c, F.ellipse(0, 0, 0.9 * k, 0.9 * k, 10), 0.3)
        rig.part(joint, g, scale(skin, 0.5), highlight=False, outline=0)


def head(rig, s, *, skin, hair, c=(2.0, 0.0, 48.5), r=(11.6, 11.0, 11.4), cx=12.0, cz=48.6, nose=None,
         eye_dy=(-4.6, 4.4), eye_r=(3.6, 3.4, 4.5), pupil_r=(1.5, 2.3, 2.6), mouth_x=None, mouth_dz=-7.4,
         mouth_w=5.6, capped=True, joint="head", extra_geos=(), hide_mouth_under=None, beard_hex=None,
         brow_hex=None, ears_ok=None, part_hair=True, own=(), lite=False):
    """Builds the head of spec `s` (see `card`) in the unit's head frame and returns the Face (for more decals).

    `skin` and `hair` are the unit's palette colours unless the spec names a tone (`s["tone"]`, a complexion name
    or hex) or a hair colour (`s["hair_col"]`); the unit must then use `head_colors(s, skin, hair)` for its hands
    and other bare skin, so the body matches the face, or give the tone to every skin part at once with
    `SKIN_PALETTE = tone_palette(s, skin)` (the skin parts then ask for `skin` and the palette maps them).
    `capped`: a hat or helmet covers the cranium (its shape stays the unit's, so the hat fits). `extra_geos`: unit
    geometry the face's decals must see (a hood, a mask). `own`:
    parts a hand-built head keeps drawing itself: "brow" (its own `brow` joint), "mouth" (its own `mouth` joint and
    the face kit's mouths), "hair"; the type then gives it the sculpt, the nose, the eyes and lids, and the marks.
    `lite`: a small rider's or crewman's head without the face kit (no joints at all: the pupils, brow and mouth are
    parts of `joint`), for rigs whose mount or vehicle already owns the face kit's joint names."""
    from . import look as LK
    shown = LK.remap(skin) if LK.active() else skin
    if shown.upper() != skin.upper():
        # a palette recolours the unit's skin (the card's `tone_palette`, a cosmetic skin's): the skin parts ask for
        # the unit's colour (look.remap maps it, so a skin that recolours the body recolours the face too), and the
        # shades (marks, a rosy nose, stubble) derive from the colour that shows
        part_skin, skin = skin, shown
        hair = head_colors(s, part_skin, hair)[1]
    else:
        skin, hair = head_colors(s, skin, hair)
        part_skin = skin
    beard_col = hair_hex(s["beard_col"]) if s["beard_col"] else (beard_hex or hair)
    brow_col = hair_hex(s["brow_col"]) if s["brow_col"] else (brow_hex or beard_col)
    k = r[2] / 11.4
    # The eye must keep its white at game scale (1.83 px/lu): the pilot's small, narrowed and heavy-lidded eyes went
    # dark at 20-30 px. A heavy lid closes at half the rate past 0.36, a small eye is 0.8 of the face kit's, an almond
    # keeps 0.8 of its height, and the pupil never covers more than 55% of the white's width or 62% of its height.
    if 0.36 < s["lid"] < 0.95:
        s = dict(s, lid=0.36 + (s["lid"] - 0.36) * 0.5)
    # eyes: whites on the head, pupils on their own joint (the clips move it)
    ek = s["eye_k"]
    if s["eyes"] == "small":
        ek *= 0.8
    elif s["eyes"] == "wide":
        ek *= 1.08
    erx, ery, erz = eye_r[0] * ek, eye_r[1] * ek, eye_r[2] * ek
    if s["eye_shape"] == "almond":
        erx, erz = erx * 1.14, erz * 0.8
    elif s["eye_shape"] == "tall":
        erx, erz = erx * 0.92, erz * 1.1
    if capped and erz > eye_r[2]:
        # a bigger eye grows down from under the brim, never up into it (the Squire's pupil hid under his helmet);
        # the brows and marks follow the eye, the mouth stays where the unit put it
        drop = erz - eye_r[2]
        cz, mouth_dz = cz - drop, mouth_dz + drop
    f = Frame(c, r, cx, cz, nose, mouth_x, mouth_dz, eye_dy, eye_r, pupil_r, mouth_w)
    sk = _skull(s, f, capped)
    ns = _nose(s, f)
    beard, mous, stub = _facial_hair(s, f, skin, hair)
    # keep the white's front edge where the face kit put it (it must stand out of the skull)
    cxw = cx - 1.2 + eye_r[0] - erx
    eyes = Geo()
    for y in eye_dy:
        eyes.blob((cxw, y, cz), (erx, ery, erz))
    pk = {"small": 0.86, "wide": 0.78}.get(s["eyes"], 1.0) * s["pupil_k"]
    pe = (erx * erz / max(1e-6, eye_r[0] * eye_r[2])) ** 0.5
    prx, pry, prz = pupil_r[0] * pk * pe, pupil_r[1] * pk * pe, pupil_r[2] * pk * pe
    pc = min(1.0, 0.55 * erx / prx, 0.62 * erz / prz)
    prx, pry, prz = prx * pc, pry * pc, prz * pc
    lu, lv = s["look"]
    px = cxw + erx * 0.80 - (0.5 * k if s["lid"] > 0.2 else 0.0) + lu * erx * 0.18 - abs(lv) * erx * 0.10
    pz = cz - 0.3 * k + lv * erz * 0.42
    pup = Geo()
    for y in eye_dy:
        pup.blob((px, y - 0.4, pz), (prx, pry, prz))
    lids = _lids(s, f, cxw, (erx, ery, erz)) if (s["lid"] > 0 or s["low_lid"] > 0 or s["smile_lid"] > 0) else None
    trees = [sk, ns, eyes, pup] + list(extra_geos)
    if beard is not None:
        trees.append(beard)
    if stub is not None:
        trees.append(stub)
    if lids is not None:
        trees.append(lids)
    face = F.Face(rig, joint, trees)
    rig.part(joint, eyes, eye_col(skin, s), highlight=False)
    if not lite:
        rig.joint("pupils", joint, (px, 0, pz))
    if s["lid"] < 0.95:                       # shut eyes keep the joint (the clips move it) but show no pupil
        rig.part(joint if lite else "pupils", pup, PUPIL, outline=0)
    if s["lash"]:
        g = Geo()
        for n_, y in enumerate(eye_dy):
            sc = 1.0 if n_ == 0 else 0.8
            c = face.hit(cxw - erx * 0.15 + (0.0 if n_ == 0 else -1.0 * k), cz + erz * 0.62)
            arc = [(erx * 0.95 * math.cos(math.radians(a_)), erz * 0.42 * math.sin(math.radians(a_)) - erz * 0.08)
                   for a_ in range(30, 171, 28)]
            face.stroke(g, c, [(u * sc, v * sc) for u, v in arc], 1.3 * k * sc, 0.3)
            for dv in (0.06, 0.42):          # two flicks out of the outer corner
                face.stroke(g, c, [(-erx * 0.9 * sc, erz * dv), (-erx * 1.55 * sc, erz * (dv + 0.5) * sc)],
                            1.2 * k * sc, 0.3)
        rig.part(joint, g, F.LASH, highlight=False, outline=0)
    if "brow" not in own:
        _brow(rig, s, f, joint, brow_col, lite)
    if "mouth" not in own:
        _mouth(rig, s, f, face, joint, lite, skin)
    ex_vis = cxw + erx * 0.72
    if not lite:
        face.eye_marks([(ex_vis, cz)], erz * 0.95, part_skin)
    if "mouth" not in own and not lite:
        # the open mouths (grit, yell, O, KO) in the resting mouth's dark: deeper on a deep warm skin, where the face
        # kit's #4A2424 would match the skin's own value (the same hex on every other complexion)
        face.mouths((f.mx + 0.6 * k, f.mz - 0.4 * k), f.mouth_w * 1.05, dark=mouth_col(skin))
    _marks(rig, s, f, face, skin, joint, cxw, erx, erz)
    # the skin, the nose, the hair
    rig.part(joint, sk, part_skin)
    if s["nose"] == "bulb" or s["nose_col"]:
        ncol = s["nose_col"] or rosy(skin, 0.32)
        rig.part(joint, ns, tone(ncol), outline=0.8)
    else:
        rig.part(joint, ns, part_skin, outline=0.6)
    if lids is not None and s["lid"] >= 0.95:
        # shut, happy eyes: the lid melts into the face and a dark arc draws the closed eye
        rig.part(joint, lids, part_skin, outline=0)
        g = Geo()
        for n_, y in enumerate(eye_dy):
            sc = 1.0 if n_ == 0 else 0.8
            c = face.hit(cxw + erx * 0.25 + (0.0 if n_ == 0 else -1.0 * k), cz - erz * 0.1)
            arc = [(erx * 0.95 * math.cos(math.radians(a_)), erz * 0.45 * math.sin(math.radians(a_)))
                   for a_ in range(10, 171, 20)]
            face.stroke(g, c, [(u * sc, v * sc) for u, v in arc], 1.5 * k * sc, 0.3)
        rig.part(joint, g, F.LASH, highlight=False, outline=0)
    elif lids is not None:
        rig.part(joint, lids, part_skin, outline=0.9)
    if stub is not None:
        rig.part(joint, stub, _under(scale(mix(skin, hair, 0.36), 0.93)), outline=0.5, highlight=False)
    if beard is not None:
        rig.part(joint, beard, beard_col, finish="hair")
    if mous is not None:
        rig.part(joint, mous, beard_col, finish="hair")
    if s["ears"] and (ears_ok if ears_ok is not None else not capped):
        (x0, y0, z0), (rx, ry, rz) = f.c, f.r      # the head frame (`c` is reused for decal hits above)
        g = Geo()
        if s["ears"] == "big":
            g.blob((x0 - 0.10 * rx, y0 - ry * 0.98, cz - 1.6 * k), (3.0 * k, 2.2 * k, 4.4 * k), p=2.1, rot=(-24, 0, 14))
        else:
            g.blob((x0 - 0.14 * rx, y0 - ry * 0.96, cz - 1.6 * k), (2.4 * k, 1.6 * k, 3.4 * k), p=2.1)
        rig.part(joint, g, part_skin)
    if part_hair and "hair" not in own:
        for g in _hair(s, f, capped):
            rig.part(joint, g, hair, finish="hair")
        (x0, y0, z0), (rx, ry, rz) = f.c, f.r      # the head frame (`c` is reused for decal hits above)
        if s["hair"] == "knot" and not capped:
            # a wrap round the knot's root (dark, or the card's `hair_tie`): the band that sets the knot off
            (ax, az), (w0, w1), kr = KNOT["at"], KNOT["wrap"], KNOT["r"]
            a, b = (x0 + ax * rx * w0, y0, z0 + az * rz * w0), (x0 + ax * rx * w1, y0, z0 + az * rz * w1)
            big = sum(kr) / 3 * k                                   # the knot's radius
            d = math.dist((x0 + ax * rx, z0 + az * rz), ((a[0] + b[0]) / 2, (a[2] + b[2]) / 2))
            wr = math.sqrt(max(big * big - d * d, (0.45 * big) ** 2)) + KNOT["proud"] * k
            g = Geo().lathe([(wr - 0.3 * k, 0.0), (wr, 0.5 * math.dist(a, b)), (wr - 0.3 * k, math.dist(a, b))], a, b,
                            segs=16)
            tie = s.get("hair_tie")
            if tie == "team":
                rig.part(joint, g, team=True, outline=0.5)
            else:
                rig.part(joint, g, tie or _under(scale(hair, 0.55)), outline=0.5)
        if s["hair"] == "braid" and not lite:
            # a plait from under the hat down the back, on its own follow-through joint (REVIEW nit 1: a cue that she
            # is a woman which survives at 20-30 px); it hangs behind the shoulders, clear of the torso
            (tx, tz), (ex, ez), (ty, ey) = BRAID["top"], BRAID["tip"], BRAID["y"]
            top, tip = (x0 + tx * rx, y0 + ty * ry, z0 + tz * rz), (x0 + ex * rx, y0 + ey * ry, z0 + ez * rz)
            rig.secondary("braid", joint, top, tip, max_deg=BRAID["max_deg"], gain=1.2)
            lean = math.degrees(math.atan2(top[0] - tip[0], top[2] - tip[2]))     # the plaits follow the braid's slope
            g = Geo()
            n = BRAID["n"]
            for i in range(n):
                t = (i + 0.5) / n
                px_, py_, pz_ = (top[j] + (tip[j] - top[j]) * t for j in range(3))
                side = 0.5 * k * (1 if i % 2 else -1)
                rr = (BRAID["r"] - 0.5 * t) * k
                g.blob((px_ + 0.25 * side, py_ + side, pz_), (rr, rr * 0.9, rr * 1.3), p=2.0, rot=(0, -lean, 0))
            rig.part("braid", g, hair, finish="hair")
            g = Geo().blob((tip[0] - 0.2 * k, tip[1], tip[2] - 1.6 * k), (1.3 * k, 1.2 * k, 1.8 * k), p=2.1)   # tuft
            rig.part("braid", g, hair, finish="hair")
            g = Geo().blob((tip[0] + 0.3 * k, tip[1], tip[2] + 0.4 * k), (1.5 * k, 1.5 * k, 1.1 * k), p=2.2)   # tie
            rig.part("braid", g, s.get("hair_tie") or BRAID["tie"] or _under(scale(hair, 0.6)), outline=0.5)
    return face


def head_colors(s, skin, hair):
    """(skin, hair) for this spec: the spec's tone and hair colour win over the unit's palette."""
    sk = tone(s["tone"]) if s.get("tone") else skin
    hr = hair_hex(s["hair_col"]) if s.get("hair_col") else hair
    return sk, hr


def tone_palette(s, unit_skin, derived=()):
    """The spec's complexion as a palette (`SKIN_PALETTE`, applied by look.remap) for a unit whose body parts use the
    age's shared skin colour through shared builders (hands, forearms, ears, a bare chest): {unit_skin: tone} plus,
    for each function in `derived` (a far limb's darker copy, for example), {fn(unit_skin): fn(tone)}. Empty when
    the spec keeps the unit's skin. A unit with cosmetic skins merges it into each skin's palette (a skin's own
    mapping wins), because a skin's palette replaces the unit's."""
    if not s.get("tone"):
        return {}
    t = tone(s["tone"])
    pal = {unit_skin.upper(): t.upper()}
    for fn in derived:
        pal[fn(unit_skin).upper()] = fn(t).upper()
    return pal


# -- builds ------------------------------------------------------------------------------------------------
# A build changes the body's girth only: the parts of the core (torso, hips) scale about the torso's centre and the
# limbs thicken or thin about their own axes. Joints, trackers, weapons and hands never move, so reach, the clips'
# anchors and the lunge proxy stay; decals on a joint move with their surface (one affine map per joint). Call it at
# the end of `build()`, before the damage spots (they are cast at the parts as built).
BUILDS = {
    "standard": None,
    "stocky": dict(core=(1.07, 1.06), limb=1.12, core_z=27.0),
    "lean": dict(core=(0.94, 0.95), limb=0.88, core_z=27.0),
    "heavy": dict(core=(1.13, 1.08), limb=1.06, core_z=24.0),
}
CORE = ("torso", "hips")
LIMBS = ("arm_r", "arm_l", "fore_r", "fore_l", "thigh_r", "thigh_l", "shin_r", "shin_l")


def apply_build(rig, kind, core=CORE, limbs=LIMBS, core_x=0.0, core_z=None, skip=(), waist=(15.0, 21.0)):
    """Scales the mesh data of the parts on `core` joints (x: depth in profile, y: width) about (core_x, 0, core_z)
    and the parts on `limbs` about their joint's vertical axis. The core's change ramps in from `waist[0]` to
    `waist[1]` (character z), so the waist stays where a hem, a skirt or a robe on its own joint meets it. `skip`:
    joint names left alone (a prop on the torso joint that must not move). Returns the number of parts changed."""
    spec = BUILDS.get(kind)
    if not spec:
        return 0
    import numpy as np
    cz = spec["core_z"] if core_z is None else core_z
    sx, sy = spec["core"]
    lk = spec["limb"]
    n = 0
    for part in rig.parts:
        j = part["joint"]
        if j in skip or (j not in core and j not in limbs):
            continue
        R = rig.rest[j]
        if j in core:
            P = (core_x - R.x, 0.0 - R.y, cz - R.z)
            S = (sx, sy, 1.0)
        else:
            P = (0.0, 0.0, 0.0)
            S = (lk, lk, 1.0)
        for o in (part["obj"], part["hull"]):
            if o is None:
                continue
            me = o.data
            m = len(me.vertices)
            if m == 0:
                continue
            co = np.empty(m * 3, np.float64)
            me.vertices.foreach_get("co", co)
            co = co.reshape(-1, 3)
            if j in core:
                w = np.clip((co[:, 2] + R.z - waist[0]) / max(1e-6, waist[1] - waist[0]), 0.0, 1.0)
            else:
                w = 1.0
            for i in range(3):
                co[:, i] = P[i] + (1.0 + (S[i] - 1.0) * w) * (co[:, i] - P[i])
            me.vertices.foreach_set("co", co.ravel())
            me.update()
        n += 1
    return n


def pin_head(rig, at, joint="head", torso=("torso",)):
    """Keeps the head tracker (item 38 B0: the damage bundle's per-frame head point, which the runtime's combat staging
    uses to keep heads apart and to bound a large body's reach) where the shipped head's box centre was: `at` is the
    point (x, z) on `joint` that projected there at rest (`S/faces/tools/head_pins.py` measured it in the shipped
    tree). A new head may be bigger or longer than the old one; its staging must not move."""
    rig.body_trackers(list(torso), (joint, (float(at[0]), float(at[1]))))
