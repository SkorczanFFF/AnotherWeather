import { useMinute } from "@aw/ui/hooks/useMinute";
import { WeatherIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import { formatDegrees, formatLocalDate, formatPrecip, formatRelative, formatUv } from "@aw/weather/format";
import { clamp } from "@aw/weather/math";
import { daysFrom } from "@aw/weather/now";
import { codeLabel } from "@aw/weather/text";
import type { Units, WeatherData } from "@aw/weather/types";
import type React from "react";
import { useText } from "../../../text";
import { Scroller } from "../../scroller/Scroller";
import "./WeeklyForecast.scss";

interface WeeklyForecastProps {
  weather: WeatherData;
  units: Units;
  /** The start of the day whose hours the card above shows; null: the coming hours, today's. */
  picked: number | null;
  onPick: (day: number | null) => void;
}

/** The plot, px: each day's high over its low on one scale, their numbers above and below the bar. */
const PLOT_TOP = 20;
const PLOT_BOTTOM = 70;
const TEMP_ABOVE = 18;
/** A day's bar is at least this tall, px. */
const BAR_MIN = 6;
/** The scale spans at least this many degrees. */
const MIN_SPAN = 8;

export const WeeklyForecast: React.FC<WeeklyForecastProps> = ({ weather, units, picked, onPick }) => {
  const lang = useLang();
  const t = useText().weekly;
  const nowSeconds = useMinute().getTime() / 1000;
  const days = daysFrom(weather, nowSeconds);
  const pickedIndex = Math.max(
    days.findIndex((d) => d.time === picked),
    0,
  );
  const { timezone } = weather;
  const all = days.flatMap((d) => [d.temp, d.temp_min]);
  const span = Math.max(Math.max(...all) - Math.min(...all), MIN_SPAN);
  const min = (Math.max(...all) + Math.min(...all) - span) / 2;
  const y = (temp: number) => PLOT_BOTTOM - ((temp - min) / span) * (PLOT_BOTTOM - PLOT_TOP);
  return (
    <section
      className="forecast"
      data-backdrop="days"
      data-tone={startTone("days")}
      aria-label={t.label(days.length)}
      style={{ "--days": days.length } as React.CSSProperties}
    >
      <Scroller fade="items">
        <div className="forecast-days">
          {days.map((d, i) => {
            const top = y(d.temp);
            // Swapped or equal values still draw a bar down from the high, the low under it.
            const bottom = Math.max(y(Math.min(d.temp_min, d.temp)), top + BAR_MIN);
            const today = i === 0 && d.time <= nowSeconds;
            return (
              <button
                key={d.time}
                type="button"
                className="day"
                aria-pressed={i === pickedIndex}
                aria-current={today ? "date" : undefined}
                onClick={() => onPick(i === 0 ? null : d.time)}
              >
                <span className="day-head">
                  <span className="day-name">
                    {today
                      ? formatRelative("day", lang)
                      : formatLocalDate(d.time, timezone, lang, { weekday: "short" })}
                  </span>
                  <span className="day-date">
                    {formatLocalDate(d.time, timezone, lang, { day: "numeric", month: "short" })}
                  </span>
                </span>
                <WeatherIcon className="day-icon" code={d.code} tinted />
                <span className="sr-only">{codeLabel(d.code, lang)}</span>
                <span className="day-plot">
                  <span className="day-temp" style={{ top: top - TEMP_ABOVE }}>
                    <Ticker text={formatDegrees(d.temp)} />
                  </span>
                  <span className="day-bar" style={{ top, height: bottom - top }} />
                  {/* Only on the day it was fetched. */}
                  {today && d === weather.today && (
                    <span className="day-now" style={{ top: clamp(y(weather.temp), top, bottom) }} aria-hidden="true" />
                  )}
                  <span className="day-temp day-low" style={{ top: bottom + 3 }}>
                    <Ticker text={formatDegrees(d.temp_min)} />
                  </span>
                </span>
                <span className="day-extra">
                  <span className="row">
                    <span className="k">{t.precip}</span>
                    <span className="v is-rain">
                      <Ticker text={formatPrecip(d.precip_sum, units, lang)} />
                    </span>
                  </span>
                  {d.uv_max > 0 && (
                    <span className="row">
                      <span className="k">{t.uvMax}</span>
                      <span className="v">
                        <Ticker text={formatUv(d.uv_max, lang)} />
                      </span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </Scroller>
    </section>
  );
};
