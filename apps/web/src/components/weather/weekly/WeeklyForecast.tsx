import { WeatherIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { useLang } from "@aw/ui/text";
import { formatDegrees, formatLocalDate, formatPercent, formatUv, formatWind } from "@aw/weather/format";
import { codeLabel, WEATHER_TEXT } from "@aw/weather/text";
import type { DailyWeather, Units } from "@aw/weather/types";
import type { WindUnit } from "@aw/weather/units";
import type React from "react";
import { useText } from "../../../text";
import "./WeeklyForecast.scss";

interface WeeklyForecastProps {
  items: DailyWeather[];
  /** The place's: its days start at its midnight. */
  timezone: string;
  units: Units;
  wind: WindUnit;
}

export const WeeklyForecast: React.FC<WeeklyForecastProps> = ({ items, timezone, units, wind }) => {
  const lang = useLang();
  const t = useText().weekly;
  return (
    <section
      className="forecast"
      data-backdrop="days"
      data-tone={startTone("days")}
      aria-label={t.label(items.length)}
      style={{ "--days": items.length } as React.CSSProperties}
    >
      {items.map((d, i) => {
        const windText = formatWind(d.wind_max, d.wind_dir, units, wind, lang);
        return (
          <article key={d.time} className="day" aria-current={i === 0 ? "date" : undefined}>
            <div className="day-head">
              <span className="day-name">{formatLocalDate(d.time, timezone, lang, { weekday: "short" })}</span>
              <span className="day-date">
                {formatLocalDate(d.time, timezone, lang, { day: "numeric", month: "short" })}
              </span>
            </div>
            <div className="day-body">
              <WeatherIcon className="day-icon" code={d.code} tinted />
              <div className="day-temps">
                <span className="day-hi">{formatDegrees(d.temp)}</span>
                <span className="day-lo">{formatDegrees(d.temp_min)}</span>
              </div>
            </div>
            <div className="day-extra">
              <div className="row">
                <span className="k">{codeLabel(d.code, lang)}</span>
              </div>
              <div className="row">
                <span className="k">{t.precip}</span>
                <span className="v">{formatPercent(d.precip_prob, lang)}</span>
              </div>
              <div className="row">
                <span className="k">{WEATHER_TEXT[lang].measures.wind}</span>
                <span className="v">{windText}</span>
              </div>
              {d.uv_max > 0 && (
                <div className="row">
                  <span className="k">{t.uvMax}</span>
                  <span className="v">{formatUv(d.uv_max, lang)}</span>
                </div>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
};
