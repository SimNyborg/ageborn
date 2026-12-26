"""Painted sky designs per scene (job 6; drawn by `skypaint`, numpy only, so a sky can be previewed without Blender).

Each design reads in depth: one big near tower high in the sky (the desktop's), smaller clouds whose flat bases step
down toward the horizon, then flat streaks just over it (on phone only the lowest band shows under the HUD, so it stays
light: small far clouds and pale sky). The brightest lit flank sits behind the scene's landmark."""
import random

from world.scenes import skypaint as sp


# cloud tones (lit, body, shade, under): far ones pale and low in contrast, near ones with a deeper shade (job 6)
TONES_FAR = (0xF4F5F3, 0xE8ECEE, 0xD7DDE3, 0xCDD4DC)
TONES_MID = (0xFCFBF6, 0xEDEFEE, 0xCFD8DE, 0xBFCAD3)
TONES_NEAR = (0xF6F7F6, 0xE0E5E9, 0xBEC8D2, 0xAAB6C2)
STREAK = (0xF6F7F4, 0xEDF0F0, 0xDDE3E8)


def warm(tones, t=0.35, to=0xFFF0D8):
    """A cloud palette warmed toward `to` (a Mediterranean or desert light)."""
    return tuple(sp.mixhex(c, to, t * (1.0 - 0.5 * i / max(1, len(tones) - 1))) for i, c in enumerate(tones))


def grey(tones, t=0.3, to=0x9AA0A6):
    """A cloud palette greyed toward `to` (an overcast or a moor's light)."""
    return tuple(sp.mixhex(c, to, t) for c in tones)


def cu(sky, x, base, w, h, peaks, seed, tones, lean=0.06, r_top=0.15, r_bot=0.26, band=0.1, **kw):
    """One painted cumulus (heap, cel bands, its flat shaded base inside the silhouette)."""
    lobes = sp.heap(x, base, w, h, peaks=peaks, seed=seed, lean=lean, r_top=r_top, r_bot=r_bot, density=0.63)
    sp.paint_heap(sky, lobes, base, base - h, tones, edge=0.05, **kw)
    sp.base_band(sky, x, base, w * 0.97, max(4.0, h * band), tones[3], tones[2], seed=seed)


# (item 55 audit 2, review round 1, FIX 1: one grey-bellied heap with the same lobes recurred from Medieval to the
# Future) the cloud families by age, as the runtime's CLOUD_SET (src/visuals/backdrops/sky.ts) has them: the fleece
# heap (`cu`) stays Stone and Bronze's; towering cumulus for Medieval and Gunpowder (`tcu`), long flat banks for
# Industrial and Modern (`scu`), lenses for the Future (`lens`); each family has three forms of its own.
# A tower: narrow turrets over a slim body (peaks as `sp.heap` takes them, the body's share of the height)
TOWERS = {
    "keep": ([(-0.16, 1.0, 0.21), (0.3, 0.66, 0.18), (-0.6, 0.44, 0.16)], 0.3),    # one main turret, a lower one each side
    "twin": ([(-0.28, 1.0, 0.19), (0.16, 0.9, 0.18), (0.62, 0.4, 0.14)], 0.28),     # two turrets of near one height
    "spire": ([(0.02, 1.0, 0.17), (-0.44, 0.5, 0.18), (0.48, 0.34, 0.16)], 0.26),   # one tall column, low shoulders
}


def tcu(sky, form, x, base, w, h, seed, tones, lean=0.12, band=0.07, **kw):
    """One towering cumulus of the Medieval and Gunpowder skies: `form` from TOWERS, small cauliflower lobes up the
    turrets, leaning downwind, its flat shaded base inside the silhouette."""
    peaks, body = TOWERS[form]
    lobes = sp.heap(x, base, w, h, peaks=peaks, seed=seed, lean=lean, body=body, r_top=0.075, r_bot=0.14, density=0.5)
    sp.paint_heap(sky, lobes, base, base - h, tones, edge=0.07, **kw)
    sp.base_band(sky, x, base, w * 0.9, max(4.0, h * band), tones[3], tones[2], seed=seed)


