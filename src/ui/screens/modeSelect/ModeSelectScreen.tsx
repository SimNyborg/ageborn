/**
 * The Skirmish setup (S2d; A9 #3). Item 61 (finding 9) retired the "Choose a battle" screen, whose every card had its
 * own options and its own start button: the Modes panel on Home is now the one place a mode is chosen, and Home's
 * plate holds the one choice each mode needs next to the one Battle. What stays here is the setup only Skirmish needs:
 *
 * - the opponent (a General or the Echo of You, as tiles), with the AI chip on every portrait (A7.1);
 * - the difficulty (Easy II, Normal IV, Hard VI, Expert VIII, Legendary X; shared with Quick Battle, remembered in the
 *   save; owner feedback 2026-09-28), with the AI tier under it;
 * - the format (Short, Medium, Long) with the war's age window under it;
 * - "Standard levels" (every card on both sides at the standard level);
 * - Play, the one primary, bottom-right in the action bar.
 *
 * The speed row went with item 61: the match plays at Settings › default speed, and the HUD's speed button stays in
 * Skirmish. It opens from the Skirmish row of the Modes panel (the first time) and from the plate's Change. It starts
 * from the last setup that was played; Play remembers this one and selects Skirmish on Home's switcher.
 */
import "./modeSelect.css";
import { ageNameKey, formatDescKey, formatNameKey } from "@/content/keys";
import type { Content, Difficulty, GeneralId } from "@/content/types";
import type { AgeId, FormatId } from "@/contracts";
import { useState } from "preact/hooks";
import { GeneralPortrait } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { AiBadge } from "../../components/Chips";
import { Segmented, Toggle } from "../../components/Controls";
import { tierLabel } from "../../components/format";
import { AmberIcon, SwordsIcon } from "../../components/icons";
import { ScreenFrame } from "../../components/Layout";
import type { MatchRequest, RouteOf } from "../../router";
import { useUi } from "../context";
import { agesAwaitingAntiArmor } from "../model/plan";
import { homeModeFlags, quickGeneralFor, skirmishSetup, skirmishSetupFlags } from "../model/homeMode";
import { DIFFICULTY_NAME_KEYS, difficultyFlags, lastDifficulty } from "../model/progress";
import { useMatchStarter } from "../shared/MatchStarter";

const ALL_FORMATS: FormatId[] = ["short", "standard", "full"];

/**
 * What a format plays (A18.3.4: formats are age windows): its first and last age and its length,
 * under the format picker ("Stone Age to Medieval Age. 3 ages, about 7 min."). The age count comes from the window, so
 * the Samurai Age's eighth age (queue item 15) reads "8 ages" with no string change (item15-samurai-age.md 1.3).
 */
function FormatNote(p: { content: Content; format: FormatId; t: (k: string, v?: Record<string, string | number>) => string; testid: string }) {
  const ages = p.content.formats[p.format]?.ages ?? [];
  const from = ages[0];
  const to = ages[ages.length - 1];
  if (!from || !to) return null;
  return (
    <p class="skirmish__note" data-testid={p.testid}>
      {p.t("ui.mode.formatWindow", { from: p.t(ageNameKey(from)), to: p.t(ageNameKey(to)), desc: p.t(formatDescKey(p.format), { ages: ages.length }) })}
    </p>
  );
}

/** The Quick Battle opponent for a difficulty (the model lives in `model/homeMode`). */
export const quickGeneral = quickGeneralFor;

/** The five named difficulties, each with its AI tier (owner feedback 2026-09-28). */
export function DifficultyPicker(p: { value: Difficulty; onChange: (d: Difficulty) => void; testid: string }) {
  const { content, t } = useUi();
  const table = content.generals.difficulty;
  return (
    <div class="skirmish-diff">
      <Segmented
        label={t("ui.difficulty.label")}
        value={p.value}
        onChange={p.onChange}
        options={table.order.map((d) => ({
          value: d,
          label: t(DIFFICULTY_NAME_KEYS[d]),
          hint: tierLabel(table.tiers[d], t),
        }))}
        testid={p.testid}
        size="sm"
      />
    </div>
  );
}

