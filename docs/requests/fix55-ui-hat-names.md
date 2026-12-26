# Request from FIX55-UI to P4 COPY: the two redrawn hats' names

**Status:** done (applied by the orchestrator at the fix55-ui merge, 2026-12-26: "Hoplite Helm", "General’s Crown").

**Owner of the file:** P4 COPY (`src/i18n/avatar.en.json`), per item 55 audit 2, section 5.4 ("the hat names, with a
`decisions.md` line that the ids are historical (art-10)").

FIX55-UI redrew two starter hats in `src/ui/components/avatar/starter.ts` (art-10). The ids stay, because `look.ts`
LEGACY_MAP must equal `save/migrations/v12.ts`, but the names no longer fit the art:

| id | old name | what it now shows | suggested name |
|---|---|---|---|
| `hat_horned_helm` | Horned Helm | the Hoplite's open bronze helmet: cheek guards, verdigris rim, red horsehair crest trailing back | Hoplite Helm |
| `hat_tin_crown` | Tin Crown | an iron circlet edged in gold with two spikes and the Ageborn emblem (hourglass on a bronze shield) over the brow | General's Crown |

Suggested strings (replace the two `name` values; nothing else changes):

```json
"hat_horned_helm": { "name": "Hoplite Helm" },
"hat_tin_crown": { "name": "General's Crown" }
```

Capture: `docs/reports/fix55-ui/art10-hats.png`.

## Note: stub strings FIX55-UI already deleted (ui-12)

Section 5.4 had P4 delete five stub strings once P3 removed the code that reads them. FIX55-UI removed that code
(the disabled Dansk option with the whole one-choice Language row, the field power's "coming soon" branch and the
bare `warPath` cosmetic source), and `src/ui/screens/test/strings.test.ts` fails on unused keys, so the same commit
deleted them to keep the suite green:

- `ui.power.fieldSoon`, `ui.power.fieldSoonShort`;
- `ui.settings.language`, `ui.settings.langEn`, `ui.settings.langDa`, `ui.settings.langSoon` (the Language row
  returns with the Danish build, v1.1);
- `cosmetic.ui.source.warPath`.

Nothing is left for P4 here, apart from `ui.modesPanel.friendSoon`, which stays with P6's Friend Duel card.
