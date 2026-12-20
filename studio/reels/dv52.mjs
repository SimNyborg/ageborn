// DV52 edit (batch 2026-12-20; narrator Annika, question first, under 30 s). See lib/dilemma.mjs.
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv52", "num": 52, "file": "dv52-minotaur-or-shields", "music": "music.bronze", "hook": ["200 gold", "a minotaur or", "4 shields?"], "A": {"badge": "MINOTAUR", "short": "MINOTAUR", "result": ["It wins", "38% left"], "left": 1, "won": true}, "B": {"badge": "4 SHIELD BEARERS", "short": "4 SHIELDS", "result": ["They win", "3 left"], "left": 3, "won": true}});