export function ModeSelectScreen(_p: { route: RouteOf<"modeSelect"> }) {
  const { content, save, t, router, services } = useUi();
  const s = save.value;
  const generals = content.generals.order.filter((g) => !content.generals.list[g].scripted);
  // The last setup that was played, else Pip in a Short War.
  const last = skirmishSetup(s, content);
  const [general, setGeneral] = useState<GeneralId>(() => {
    const g = last?.generalId as GeneralId | undefined;
    return g && generals.includes(g) ? g : (generals[0] ?? "pip");
  });
  const [format, setFormat] = useState<FormatId>(() => (last && ALL_FORMATS.includes(last.format) ? last.format : "short"));
  const [standard, setStandard] = useState(last?.standardLevels ?? false);
  // Quick Battle and Skirmish share the last picked difficulty (Normal for a new player).
  const [difficulty, setDifficulty] = useState<Difficulty>(() => lastDifficulty(s, content));
  const pickDifficulty = (d: Difficulty) => {
    setDifficulty(d);
    services.setUiFlags(difficultyFlags(d, content));
  };
  const tier = content.generals.difficulty.tiers[difficulty];
  const shortAges: AgeId[] = agesAwaitingAntiArmor(s, content, format);
  const g = content.generals.list[general];
  const starter = useMatchStarter();

  function play() {
    const req: MatchRequest = {
      mode: "skirmish",
      options: { generalId: general, tier, format, standardLevels: standard },
      // Item 61: no speed row here; the match starts at Settings › default speed (the HUD's speed button stays).
      speed: s.settings.defaultSpeed,
    };
    // Play also selects Skirmish on Home's switcher with these settings (A9 #3).
    services.setUiFlags({ ...skirmishSetupFlags(s, req.options), ...homeModeFlags("skirmish") });
    starter.start(req);
  }

  return (
    <ScreenFrame
      id="modeSelect"
      title={t("ui.mode.skirmish.title")}
      onBack={() => router.back()}
      actions={{
        primary: (
          <Button kind="primary" size="lg" testid="skirmish-start" autofocus icon={<SwordsIcon size={26} />} loading={starter.pending} onClick={play}>
            {t("ui.mode.play")}
          </Button>
        ),
        tertiary: (
          <p class="skirmish__reward">
            <AmberIcon size={18} /> {t("ui.mode.skirmish.reward", { n: content.arenas.ladder.skirmishWinAmber })}
          </p>
        ),
      }}
    >
      <div class="skirmish" data-testid="skirmish-setup">
        <div class="skirmish__generals" role="radiogroup" aria-label={t("ui.mode.skirmish.general")}>
          {generals.map((id) => {
            const on = id === general;
            const def = content.generals.list[id];
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                class={`skirmish__gen${on ? " is-on" : ""}`}
                onClick={() => setGeneral(id)}
                data-testid={`skirmish-general-${id}`}
                data-tile=""
              >
                <span class="skirmish__portrait">
                  <GeneralPortrait generalId={id} size={56} />
                  <span class="skirmish__ai">
                    <AiBadge size="sm" />
                  </span>
                </span>
                <span class="skirmish__genname">{t(def.nameKey)}</span>
              </button>
            );
          })}
        </div>
        <div class="skirmish__opts">
          <div class="skirmish__who">
            <AiBadge general />
            <b>{t(g.nameKey)}</b>
            <span class="ui-muted">{t(g.personalityKey)}</span>
          </div>
          {g.mirror ? <p class="skirmish__note">{t("ui.mode.skirmish.echo")}</p> : null}
          <div class="skirmish__row skirmish__row--diff">
            <span class="skirmish__label">{t("ui.difficulty.label")}</span>
            <DifficultyPicker value={difficulty} onChange={pickDifficulty} testid="skirmish-difficulty" />
          </div>
          <p class="skirmish__note" data-testid="skirmish-tier">
            <AiBadge size="sm" /> {tierLabel(tier, t)}
          </p>
          <div class="skirmish__row">
            <span class="skirmish__label">{t("ui.mode.format")}</span>
            <Segmented
              label={t("ui.mode.format")}
              value={format}
              onChange={setFormat}
              options={ALL_FORMATS.map((f) => ({ value: f, label: t(formatNameKey(f)) }))}
              testid="skirmish-format"
              size="sm"
            />
          </div>
          <FormatNote content={content} format={format} t={t} testid="skirmish-format-note" />
          <Toggle
            label={t("ui.mode.skirmish.standardLevels")}
            hint={t("ui.mode.skirmish.standardLevelsHint", { n: content.arenas.ladder.standardLevel })}
            checked={standard}
            onChange={setStandard}
            testid="skirmish-standard"
          />
          {shortAges.map((a) => (
            <p key={a} class="skirmish__note" data-testid={`skirmish-note-${a}`}>
              {t("ui.mode.skirmish.threeUnits", { age: t(ageNameKey(a)) })}
            </p>
          ))}
        </div>
      </div>
      {starter.dialog}
    </ScreenFrame>
  );
}
