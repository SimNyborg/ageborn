# Track SIG-ART, job 1: drop 1's pose clips and the Legion's model (queue items 51 and 52, item 45)

On 2026-12-08 the owner approved the signatures design and drop 1 (Stone, Bronze and Medieval with the Legion). A few
troops need a pose that shows their signature (a charge, a locked shield, a set spear, an aim), and the new Bronze
Epic, the Legion, needs its model. Every clip is a pose on the troop's existing rig with no new parts, so each fits
the one-ticket-per-model sitting of the art round (`docs/design-history/item47-art-audit.md` section 7).

The orchestrator gives this job to an art track and names its worktree, ports, lock tag and report path. Read first:
`docs/signatures/PLAN.md` (section 6: the clip names VIEW plays), `docs/DESIGN.md` A18.17.10 and A18.17.6,
`docs/design-history/item45-testudo.md` section 4.1 ("Art") and 5.6 point 9 (the art spike), `art/blender/README.md`
(the detail standard and "Evidence for a wave"), `CLAUDE.md` and `docs/art-round/COMMON.md` (all of it).

## Rules

- **Presentation only:** no sim, AI, content-rule, save or contract change; every existing clip keeps its timing
  (`check_timing.mjs` green) and every existing frame re-renders byte for byte unless the art round's own job changes
  it. The new clips are installed beside the existing ones; the live game never plays them until drop 1 ships (VIEW
  plays them only for drop-1 events), so installing them changes nothing a player sees.
- Blender only through `S/bin/blender_run.sh <TAG> "<what>" ...`, at most 2 render threads, one Blender slot.
- The quality bar and the gate of COMMON.md section 4; the A11 colour rule and team share for every frame.

## The clips (A18.17.10)

| Wave | Clip (exact name) | Cards (`art/blender/units/<id>.py`) | Required |
|---|---|---|---|
| W1 re-render (Stone, Bronze) | `charge`: head down or lance couched, a lean into the run, a looping gallop or run cycle with dust kick | `tuskback`, `war_chariot` | yes |
| | `shield_lock`: the shield raised and planted, a 0.2-0.3 s lock with an anticipation dip and a 0.9 / 1.1 squash, then a held loop | `hide_shield`, `shield_bearer`, `hoplite` | yes |
| | `spear_set`: the spear lowered over a shield in front, held | `spear_hunter`, `phalangite` | yes |
| | `aim`: the bow spanned and held | `belly_bowman` | optional |
| W2 Medieval | `pike_set` | `pikeman` | rendered in W2 (verify) |
| | `shield_lock` | `footman` | rendered in W2 (verify) |
| | `charge` | `destrier_knight` | rendered in W2 (verify) |
| | `aim` | `crossbowman` | rendered in W2 (verify) |

The art waves W2-W4 already render each age's pose clips into the extras sheet (`pipeline.POSE_CLIPS`,
`docs/decisions.md` 2026-11-03), so the Medieval four exist: check they are installed, registered and read well at
game scale, and fix what does not. The W1 re-renders waited for the owner's approval; it came with drop 1 on
2026-12-08 (A18.17), so they are this job's first work (the War Chariot's script may already hold a `charge`: check
it). About 20 minutes per aim clip and 30-40 minutes per charge or pose (the audit's estimates); optional clips have
code fallbacks in VIEW (the attack clip held for an aim, the walk with a lean for a charge). Register each clip in the
card's `src/visuals/manifest.units.ts` entry; VIEW maps the names.

## The Legion (after W2; about 3-4 agent-days)

`art/blender/units/legion.py` per `item45-testudo.md` 4.1: the Bronze biped rig, a tall curved rectangular scutum
(team-coloured face, cream wing emblem, bronze boss and rim; the team colour's large surface, at least 18% of every
frame), a galea with cheek guards and a team crest, banded lorica in desaturated steel grey, a wine-plum tunic, a
short gladius; distinct at 32 px from the Hoplite, Shield Bearer and Phalangite. Base clips: idle, walk (a march),
attack A (boss punch and thrust), attack B (low stab), attack C (step and stab), hit, die. Formation clips in three
roles (front, side, roof): `lock_<role>` (0.4 s), `walk_<role>` (the covered shuffle at half pace), `hold_<role>`,
`break_<role>` (0.3 s), `glance`; per-frame anchors `shieldFront`, `shieldSide`, `shieldRoof`; the portrait (the four
in a tortoise, one helmet peeking over the front shield). First the **art spike**: four legionary sprites, closed and
gathered, must read as one shell at 62 px on a phone screenshot (silhouette strip, team colour, the colour rule); if
they do not, stop and report to the lead: the fallback is one block unit (item 45 Option C).

## Done means

Every required clip rendered, installed and registered, with before/after evidence boards (the wave's tools) and the
rubric scores in your report; the Legion's spike result, then its model at the detail standard. Commit at least every
45 minutes ("WIP backup" for scripts without installed sheets); message the orchestrator at each card group and
hourly. Your final answer: short, with the commits and the evidence paths.
