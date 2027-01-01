#!/usr/bin/env python3
"""Item 55, second audit: which shipped effect ids are built on which General MIDI soundfont sample.

Run from the repository root: python3 tools/audio/audit/gm_sources.py (the maintained copy of item 55 audit 2's script)
Reads tools/audio/sfx/*.py with the ast module (nothing is rendered or imported), finds every function that reaches
`GM["<name>"]` (directly or through the module's helper functions, or another registered sound), and maps the
ids registered with @sfx(...) to those GM names. Prints JSON: {gm_name: [ids]} and per id its GM sources.
"""
import ast
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "tools" / "audio" / "sfx"

funcs: dict[str, ast.FunctionDef] = {}
ids: dict[str, str] = {}  # sound id -> function name
for p in sorted(SRC.glob("*.py")):
    tree = ast.parse(p.read_text())
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef):
            funcs[node.name] = node
            for d in node.decorator_list:
                if isinstance(d, ast.Call) and getattr(d.func, "id", "") == "sfx" and d.args and isinstance(d.args[0], ast.Constant):
                    ids[d.args[0].value] = node.name


def direct(fn: ast.FunctionDef) -> tuple[set[str], set[str]]:
    gms, calls = set(), set()
    for n in ast.walk(fn):
        if isinstance(n, ast.Subscript) and getattr(n.value, "id", "") == "GM" and isinstance(n.slice, ast.Constant):
            gms.add(n.slice.value)
        if isinstance(n, ast.Call):
            name = getattr(n.func, "id", None)
            if name in funcs and name != fn.name:
                calls.add(name)
    return gms, calls


memo: dict[str, set[str]] = {}


def reach(name: str, stack: tuple = ()) -> set[str]:
    if name in memo:
        return memo[name]
    if name in stack:
        return set()
    g, c = direct(funcs[name])
    out = set(g)
    for k in c:
        out |= reach(k, stack + (name,))
    memo[name] = out
    return out


per_id = {sid: sorted(reach(fn)) for sid, fn in sorted(ids.items())}
by_gm = defaultdict(list)
for sid, gs in per_id.items():
    for g in gs:
        by_gm[g].append(sid)
json.dump({"by_gm": {k: sorted(v) for k, v in sorted(by_gm.items())}, "per_id": per_id, "ids_total": len(ids), "ids_with_gm": sum(1 for v in per_id.values() if v)}, sys.stdout, indent=1)