# A bank: big low swells over a body nearly its full height (peaks, body); "sheet" breaks into cells along one base
BANKS = {
    "roll": ([(-0.5, 1.0, 0.36), (0.02, 0.9, 0.42), (0.52, 0.96, 0.34)], 0.8),     # a long low roll, a run of swells
    "shelf": ([(-0.56, 1.0, 0.3), (-0.1, 0.76, 0.42), (0.46, 0.5, 0.46)], 0.42),   # thick upwind, a long flat tail downwind
    "sheet": ([(0.0, 1.0, 0.5)], 0.8),                                              # stratocumulus cells on one base
}


def scu(sky, form, x, base, w, h, seed, tones, band=0.16, **kw):
    """One long flat bank of the Industrial and Modern skies (stratocumulus): `form` from BANKS, big lobes (a few rows
    at most) so the top is a run of low swells and the base a broad shaded band; "sheet" is a row of cells of their own
    widths and heights with gaps of sky between them."""
    peaks, body = BANKS[form]
    rnd = random.Random(seed)
    # (a run of equal swells reads as a row of scallops) a few smaller swells of their own sizes along the top
    peaks = list(peaks) + [(rnd.uniform(-0.85, 0.85), rnd.uniform(0.55, 0.95), rnd.uniform(0.1, 0.22)) for _ in range(rnd.randint(2, 4))]
    if form == "sheet":
        n = max(3, int(round(w / (h * 2.6))))
        edges = sorted(rnd.uniform(0.0, 1.0) for _ in range(n - 1))
        cuts = [0.0] + edges + [1.0]
        cells = [(a, b) for a, b in zip(cuts, cuts[1:]) if b - a > 0.08]
    else:
        cells = [(0.0, 1.0)]
    kw.setdefault("height_k", 0.55)
    for i, (a, b) in enumerate(cells):
        cw = (b - a) * w * (0.86 if len(cells) > 1 else 1.0)
        ch = h * (rnd.uniform(0.7, 1.0) if len(cells) > 1 else 1.0)
        cx = x - w / 2 + (a + b) / 2 * w
        lobes = sp.heap(cx, base, cw, ch, peaks=peaks, seed=seed * 7 + i, lean=0.02, body=body, r_top=0.3, r_bot=0.38, density=0.7)
        sp.paint_heap(sky, lobes, base, base - ch, tones, edge=0.04, corner=0.4, **kw)
        sp.base_band(sky, cx, base, cw * 0.94, max(3.0, ch * band), tones[3], tones[2], seed=seed + i, amp=0.25)


# A lens: (plates, step, shrink, lean, under) for `sp.paint_lens`
LENSES = {
    "single": (1, 0.0, 0.0, 0.0, 0.42),     # one smooth almond
    "stack": (3, 0.6, 0.2, 0.03, 0.36),     # the pile of plates
    "cap": (2, 0.74, 0.46, -0.08, 0.3),     # a long flat lens, a small one riding high on its upwind end
}


def lens(sky, form, x, y, w, h, seed, tones):
    """One lenticular cloud of the Future skies: `form` from LENSES, (x, y) the lowest plate's axis."""
    plates, step, shrink, lean, under = LENSES[form]
    sp.paint_lens(sky, x, y, w, h, tones, plates=plates, seed=seed, step=step, shrink=shrink, lean=lean, under=under)


def far(sky, family, x, base, w, h, seed, tones):
    """A small far cloud of a family, its form picked by `seed`, sized from a fleece heap's footprint (w, h): a tower
    narrower and taller, a bank longer and flatter, a lens longer and thin, its axis where the heap's middle was."""
    if family == "tower":
        tcu(sky, ("twin", "spire", "keep")[seed % 3], x, base, w * 0.8, h * 1.5, seed, tones)
    elif family == "bank":
        scu(sky, ("roll", "sheet", "shelf")[seed % 3], x, base, w * 1.4, h * 0.6, seed, tones)
    else:
        lens(sky, ("single", "stack", "single")[seed % 3], x, base - h * 0.45, w * 1.3, h * 0.42, seed, tones)


