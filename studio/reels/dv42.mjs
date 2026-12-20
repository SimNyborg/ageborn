// DV42 edit (batch 2026-12-20; narrator Annika, question first, under 30 s). See lib/dilemma.mjs.
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv42", "num": 42, "file": "dv42-hoplites-vs-golem", "music": "music.bronze", "hook": ["How many", "hoplites beat", "1 steam golem?"], "A": {"badge": "6 HOPLITES", "short": "6 HOPLITES", "result": ["Golem lives", "on 9%"], "left": 0, "won": false}, "B": {"badge": "7 HOPLITES", "short": "7 HOPLITES", "result": ["They win", "2 left"], "left": 2, "won": true}, "badge": "DEVLOG #42  BRONZE VS STEAM", "question": ["Your guess?", "Comment below"]});
