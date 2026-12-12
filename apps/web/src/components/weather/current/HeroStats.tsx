import { CLOUD_PATH, LineIcon } from "@aw/ui/icons";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import {
  formatDecimal,
  formatPercent,
  formatPrecip,
  formatSpeed,
  formatTemperature,
  formatUv,
  formatVisibility,
  toCardinal,
} from "@aw/weather/format";
import type { Lang } from "@aw/weather/lang";
import { WEATHER_TEXT } from "@aw/weather/text";
import type { Units, WeatherData } from "@aw/weather/types";
import type { WindUnit } from "@aw/weather/units";
import type React from "react";
import type { WebText } from "../../../locales/en";
import { useText } from "../../../text";
import "./HeroStats.scss";

const uvLevel = (uv: number): keyof WebText["stats"]["uvLevels"] => {
  if (uv < 3) return "low";
  if (uv < 6) return "moderate";
  if (uv < 8) return "high";
  if (uv < 11) return "veryHigh";
  return "extreme";
};

interface Stat {
  label: string;
  icon: React.ReactNode;
  value: string;
  /** Unit after the value, spacing included; none for a value that carries its own. */
  unit?: string;
  /** Unit before the value, where the language writes it there ("%45" in Turkish). */
  lead?: string;
}

/** A percentage as the language writes it, its sign (and space) as the unit on whichever side it goes. */
const percent = (n: number, lang: Lang): Pick<Stat, "value" | "unit" | "lead"> => {
  const whole = formatPercent(n, lang);
  const value = formatDecimal(n, 0, lang);
  const at = whole.indexOf(value);
  return { lead: whole.slice(0, at) || undefined, value, unit: whole.slice(at + value.length) };
};

function stats(weather: WeatherData, units: Units, wind: WindUnit, lang: Lang, text: WebText): Stat[] {
  const t = text.stats;
  const { measures } = WEATHER_TEXT[lang];
  return [
    {
      label: measures.wind,
      icon: (
        <>
          <path d="M3 8h10a3 3 0 1 0-3-3" />
          <path d="M3 12h15a3 3 0 1 1-3 3" />
          <path d="M3 16h8" />
        </>
      ),
      value: formatSpeed(weather.speed, units, wind, lang),
      unit: ` ${toCardinal(weather.wind_direction, lang) || "—"}`,
    },
    {
      label: measures.humidity,
      icon: <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z" />,
      ...percent(weather.humidity, lang),
    },
    {
      label: t.pressure,
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      ),
      value: `${weather.pressure.toFixed()}`,
      unit: ` ${text.units.hPa}`,
    },
    {
      label: t.uv,
      icon: (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" />
        </>
      ),
      value: formatUv(weather.uv_index, lang),
      unit: weather.uv_index == null ? "" : ` ${t.uvLevels[uvLevel(weather.uv_index)]}`,
    },
    {
      label: t.visibility,
      icon: (
        <>
          <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ),
      value: formatVisibility(weather.visibility, lang),
      unit: ` ${text.units.km}`,
    },
    {
      label: t.cloud,
      icon: <path d={CLOUD_PATH} />,
      ...(weather.cloud_cover != null ? percent(weather.cloud_cover, lang) : { value: "—" }),
    },
    {
      label: t.precip,
      icon: (
        <>
          <path d="M6 14a6 6 0 0 1 12 0" />
          <path d="M12 18v3" />
          <path d="M8 19l-1 2" />
          <path d="M16 19l1 2" />
        </>
      ),
      value: formatPrecip(weather.precipitation ?? 0, units, lang),
    },
    {
      label: t.dewPoint,
      icon: (
        <>
          <path d="M4 14h16" />
          <path d="M7 14a5 5 0 0 1 10 0" />
          <path d="M12 4v4" />
          <path d="m9 6 3-3 3 3" />
        </>
      ),
      value: weather.dew_point != null ? formatTemperature(weather.dew_point, units) : "—",
    },
  ];
}

export const HeroStats: React.FC<{ weather: WeatherData; units: Units; wind: WindUnit }> = ({
  weather,
  units,
  wind,
}) => (
  <div className="stats">
    {stats(weather, units, wind, useLang(), useText()).map((s) => (
      <div className="stat" key={s.label}>
        <LineIcon className="icon">{s.icon}</LineIcon>
        <div className="info">
          <span className="label">{s.label}</span>
          <span className="value">
            {s.lead && <span className="u">{s.lead}</span>}
            <Ticker text={s.value} />
            {s.unit !== undefined && <span className="u">{s.unit}</span>}
          </span>
        </div>
      </div>
    ))}
  </div>
);