def streaks(sky, base, items, tones=STREAK):
    """Far streaks along the horizon: (x, w, h, seed) each, a few thin lenses with frayed ends."""
    for (x, w, h, seed) in items:
        sky.wisp(x, base - h * 0.55 - (seed % 3) * 2.0, w, h * 0.9, tones, seed=seed, n=4)


def _rel(cx, base, lobes):
    """Lobes given relative to a cloud's centre and base: (dx, up, r) -> (x, screen y, r)."""
    return [(cx + dx, base - up, r) for (dx, up, r) in lobes]


# A: the near towering cumulus over the gallery mill (desktop): a broad body, the main turret rising left of centre and
# leaning downwind, a lower turret on its right, a shoulder on its left; the body's lit top edge draws the turrets' feet
POLDER_A_BACK = [(-40, 60, 72), (-30, 120, 64), (-18, 170, 54), (-6, 205, 42), (-34, 216, 30), (14, 214, 30), (-58, 190, 28), (30, 186, 30),
                 (90, 66, 58), (104, 110, 46), (96, 142, 32), (126, 130, 30), (-150, 50, 50), (-168, 80, 34), (-124, 90, 36)]
POLDER_A_FRONT = [(-190, 20, 44), (-130, 26, 64), (-50, 30, 76), (40, 30, 76), (120, 26, 64), (190, 18, 44)]
# B: low and far, right behind the mill: a modest heap whose sunlit left flank is the brightest light in the frame
POLDER_B_BACK = [(-30, 40, 34), (-14, 66, 28), (8, 76, 22), (-40, 70, 20), (30, 50, 28), (52, 40, 20)]
POLDER_B_FRONT = [(-96, 12, 20), (-62, 18, 28), (-18, 22, 34), (30, 20, 32), (74, 16, 24), (108, 11, 16)]


