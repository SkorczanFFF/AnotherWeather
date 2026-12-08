import React, { useState } from "react";
import { useMinute } from "../../hooks/useMinute";
import { formatClockTime, formatDegrees } from "../../utils/format";
import { codeInfo } from "../../weather/codes";
import type { WeatherData } from "../../weather/types";
import { WeatherIcon } from "../icons";
import "./ForecastStrip.scss";

type View = "hours" | "days";

interface Column {
  label: string;
  code: number;
  isDay: boolean;
  temp: number;
  low?: number;
  precip?: number;
}

const HOURS = 12;
/** Chances below this stay unshown: the strip only flags what may fall, %. */
const SHOW_PRECIP = 30;
/** How far the warmest column's temperature rises over the coldest one's, px. */
const TRACE_PX = 14;

const hourColumns = (weather: WeatherData, nowSeconds: number): Column[] =>
  weather.hourly
    .filter((h) => h.time > nowSeconds - 3600)
    .slice(0, HOURS)
    .map((h, i) => ({
      label: i === 0 ? "Now" : formatClockTime(new Date(h.time * 1000)),
      code: h.code,
      isDay: h.is_day !== 0,
      temp: h.temp,
      precip: h.precip_prob,
    }));

const dayColumns = (weather: WeatherData): Column[] =>
  (weather.today ? [weather.today, ...weather.daily] : weather.daily).map((d, i) => ({
    label: i === 0 && weather.today ? "Today" : d.title,
    code: d.code,
    isDay: true,
    temp: d.temp,
    low: d.temp_min,
    precip: d.precip_prob,
  }));

/** Along the bottom of the page: the coming hours or days, the temperatures tracing their curve. */
export const ForecastStrip = ({ weather }: { weather: WeatherData }): React.ReactElement => {
  const [picked, setPicked] = useState<View>("hours");
  const now = useMinute();
  const hours = hourColumns(weather, now.getTime() / 1000);
  // A cache older than the fetched hours (a laptop waking offline) has days only.
  const view = hours.length ? picked : "days";
  const columns = view === "hours" ? hours : dayColumns(weather);
  const temps = columns.map((c) => c.temp);
  const min = Math.min(...temps);
  const span = Math.max(...temps) - min || 1;

  return (
    <section className="strip" aria-label="Forecast">
      <div className="strip-views">
        {(["hours", "days"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            disabled={v === "hours" && !hours.length}
            onClick={() => setPicked(v)}
          >
            {v === "hours" ? "Hours" : "Days"}
          </button>
        ))}
      </div>
      <ol className="strip-columns" style={{ "--columns": columns.length } as React.CSSProperties}>
        {columns.map((c, i) => (
          <li key={`${view}${i}`} className={i === 0 ? "is-first" : undefined}>
            <span className="strip-label">{c.label}</span>
            <WeatherIcon className="strip-icon" code={c.code} isDay={c.isDay} />
            <span className="sr-only">{codeInfo(c.code).label}</span>
            <span className="strip-temp" style={{ translate: `0 ${(-(c.temp - min) / span) * TRACE_PX}px` }}>
              {formatDegrees(c.temp)}
              {c.low != null && <span className="strip-low">{formatDegrees(c.low)}</span>}
            </span>
            <span className="strip-precip">{(c.precip ?? 0) >= SHOW_PRECIP ? `${c.precip}%` : ""}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
