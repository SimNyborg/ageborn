"""Painted sky designs per scene (job 6; drawn by `skypaint`, numpy only, so a sky can be previewed without Blender).

Each design reads in depth: one big near tower high in the sky (the desktop's), smaller clouds whose flat bases step
down toward the horizon, then flat streaks just over it (on phone only the lowest band shows under the HUD, so it stays
light: small far clouds and pale sky). The brightest lit flank sits behind the scene's landmark."""
from world.scenes import skypaint as sp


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
    # the horizon streaks first (the farthest), then the far clouds, then the near ones over them
    for (x, w, h, seed) in ((-200, 300, 11, 1), (80, 150, 8, 2), (350, 330, 13, 3), (690, 180, 9, 4), (950, 300, 12, 5), (1250, 210, 10, 6),
                            (1430, 150, 8, 7)):
        base = -206 - (seed % 3) * 2.0
        sky.cloud(sp.bank(x, base, w, h, seed=40 + seed), base, base - h * 1.5, (0xF5F6F3, 0xEDF0F0, 0xE0E6EA, 0xDAE1E6), rim=0.5, height_k=0.5,
                  flank=0.05, smooth_k=0.6)
    # E (far, left), D (far, right of centre): bases stepping down toward the horizon
    for (x, base, w, h, seed, peaks, tones) in (
            (-140, -262, 200, 52, 12, [(-0.2, 1.0, 0.35), (0.35, 0.7, 0.3)], (0xF4F5F3, 0xE8ECEE, 0xD7DDE3, 0xCDD4DC)),
            (740, -256, 180, 44, 11, [(0.1, 1.0, 0.4)], (0xF4F5F3, 0xE8ECEE, 0xD7DDE3, 0xCDD4DC))):
        lobes = sp.heap(x, base, w, h, peaks=peaks, seed=seed, lean=0.06, r_top=0.16, r_bot=0.27, density=0.64)
        sp.paint_heap(sky, lobes, base, base - h, tones, edge=0.05)
        sp.base_band(sky, x, base, w * 0.96, max(4.0, h * 0.1), tones[3], tones[2], seed=seed)
    # C (middle distance, right): the heavier cloud with a dark belly, a shower forming under it, balancing the mill
    # (the shower first, its top behind the cloud, so it falls from the base instead of starting under it)
    sky.veil(1130, -308, -214, 190, 0x9AA6B2, alpha=0.2, slant=0.1, seed=13)
    lobes = sp.heap(1110, -300, 400, 158, peaks=[(-0.28, 1.0, 0.26), (0.22, 0.78, 0.24), (0.62, 0.5, 0.16)], seed=13, lean=0.07, r_top=0.12,
                    r_bot=0.22, density=0.62)
    sp.paint_heap(sky, lobes, -300, -458, (0xE8EBEC, 0xCCD4DB, 0xA4B0BD, 0x8A97A8), height_k=0.75, v0=0.4)
    sp.base_band(sky, 1110, -300, 390, 22, 0x86929F, 0x9CA8B6, seed=13)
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
