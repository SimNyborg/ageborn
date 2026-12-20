// DV45 edit (batch 2026-12-20; narrator Annika, question first, under 30 s). See lib/dilemma.mjs.
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv45", "num": 45, "file": "dv45-rhino-or-shields", "music": "music.stone", "hook": ["150 gold", "a rhino or", "3 shields?"], "A": {"badge": "WOOLLY RHINO", "short": "RHINO", "result": ["It wins", "35% left"], "left": 1, "won": true}, "B": {"badge": "3 HIDE SHIELDS", "short": "3 SHIELDS", "result": ["They win", "2 left"], "left": 2, "won": true}});
