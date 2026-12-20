// DV51 edit (batch 2026-12-20; narrator Annika, question first, under 30 s). See lib/dilemma.mjs.
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv51", "num": 51, "file": "dv51-cavemen-vs-knight", "music": "music.stone", "hook": ["How many", "cavemen beat", "1 knight?"], "A": {"badge": "5 CAVEMEN", "short": "5 CAVEMEN", "result": ["Knight lives", "on 17%"], "left": 0, "won": false}, "B": {"badge": "6 CAVEMEN", "short": "6 CAVEMEN", "result": ["They win", "2 left"], "left": 2, "won": true}, "badge": "DEVLOG #51  STONE VS MEDIEVAL", "question": ["Your guess?", "Comment below"]});
