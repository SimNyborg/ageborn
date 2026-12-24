"""Painted sky designs per scene (job 6; drawn by `skypaint`, numpy only, so a sky can be previewed without Blender).

Each design reads in depth: one big near tower high in the sky (the desktop's), smaller clouds whose flat bases step
down toward the horizon, then flat streaks just over it (on phone only the lowest band shows under the HUD, so it stays
light: small far clouds and pale sky). The brightest lit flank sits behind the scene's landmark."""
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
        lobes = sp.heap(x, base, w, h, peaks=peaks, seed=seed, lean=0.06, r_top=0.16, r_bot=0.27, density=0.64)
        sp.paint_heap(sky, lobes, base, base - h, tones, edge=0.05)
        sp.base_band(sky, x, base, w * 0.96, max(4.0, h * 0.1), tones[3], tones[2], seed=seed)
    # C (far off on the right): the heavier cloud with a dark belly, a shower falling from it to the horizon, balancing
    # the mill (the shower first, its top behind the cloud). Review: on the phone its belly sat behind the HUD's right
    # cluster and darkened it; its base is lower (a distant shower cloud), so the belly falls just under the bar there
    # (base -256: -243 on the phone after the fit) and the lit upper body is what the HUD covers
    sky.veil(1130, -264, -200, 180, 0x9AA6B2, alpha=0.2, slant=0.1, seed=13)
    lobes = sp.heap(1110, -256, 380, 150, peaks=[(-0.28, 1.0, 0.26), (0.22, 0.78, 0.24), (0.62, 0.5, 0.16)], seed=13, lean=0.07, r_top=0.12,
                    r_bot=0.22, density=0.62)
    sp.paint_heap(sky, lobes, -256, -406, (0xEAEDEE, 0xD0D7DE, 0xA9B4C1, 0x909CAD), height_k=0.75, v0=0.4)
    sp.base_band(sky, 1110, -256, 370, 20, 0x8C98A6, 0xA0ABB8, seed=13)
    # A (near, high: the desktop's tower over the mill), softer than B
    lobes = sp.heap(300, -356, 420, 212, peaks=[(-0.22, 1.0, 0.3), (0.32, 0.62, 0.22), (-0.66, 0.5, 0.18)], seed=14, lean=0.08, r_top=0.12,
                    r_bot=0.21, density=0.62)
    sp.paint_heap(sky, lobes, -356, -568, (0xE6EAEC, 0xD4DCE2, 0xB8C3CF, 0xA4B0BE))
    sp.base_band(sky, 300, -356, 410, 18, 0xA2AEBD, 0xB4BFCB, seed=1)
    # B (low and far, right behind the mill): the brightest lit flank in the frame, a light underside
    lobes = sp.heap(330, -220, 270, 90, peaks=[(-0.25, 1.0, 0.32), (0.3, 0.66, 0.26)], seed=15, lean=0.04, r_top=0.17, r_bot=0.28, density=0.64)
    sp.paint_heap(sky, lobes, -220, -310, (0xFFFFFC, 0xF1F3F4, 0xD9E0E6, 0xCFD7DF), edge=0.04)
    sp.base_band(sky, 330, -220, 264, 7, 0xCDD5DE, 0xD9E0E6, seed=3)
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
        lobes = sp.heap(x, base, w, h, peaks=peaks, seed=seed, lean=0.06, r_top=0.17, r_bot=0.28, density=0.64)
        sp.paint_heap(sky, lobes, base, base - h, tones_far, edge=0.05)
        sp.base_band(sky, x, base, w * 0.96, max(4.0, h * 0.1), tones_far[3], tones_far[2], seed=seed)
    # a nearer row, higher (desktop): two cumulus left of the fort, the sky over the fort left open
    tones_mid = (0xFCFBF6, 0xEDEFEE, 0xCFD8DE, 0xBFCAD3)
    for (x, base, w, h, seed, peaks) in (
            (-60, -350, 300, 96, 31, [(-0.3, 1.0, 0.3), (0.2, 0.74, 0.26), (0.6, 0.46, 0.18)]),
            (240, -392, 190, 62, 32, [(0.05, 1.0, 0.4)])):
        lobes = sp.heap(x, base, w, h, peaks=peaks, seed=seed, lean=0.07, r_top=0.14, r_bot=0.24, density=0.63)
        sp.paint_heap(sky, lobes, base, base - h, tones_mid, edge=0.05)
        sp.base_band(sky, x, base, w * 0.98, max(5.0, h * 0.12), tones_mid[3], tones_mid[2], seed=seed)
    # the island's own tower: its base on the volcano's summit (x about 1200, y -336), turrets rising and leaning downwind
    # (to the right), the shaded flank away from the sun, a grey base where it sits on the peak
    lobes = sp.heap(1190, -334, 380, 236, peaks=[(-0.3, 0.8, 0.22), (0.02, 1.0, 0.26), (0.42, 0.66, 0.2)], seed=33, lean=0.09, r_top=0.11,
                    r_bot=0.2, density=0.62)
    sp.paint_heap(sky, lobes, -334, -570, (0xFFFEF8, 0xEDEFEE, 0xC4CFD8, 0xA9B6C2), height_k=0.7, v0=0.35)
    sp.base_band(sky, 1190, -334, 370, 16, 0xA4B1BE, 0xB9C5CF, seed=33)
    return sp.over_under(arr, sky.buf)