def polder(arr, f):
    """The Windmill Polder: a Dutch summer sky lit from the upper left. Cloud B, low and far, stands right behind the
    gallery mill (back x 250-480 at the views where the mill shows): its sunlit flank is the strongest light in the
    frame, so the mill's dark sails cut across it. The big tower A rides above it at lower contrast (desktop), C, D and
    E step down toward the horizon, a row of flat streaks of uneven length lies along it."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    # the horizon streaks first (the farthest), then the far clouds, then the near ones over them (review: rounded
    # bands read as white pills; each streak is now a few thin lenses whose ends fray)
    for (x, w, h, seed) in ((-200, 300, 11, 1), (80, 150, 8, 2), (350, 330, 13, 3), (690, 180, 9, 4), (950, 300, 12, 5), (1250, 210, 10, 6),
                            (1430, 150, 8, 7)):
        base = -206 - (seed % 3) * 2.0
        sky.wisp(x, base - h * 0.55, w, h * 0.9, (0xF6F7F4, 0xEDF0F0, 0xDDE3E8), seed=40 + seed, n=4)
    # E (far, left), D (far, right of centre): bases stepping down toward the horizon
    for (x, base, w, h, seed, peaks, tones) in (
            (-140, -262, 200, 52, 12, [(-0.2, 1.0, 0.35), (0.35, 0.7, 0.3)], (0xF4F5F3, 0xE8ECEE, 0xD7DDE3, 0xCDD4DC)),
            (740, -256, 180, 44, 11, [(0.1, 1.0, 0.4)], (0xF4F5F3, 0xE8ECEE, 0xD7DDE3, 0xCDD4DC))):
        far(sky, "tower", x, base, w, h, seed, tones)
    # C (far off on the right): the heavier cloud with a dark belly, a shower falling from it to the horizon, balancing
    # the mill (the shower first, its top behind the cloud). Review: on the phone its belly sat behind the HUD's right
    # cluster and darkened it; its base is lower (a distant shower cloud), so the belly falls just under the bar there
    # (base -256: -243 on the phone after the fit) and the lit upper body is what the HUD covers
    sky.veil(1130, -264, -200, 180, 0x9AA6B2, alpha=0.2, slant=0.1, seed=13)
    tcu(sky, "twin", 1110, -256, 340, 190, 13, (0xEAEDEE, 0xD0D7DE, 0xA9B4C1, 0x909CAD), band=0.12, height_k=0.75, v0=0.4)
    # A (near, high: the desktop's tower over the mill), softer than B
    tcu(sky, "keep", 300, -356, 380, 260, 14, (0xE6EAEC, 0xD4DCE2, 0xB8C3CF, 0xA4B0BE))
    # B (low and far, right behind the mill): the brightest lit flank in the frame, a light underside
    tcu(sky, "spire", 330, -220, 220, 130, 15, (0xFFFFFC, 0xF1F3F4, 0xD9E0E6, 0xCFD7DF), band=0.05)
    return sp.over_under(arr, sky.buf)


def cove(arr, f):
    """Treasure Cove: a trade-wind sky over a tropical sea, lit from the upper left. The volcano island on the right
    makes its own weather: a towering cumulus stands on its peak (base on the summit, the turrets leaning downwind), the
    desktop's big cloud. Over the open sea the trade cumulus sail in rows, their flat bases at one height stepping down
    toward the horizon, smaller and flatter as they go; the sky over the fort stays open, so its pale walls stand on
    clear blue. Low flat streaks lie along the sea's horizon (about y -240)."""
    sky = sp.Sky(f, sun=(-0.62, 0.58, 0.53))
    # the horizon streaks (the farthest), partly behind the islands
    for (x, w, h, seed) in ((-160, 220, 9, 1), (120, 260, 11, 2), (430, 160, 8, 3), (660, 280, 12, 4), (980, 180, 9, 5), (1300, 240, 10, 6)):
        base = -246 - (seed % 3) * 2.0
        sky.cloud(sp.bank(x, base, w, h, seed=60 + seed), base, base - h * 1.5, (0xFAF8F2, 0xF2F1EC, 0xE4E8E8, 0xDCE2E4), rim=0.5, height_k=0.5,
                  flank=0.05, smooth_k=0.6)
    # the trade cumulus over the open sea: one base height per row, stepping down toward the horizon
    tones_far = (0xFAF8F2, 0xEEF0EE, 0xDCE2E6, 0xD0D8DE)
    for (x, base, w, h, seed, peaks) in (
            (-120, -276, 170, 46, 21, [(-0.2, 1.0, 0.36), (0.36, 0.72, 0.3)]),
            (150, -270, 120, 32, 22, [(0.0, 1.0, 0.45)]),
            (760, -266, 150, 38, 23, [(-0.15, 1.0, 0.4), (0.4, 0.6, 0.28)]),
            (950, -258, 96, 24, 24, [(0.1, 1.0, 0.5)])):
        far(sky, "tower", x, base, w, h, seed, tones_far)
    # a nearer row, higher (desktop): two cumulus left of the fort, the sky over the fort left open
    tones_mid = (0xFCFBF6, 0xEDEFEE, 0xCFD8DE, 0xBFCAD3)
    for (x, base, w, h, seed, peaks) in (
            (-60, -350, 300, 96, 31, [(-0.3, 1.0, 0.3), (0.2, 0.74, 0.26), (0.6, 0.46, 0.18)]),
            (240, -392, 190, 62, 32, [(0.05, 1.0, 0.4)])):
        tcu(sky, ("keep", "spire")[seed % 2], x, base, w * 0.85, h * 1.5, seed, tones_mid, lean=0.08)
    # the island's own tower: its base on the volcano's summit (x about 1200, y -336), turrets rising and leaning downwind
    # (to the right), the shaded flank away from the sun, a grey base where it sits on the peak
    tcu(sky, "spire", 1190, -334, 340, 270, 33, (0xFFFEF8, 0xEDEFEE, 0xC4CFD8, 0xA9B6C2), height_k=0.7, v0=0.35)
    return sp.over_under(arr, sky.buf)


