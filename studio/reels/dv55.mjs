// DV55 edit (batch 2026-12-20; narrator Annika, question first, under 30 s). See lib/dilemma.mjs.
import { dilemmaEdit } from '../lib/dilemma.mjs';

export const edit = dilemmaEdit({"id": "dv55", "num": 55, "file": "dv55-sword-or-archers", "music": "music.medieval", "hook": ["150 gold", "1 big sword or", "2 archers?"], "A": {"badge": "GREATSWORD KNIGHT", "short": "KNIGHT", "result": ["He", "wins"], "left": 1, "won": true}, "B": {"badge": "2 YEOMAN ARCHERS", "short": "2 ARCHERS", "result": ["Both", "flailed"], "left": 0, "won": false}});