def iron(arr, f):
    """Iron Valley: a smoggy afternoon. A low sun on the left glows pale through the haze (a soft disc, no rays), a
    streak of smoke drawn across it; the chimneys' smoke has spread into a canopy of long brown-grey banks that lean
    and thicken downwind to the right, highest on the desktop; lighter, thinner banks lower down; a warm haze along the
    horizon. No heaps: in this valley the cloud is smoke."""
    sky = sp.Sky(f, sun=(-0.7, 0.5, 0.5))
    # the haze along the horizon (behind the viaduct and the ridges)
    for (x, y, w, h, seed) in ((-120, -214, 520, 16, 1), (420, -210, 600, 14, 2), (980, -216, 560, 18, 3), (1380, -212, 300, 12, 4)):
        sky.wisp(x, y, w, h, (0xEDE4D2, 0xE4DACA, 0xD8CEBE), seed=70 + seed, n=3)
    # the sun, low on the left, a smoke streak across its lower part
    sky.disc(170, -352, 21, 0xF8F0DE, halo=1.6, halo_color=0xF2E6CE, halo_alpha=0.16)
    sky.wisp(150, -344, 240, 7, (0xE2D8C6, 0xD8CEBC, 0xCCC2B2), seed=81, n=3)
    # the lower, thinner banks (phone and desktop)
    for (x, y, w, h, seed) in ((40, -292, 380, 12, 11), (560, -300, 460, 14, 12), (1080, -284, 520, 16, 13), (1420, -306, 300, 12, 14)):
        sky.wisp(x, y, w, h, (0xE0D6C6, 0xD2C8B8, 0xC4BAAC), seed=90 + seed, n=4)
    # the canopy (desktop): long banks leaning downwind, thicker and darker to the right where the plumes go
    for (x, y, w, h, seed, t) in ((120, -436, 560, 34, 21, 0.0), (640, -462, 720, 48, 22, 0.35), (1180, -448, 660, 64, 23, 0.7),
                                  (380, -398, 420, 24, 24, 0.15), (980, -392, 540, 38, 25, 0.55), (1400, -414, 400, 54, 26, 0.85),
                                  (820, -512, 780, 56, 27, 0.6)):
        lit = sp.mixhex(0xE4DAC8, 0xC9BEAE, t)
        body = sp.mixhex(0xD2C6B4, 0xB0A496, t)
        shade = sp.mixhex(0xC0B4A4, 0x968A7E, t)
        sky.wisp(x, y, w, h, (lit, body, shade), seed=100 + seed, n=7)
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
        cu(sky, x, base, w, h, peaks, seed, TONES_FAR)
    cu(sky, 90, -304, 240, 72, [(-0.3, 1.0, 0.3), (0.25, 0.72, 0.26)], 35, TONES_MID, lean=0.07)
    cu(sky, 1120, -350, 420, 196, [(-0.25, 1.0, 0.28), (0.18, 0.8, 0.24), (0.6, 0.5, 0.16)], 36, TONES_NEAR, lean=0.08, r_top=0.12, r_bot=0.21,
       height_k=0.7)
    return sp.over_under(arr, sky.buf)
