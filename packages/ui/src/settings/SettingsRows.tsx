import type { QualityTier } from "@aw/scene/core/quality";
import type { TimeFormat } from "@aw/weather/format";
import type React from "react";
import { Choice, Swatches, Toggle } from "../controls/Controls";
import { useUiText } from "../text";
import { ACCENT_HUES, type Accent, type LookSettings, type SceneSettings } from "./model";

/** Each accent as the panel shows it: every accent's lightness and chroma, with the choice's hue. */
const ACCENT_COLORS = {
  none: "linear-gradient(135deg, white 50%, black 50%)",
  ...Object.fromEntries(
    Object.entries(ACCENT_HUES).map(([accent, hue]) => [accent, `oklch(var(--accent-l) var(--accent-c) ${hue})`]),
  ),
} as Record<Accent, string>;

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
}: {
  value: SceneSettings;
  onChange: (patch: Partial<SceneSettings>) => void;
  /** How this page's auto quality behaves. */
  qualityHint: string;
  /** The scene's tier now, named after the hint while the quality is auto. */
  tier?: QualityTier | null;
}): React.ReactElement {
  const t = useUiText().settings;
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
        hint={value.quality === "auto" && tier ? `${qualityHint} ${t.qualityNow(t.qualities[tier])}` : qualityHint}
        value={value.quality}
        labels={t.qualities}
        onChange={(quality) => onChange({ quality })}
        wide
      />
      <Choice
        label={t.frameRate}
        hint={t.frameRateHint}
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
