"""The A11 colour rule on every shipped troop sheet, before and after the dark-warm exemption (DESIGN A11;
docs/requests/wp4-colour-rule-dark-warm-skin.md): the worst frame's % of each unit and skin sheet (1x, HD, extras), and
a check that no frame's figure rose and no sheet that passed (<= 10%) now fails. numpy and Pillow only.

  <venv or python3>/bin/python art/blender/tools/colour_rule_audit.py [--out report.json] [--units public/art/units]

Exits 1 if any frame's figure rose or any sheet crossed 10%.
"""
import argparse
import glob
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.dont_write_bytecode = True

from ageborn_art import look2d  # noqa: E402

LIMIT = 10.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", default=os.path.join(HERE, "..", "..", "..", "public", "art", "units"))
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    sheets = sorted(p for p in glob.glob(os.path.join(a.units, "*", "*.json")) if not p.endswith(".dmg.json"))
    rows, rose, crossed = [], [], []
    for p in sheets:
        try:
            fr, _ = look2d.frames_of(p)
        except (KeyError, FileNotFoundError):
            continue
        worst_old, worst_new = (0.0, None), (0.0, None)
        for name, base in fr.items():
            if name.endswith("_team"):
                continue
            team = fr.get(name + "_team")
            old = look2d.rule_pct(base, team, dark_warm_exempt=False)
            new = look2d.rule_pct(base, team)
            if new > old + 1e-9:
                rose.append((p, name, old, new))
            if old > worst_old[0]:
                worst_old = (old, name)
            if new > worst_new[0]:
                worst_new = (new, name)
        rel = os.path.relpath(p, a.units)
        rows.append({"sheet": rel, "before": round(worst_old[0], 2), "beforeFrame": worst_old[1],
                     "after": round(worst_new[0], 2), "afterFrame": worst_new[1]})
        if worst_old[0] <= LIMIT < worst_new[0]:
            crossed.append(rel)
    worst_b = max(rows, key=lambda r: r["before"]) if rows else None
    worst_a = max(rows, key=lambda r: r["after"]) if rows else None
    print(f"{len(rows)} shipped troop sheets; frames whose figure rose: {len(rose)}; sheets that crossed {LIMIT:g}%: "
          f"{len(crossed)}")
    if worst_b:
        print(f"worst before: {worst_b['sheet']} {worst_b['before']}% ({worst_b['beforeFrame']}); worst after: "
              f"{worst_a['sheet']} {worst_a['after']}% ({worst_a['afterFrame']})")
    over = [r for r in rows if r["before"] > LIMIT]
    if over:
        print(f"sheets over {LIMIT:g}% before (unchanged by the exemption's direction): " +
              ", ".join(f"{r['sheet']} {r['before']} -> {r['after']}" for r in over))
    if a.out:
        with open(a.out, "w") as fh:
            json.dump({"rows": rows, "rose": rose, "crossed": crossed}, fh, indent=1)
    sys.exit(1 if rose or crossed else 0)


if __name__ == "__main__":
    main()
