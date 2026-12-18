import type { QualityTier } from "@aw/scene/core/quality";
import { type TimeFormat, tempSymbol } from "@aw/weather/format";
import { browserLang, browserLangs, LANG_NAMES, LANGS, type LangChoice } from "@aw/weather/lang";
import { WEATHER_TEXT } from "@aw/weather/text";
import type { Units } from "@aw/weather/types";
import type { WindUnit } from "@aw/weather/units";
import type React from "react";
import { Choice, Select, type SelectItem, Swatches, Toggle } from "../controls/Controls";
import { useLang, useUiText } from "../text";
import {
  ACCENT_HUES,
  type Accent,
  FRAME_RATES,
  type FrameRateChoice,
  type LocaleSettings,
  type LookSettings,
  type SceneSettings,
} from "./model";

/** Each accent as the panel shows it: every accent's lightness and chroma, with the choice's hue. */
const ACCENT_COLORS = {
  none: "linear-gradient(135deg, white 50%, black 50%)",
  ...Object.fromEntries(
    Object.entries(ACCENT_HUES).map(([accent, hue]) => [accent, `oklch(var(--accent-l) var(--accent-c) ${hue})`]),
  ),
} as Record<Accent, string>;

const ROOT_ORDER = new Intl.Collator("und");

/**
 * Every language by its own name, in one order whatever the page's language: Latin script first, then each other script
 * (Unicode's root collation), so a page switched by mistake into an unread script still has the way back where it was.
 */
const BY_NAME = [...LANGS].sort((a, b) => ROOT_ORDER.compare(LANG_NAMES[a], LANG_NAMES[b]));

/** The units (each named by its temperature and precipitation), the wind's unit and the language. */
export function LocaleRows({
  value,
  onChange,
}: {
  value: LocaleSettings;
  onChange: (patch: Partial<LocaleSettings>) => void;
}): React.ReactElement {
  const t = useUiText().settings;
  const { precip, speed, measures } = WEATHER_TEXT[useLang()];
  const units = (u: Units) => `${tempSymbol(u)}, ${precip[u]}`;
  // A bilingual browser's languages first; its first is auto's anyway.
  const suggested = browserLangs();
  const order: SelectItem<LangChoice>[] = [
    "auto",
    ...(suggested.length > 1 ? [{ group: t.browserLanguages, options: suggested }] : []),
    { group: t.allLanguages, options: BY_NAME },
  ];
  return (
    <>
      <Choice
        label={t.units}
        value={value.units}
        labels={{ metric: units("metric"), imperial: units("imperial") }}
        onChange={(units) => onChange({ units })}
      />
      <Choice<WindUnit>
        label={measures.wind}
        value={value.wind}
        labels={speed}
        onChange={(wind) => onChange({ wind })}
      />
      <Select
        label={t.language}
        value={value.lang}
        labels={{ auto: `${t.languageAuto} (${LANG_NAMES[browserLang()]})`, ...LANG_NAMES }}
        order={order}
        onChange={(lang) => onChange({ lang })}
      />
    </>
  );
}

export function TimeFormatRow({
  value,
  onChange,
}: {
  value: TimeFormat;
  onChange: (timeFormat: TimeFormat) => void;
}): React.ReactElement {
  const t = useUiText().settings;
  return <Choice label={t.time} value={value} labels={t.timeFormats} onChange={onChange} />;
}

/** The accent and the glass. */
export function LookRows({
  value,
  onChange,
  glassHint,
}: {
  value: LookSettings;
  onChange: (patch: Partial<LookSettings>) => void;
  /** What the glass covers in this page. */
  glassHint: string;
}): React.ReactElement {
  const t = useUiText().settings;
  return (
    <>
      <Swatches
        label={t.accent}
        value={value.accent}
        colors={ACCENT_COLORS}
        labels={t.accents}
        onChange={(accent) => onChange({ accent })}
      />
      <Choice
        label={t.glass}
        hint={glassHint}
        value={value.glass}
        labels={t.glasses}
        onChange={(glass) => onChange({ glass })}
        wide
      />
    </>
  );
}

/** The sky, the scene's quality, its smoothness and parallax. */
export function SceneRows({
  value,
  onChange,
  qualityHint,
  tier,
  fps,
}: {
  value: SceneSettings;
  onChange: (patch: Partial<SceneSettings>) => void;
  /** How this page's auto quality behaves. */
  qualityHint: string;
  /** The scene's tier now, named after the hint while the quality is auto. */
  tier?: QualityTier | null;
  /** The scene's frame rate now (`onFrameRate`), named after the hint while the smoothness is auto. */
  fps?: number | null;
}): React.ReactElement {
  const t = useUiText().settings;
  const rate = (Object.keys(FRAME_RATES) as FrameRateChoice[]).find((choice) => FRAME_RATES[choice] === fps);
  return (
    <>
      <Choice
        label={t.sky}
        hint={t.skyHint}
        value={value.sky}
        labels={t.skies}
        onChange={(sky) => onChange({ sky })}
        wide
      />
      <Choice
        label={t.quality}
        hint={value.quality === "auto" && tier ? `${qualityHint} ${t.now(t.qualities[tier])}` : qualityHint}
        value={value.quality}
        labels={t.qualities}
        onChange={(quality) => onChange({ quality })}
        wide
      />
      <Choice
        label={t.frameRate}
        hint={value.frameRate === "auto" && rate ? `${t.frameRateHint} ${t.now(t.frameRates[rate])}` : t.frameRateHint}
        value={value.frameRate}
        labels={t.frameRates}
        onChange={(frameRate) => onChange({ frameRate })}
        wide
      />
      <Toggle
        label={t.parallax}
        hint={t.parallaxHint}
        checked={value.parallax}
        onChange={(parallax) => onChange({ parallax })}
      />
    </>
  );
}