def iron(arr, f):
    """Iron Valley: a smoggy afternoon. The chimneys' smoke has spread into a canopy over the valley: torn layers of
    their own thickness, brown-grey, thicker and darker downwind to the right; a low sun on the left glows through a thin
    part of it (a soft pale disc, no rays); thinner banks lower down, a warm haze along the horizon. The stacks' own
    columns rise into it from the far strip (industrial.far_paint). No heaps: in this valley the cloud is smoke."""
    sky = sp.Sky(f, sun=(-0.7, 0.5, 0.5))
    for (x, y, w, h, seed) in ((-120, -214, 520, 16, 1), (420, -210, 600, 14, 2), (980, -216, 560, 18, 3), (1380, -212, 300, 12, 4)):
        sky.wisp(x, y, w, h, (0xEDE4D2, 0xE4DACA, 0xD8CEBE), seed=70 + seed, n=3)
    # (job 6, the review's second round: a clean disc in a clear patch) the sun low behind the lowest bank's thin edge,
    # glowing through it: the bank thinned over it, not cleared
    sun = (196, -397, 20)
    sky.disc(sun[0], sun[1], sun[2], 0xF8F0DE, halo=1.8, halo_color=0xF2E6CE, halo_alpha=0.2)
    thin = (sun[0], sun[1], 110)
    # the lower, thinner banks
    for (x, y, w, h, seed) in ((40, -296, 380, 12, 11), (560, -304, 460, 14, 12), (1080, -290, 520, 18, 13), (1420, -310, 300, 14, 14)):
        sky.wisp(x, y, w, h, (0xE0D6C6, 0xD2C8B8, 0xC4BAAC), seed=90 + seed, n=4, torn=0.35)
    # the canopy: torn layers, thin over the sun, thicker and darker downwind (t: how far downwind)
    # (the review's second round: every bank ended in the same cigar tip) their ends torn into ragged strands; one bank
    # (over the middle of the valley) broken up into streaks
    for (x, y, w, h, seed, t) in ((150, -404, 520, 22, 21, 0.0), (520, -446, 640, 40, 22, 0.3), (980, -420, 560, 54, 23, 0.6),
                                  (1340, -438, 460, 70, 24, 0.9), (360, -470, 700, 30, 25, 0.2), (860, -500, 820, 58, 26, 0.55),
                                  (1300, -520, 560, 66, 27, 0.85)):
        lit = sp.mixhex(0xE6DCCA, 0xC6BAAA, t)
        body = sp.mixhex(0xD4C8B6, 0xA89C8E, t)
        shade = sp.mixhex(0xC2B6A6, 0x8E8276, t)
        sky.wisp(x, y, w, h, (lit, body, shade), seed=100 + seed, n=5, torn=0.45 - 0.2 * t, thin_at=thin, fray=0.75,
                 thin_min=0.62 if seed == 21 else 0.35)
    t = 0.4
    tones = (sp.mixhex(0xE6DCCA, 0xC6BAAA, t), sp.mixhex(0xD4C8B6, 0xA89C8E, t), sp.mixhex(0xC2B6A6, 0x8E8276, t))
    for k, (dx, dy, w, h) in enumerate(((-120, -6, 230, 5.0), (-30, 2, 190, 4.0), (60, -1, 250, 5.5), (150, 7, 150, 3.5), (-60, 11, 120, 3.0))):
        sky.wisp(700 + dx, -390 + dy, w, h, tones, seed=128 + k, n=2, fray=0.9)
    return sp.over_under(arr, sky.buf)


