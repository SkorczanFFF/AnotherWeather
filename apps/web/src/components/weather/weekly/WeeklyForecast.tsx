import { WeatherIcon } from "@yaw/ui/icons";
import { useLang } from "@yaw/ui/text";
import { formatDegrees, formatLocalDate, formatSpeed, formatUv, toCardinal } from "@yaw/weather/format";
import { codeLabel, WEATHER_TEXT } from "@yaw/weather/text";
import type { DailyWeather, Units } from "@yaw/weather/types";
import type React from "react";
import { useText } from "../../../text";
import "./WeeklyForecast.scss";

interface WeeklyForecastProps {
  items: DailyWeather[];
  /** The place's: its days start at its midnight. */
  timezone: string;
  units: Units;
}

export const WeeklyForecast: React.FC<WeeklyForecastProps> = ({ items, timezone, units }) => {
  const lang = useLang();
  const t = useText().weekly;
  return (
    <section
      className="forecast"
      aria-label={t.label(items.length)}
      style={{ "--days": items.length } as React.CSSProperties}
    >
      {items.map((d, i) => {
        const cardinal = toCardinal(d.wind_dir, lang);
        const windText = `${formatSpeed(d.wind_max, units, lang)}${cardinal ? ` ${cardinal}` : ""}`;
        return (
          <article key={i} className={`day${i === 0 ? " active" : ""}`}>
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
                <span className="v">{d.precip_prob}%</span>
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
