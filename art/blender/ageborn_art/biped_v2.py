"""Item 57 (batch 1): the v2 motion library's biped wrappers, shared by every age's kit. The units of every age use
the same biped joint names (head, torso, hips, thigh_r/l, shin_r/l, arm_r/l, fore_r/l, brow) and the same face
expressions, so one set of wrappers serves them all; each kit re-exports these as `K.hit_v2`, `K.die_d1v2` and
`K.die_d3v2`. A unit adds its props through `extra` and poses a weapon arm itself through `skip`."""
from . import face as F
from . import moves as M
from .anim import merge


def hit_v2(k, stance, extra=None, mass="light", arms=True, face_hurt=None):
    """C3: knocked back and down (the head snaps back, the hips sink, the knees give), no stretch; `extra(a)` adds
    the unit's props at recoil a. `arms=False` leaves the arms to the unit (a two-handed weapon on its grip).
    `face_hurt`: the hurt face where the kit has no drawn expressions (a visor's glyph eyes)."""
    def recoil(a):
        out = {"head": {"r": 17 * a}, "torso": {"r": 12 * a},
               "thigh_r": {"r": 8 * max(a, 0)}, "shin_r": {"r": -14 * max(a, 0)},
               "thigh_l": {"r": -5 * max(a, 0)}, "shin_l": {"r": -9 * max(a, 0)},
               "brow": {"z": 1.4 * max(a, 0)}}
        if arms:
            out.update({"arm_r": {"r": -6 * a}, "arm_l": {"r": 24 * a}, "fore_l": {"r": 16 * a}})
        return merge(out, extra(a) if extra else {})
    return M.hit_v2(k, mass, stance, recoil, face_hurt=face_hurt if face_hurt is not None else F.expr("squeeze", "grit"))


def _death_face(k, contact):
    if k == 0:
        return F.expr("squeeze", "yell")
    if k < contact:
        return merge(F.expr("o"), {"brow": {"z": 1.8}})
    return F.expr("x", "tongue")


def die_d1v2(k, variant, stance, height, extra=None, center_z=27.0, lie_z=10.0, dist=1.0, lift=0.4, kneel_lu=None,
             skip=(), side=1.0, face=None):
    """C1/C10: a D1 v2 death (`variant` back, crumple, stagger, timber, kneel or trip), unique pose k of 8, with the kit's
    limbs and faces; `extra(k, ctx)` adds the unit's props (ctx: flail, knees, pose). `skip`: limb joints the unit
    poses itself (a weapon arm). `face(k, contact)`: the kit's own death faces (glyph eyes), else the drawn ones."""
    limbs = {j: v for j, v in M.biped_d1v2_limbs(k, variant, side).items() if j not in skip}
    pose = merge(stance, M.die_d1v2(k, center_z, lie_z, height, variant=variant, lift=lift, dist=dist,
                                    kneel_lu=kneel_lu), limbs, extra(k, M.d1v2_ctx(k, variant)) if extra else {})
    seq = M.DIE_SEQS["d1." + variant]
    contact = seq[M.table("die", "d1." + variant)["contact"]]
    return merge(pose, (face or _death_face)(k, contact))


def die_d3v2(k, variant, stance, height, extra=None, center_z=26.0, seat_z=None, arms=True, face=None):
    """C9: a D3 v2 death (`variant` wobble or slump), unique pose k of 8: the wobble without the yaw strobe, then the
    hard sit (hips down, thighs forward, the torso back); `extra(k, ctx)` adds the props (ctx: sit, pose).
    `arms=False` leaves the arms to the unit (a two-handed weapon solved onto its grip)."""
    ctx = M.d3v2_ctx(k, variant)
    sit = ctx["sit"]
    limbs = {
        "hips": {"z": -12.0 * sit}, "torso": {"r": 24 * sit}, "head": {"r": -8 * sit},
        "thigh_r": {"r": 82 * sit}, "shin_r": {"r": -20 * sit}, "thigh_l": {"r": 80 * sit}, "shin_l": {"r": -16 * sit},
    }
    if arms:
        limbs.update({"arm_r": {"r": 55 * sit + 20 * (1 - sit)}, "arm_l": {"r": 65 * sit + 30 * (1 - sit)}})
    pose = merge(stance, M.die_d3v2(k, center_z, height, variant=variant, seat_z=seat_z), limbs,
                 extra(k, ctx) if extra else {})
    if face is not None:                    # the kit's own faces: struck, falling, out (contact = the sit)
        return merge(pose, face(k, 1 if k == 0 else (k + 1 if sit < 1.0 else k)))
    if k == 0:
        return merge(pose, F.expr("squeeze", "yell"))
    if sit < 1.0:
        return merge(pose, F.expr("o"))
    return merge(pose, F.expr("spiral", "tongue"))