def coast(arr, f):
    """The Star Fort Coast: an Atlantic fair-weather sky, lit from the upper left. A tall cumulus builds over the
    headland on the right (the desktop's), a row of smaller ones further off, their bases stepping down to the sea's
    horizon (about y -198), flat streaks along it; the sky over the fort stays open, so its pale walls stand on clear
    blue."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    streaks(sky, -204, ((-180, 260, 9, 1), (160, 180, 7, 2), (700, 240, 10, 3), (1040, 160, 8, 4), (1360, 220, 9, 5)))
    for (x, base, w, h, seed, peaks) in ((-90, -238, 160, 40, 31, [(-0.2, 1.0, 0.4), (0.4, 0.7, 0.3)]), (300, -232, 110, 28, 32, [(0.0, 1.0, 0.5)]),
                                         (780, -236, 140, 34, 33, [(0.1, 1.0, 0.45)]), (1320, -242, 150, 40, 34, [(-0.1, 1.0, 0.4)])):
        far(sky, "tower", x, base, w, h, seed, TONES_FAR)
    tcu(sky, "spire", 90, -304, 190, 120, 35, TONES_MID)
    tcu(sky, "keep", 1120, -350, 380, 250, 36, TONES_NEAR, height_k=0.7)
    return sp.over_under(arr, sky.buf)


# -- the Future (job 6, the review's first round: a band of identical round puffs behind every Future skyline read as a
# bead row in the sky; bare sun discs at the top edge) --------------------------------------------------------------
SPIRE_STREAK = (0xFFFFFF, 0xF2F4F6, 0xDCE2EA)
SPIRE_FAR = (0xFFFFFF, 0xF4F4F2, 0xDCDEE4, 0xE6D8C6)
SPIRE_HEAP = (0xFAFAFA, 0xC2CAD6, 0x98A2B4, 0xBCB0A2)   # (lit tops, body, shade, warm under) of the heap behind the arch


def spire(arr, f):
    """Spire City on a World's Fair day (item 55 audit 2, art-6: it stood at a lilac dusk, off the Future palette): a clear
    blue sky, the sun high off the left edge; long high streaks of white cirrus thinning to the right, one low distant
    bank over the river mouth, flat-based. A broad cumulus stands low behind the arch (job 6, the review: the white
    arch on a pale sky was a thin line with nothing behind it): its body in its own shade, cool blue-grey and warm on
    its underside from the city's light below, its lit tops white above the arch, so the white arch on the shaded body
    is the frame's strongest contrast."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.55))
    # (the review's second look: the streaks four identical thin lines with tapered ends) streaks of their own
    # thicknesses and lengths: one long thick band of several lenses, one broken into pieces, thin wisps
    for (x, y, w, h, seed, fray, n, torn) in ((-120, -470, 460, 12, 61, 0.7, 5, 0.0), (330, -522, 150, 4, 62, 0.9, 2, 0.0),
                                              (480, -512, 110, 3, 69, 0.95, 2, 0.0), (860, -455, 560, 9, 63, 0.75, 4, 0.45),
                                              (1270, -505, 260, 5, 64, 0.85, 3, 0.0), (150, -392, 200, 3, 65, 0.9, 2, 0.0),
                                              (1080, -380, 340, 7, 66, 0.8, 4, 0.3)):
        sky.wisp(x, y, w, h, SPIRE_STREAK, seed=seed, n=n, fray=fray, torn=torn)
    lens(sky, "single", 1060, -252, 330, 20, 67, SPIRE_FAR)
    lens(sky, "stack", 488, -214, 580, 78, 68, SPIRE_HEAP)
    return sp.over_under(arr, sky.buf)


def skyway(arr, f):
    """Skyway Metropolis under a clear noon: one big cumulus standing behind the arcology, its shaded body
    behind the terraces (the hero's lit stone against a cloud's shade), its lit tops above them; small far heaps over the
    right-hand towers' gaps; streaks along the horizon."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    streaks(sky, -206, ((420, 240, 8, 71), (760, 200, 7, 72), (1180, 260, 9, 73), (1420, 180, 7, 74)))
    far(sky, "lens", 960, -244, 120, 30, 75, TONES_FAR)
    far(sky, "lens", 1300, -250, 150, 36, 76, TONES_FAR)
    # (round 3: it moved with the arcology; REVIEW: a pile of perfect spheres with one ball on top, a snowman's head) a broad
    # heap with several small turrets of their own heights along its top, no single crowning ball
    lens(sky, "stack", 420, -250, 640, 86, 77, TONES_NEAR)
    lens(sky, "cap", -40, -392, 380, 30, 78, TONES_MID)
    return sp.over_under(arr, sky.buf)


def gardens(arr, f):
    """Terraformed Gardens in a warm afternoon haze: flat warm streaks low over the hills, one soft far bank over the
    lake's gap; the sun off the frame on the left."""
    sky = sp.Sky(f, sun=(-0.6, 0.6, 0.53))
    streaks(sky, -214, ((-140, 300, 9, 81), (420, 260, 8, 82), (820, 220, 7, 83), (1260, 300, 9, 84)), tones=warm(STREAK, 0.4))
    lens(sky, "cap", 560, -246, 300, 26, 85, warm(TONES_FAR, 0.3))
    return sp.over_under(arr, sky.buf)
