import { useMinute } from "@yaw/ui/hooks/useMinute";
import { WeatherIcon } from "@yaw/ui/icons";
import { useLang } from "@yaw/ui/text";
import { formatClockTime, formatDegrees, formatLocalDate, type TimeFormat } from "@yaw/weather/format";
import type { Lang } from "@yaw/weather/lang";
import { codeLabel } from "@yaw/weather/text";
import type { WeatherData } from "@yaw/weather/types";
import type React from "react";
import { useState } from "react";
import type { TabText } from "../../locales/en";
import { useText } from "../../text";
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
/** The plot under the icons, px: hours draw a temperature line in it, days a low–high bar. */
const PLOT_H = 84;
/** Where the plotted temperatures may sit in it (the numbers need room above and below). */
const PLOT_TOP = 22;
const PLOT_BOTTOM = 62;
/** A day's bar is at least this tall, px. */
const BAR_MIN = 6;
/** The plot spans at least this many degrees: a 2° evening drift stays a gentle slope. */
const MIN_SPAN = 8;

const hourColumns = (
  weather: WeatherData,
  nowSeconds: number,
  format: TimeFormat,
  lang: Lang,
  t: TabText["strip"],
): Column[] =>
  weather.hourly
    .filter((h) => h.time > nowSeconds - 3600)
    .slice(0, HOURS)
    .map((h, i) => ({
      label: i === 0 ? t.now : formatClockTime(new Date(h.time * 1000), format, lang),
      code: h.code,
      isDay: h.is_day !== 0,
      temp: h.temp,
      precip: h.precip_prob,
    }));

const dayColumns = (weather: WeatherData, lang: Lang, t: TabText["strip"]): Column[] =>
  (weather.today ? [weather.today, ...weather.daily] : weather.daily).map((d, i) => ({
    label: i === 0 && weather.today ? t.today : formatLocalDate(d.time, weather.timezone, lang, { weekday: "short" }),
    code: d.code,
    isDay: true,
    temp: d.temp,
    low: d.temp_min,
    precip: d.precip_prob,
  }));

/** The line through one column: from halfway to its left neighbour, through its point, to halfway to the right one. */
const lineSegment = (ys: number[], i: number): string => {
  const left = (ys[Math.max(i - 1, 0)] + ys[i]) / 2;
  const right = (ys[Math.min(i + 1, ys.length - 1)] + ys[i]) / 2;
  return `M0 ${left} L50 ${ys[i]} L100 ${right}`;
};

/** Along the bottom of the page: the coming hours (a temperature line) or days (low–high bars). */
interface ForecastStripProps {
  weather: WeatherData;
  timeFormat: TimeFormat;
}

export const ForecastStrip = ({ weather, timeFormat }: ForecastStripProps): React.ReactElement => {
  const lang = useLang();
  const text = useText().strip;
  const [picked, setPicked] = useState<View>("hours");
  const now = useMinute();
  const hours = hourColumns(weather, now.getTime() / 1000, timeFormat, lang, text);
  // A cache older than the fetched hours (a laptop waking offline) has days only.
  const view = hours.length ? picked : "days";
  const columns = view === "hours" ? hours : dayColumns(weather, lang, text);

  // One scale for the whole strip: the days' lows count too.
  const all = columns.flatMap((c) => (c.low == null ? [c.temp] : [c.temp, c.low]));
  const span = Math.max(Math.max(...all) - Math.min(...all), MIN_SPAN);
  const min = (Math.max(...all) + Math.min(...all) - span) / 2;
  const y = (t: number) => PLOT_BOTTOM - ((t - min) / span) * (PLOT_BOTTOM - PLOT_TOP);
  const ys = columns.map((c) => y(c.temp));
  const barBottom = (c: Column) => y(Math.min(c.low ?? c.temp, c.temp));

  return (
    <section className="strip" aria-label={text.label}>
      <div className="strip-views">
        {(["hours", "days"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            disabled={v === "hours" && !hours.length}
            onClick={() => setPicked(v)}
          >
            {text[v]}
          </button>
        ))}
      </div>
      <ol
        className={`strip-columns is-${view}`}
        style={{ "--columns": columns.length, "--plot-h": `${PLOT_H}px` } as React.CSSProperties}
      >
        {columns.map((c, i) => (
          <li key={`${view}${i}`} className={i === 0 ? "is-first" : undefined}>
            <span className="strip-label">{c.label}</span>
            <WeatherIcon className="strip-icon" code={c.code} isDay={c.isDay} />
            <span className="sr-only">{codeLabel(c.code, lang)}</span>
            <span className="strip-plot">
              {view === "hours" ? (
                <>
                  <svg viewBox={`0 0 100 ${PLOT_H}`} preserveAspectRatio="none" aria-hidden="true">
                    <path d={lineSegment(ys, i)} vectorEffect="non-scaling-stroke" />
                  </svg>
                  <span className="strip-dot" style={{ top: ys[i] }} />
                  <span className="strip-temp" style={{ top: ys[i] - 21 }}>
                    {formatDegrees(c.temp)}
                  </span>
                </>
              ) : (
                <>
                  <span className="strip-temp" style={{ top: ys[i] - 21 }}>
                    {formatDegrees(c.temp)}
                  </span>
                  {/* Swapped or equal values still draw a bar down from the high, the low under it. */}
                  <span className="strip-bar" style={{ top: ys[i], height: Math.max(barBottom(c) - ys[i], BAR_MIN) }} />
                  {c.low != null && (
                    <span className="strip-temp strip-low" style={{ top: Math.max(barBottom(c), ys[i] + BAR_MIN) + 3 }}>
                      {formatDegrees(c.low)}
                    </span>
                  )}
                </>
              )}
            </span>
            <span className="strip-precip">{(c.precip ?? 0) >= SHOW_PRECIP ? `${c.precip}%` : ""}</span>
          </li>
        ))}
      </ol>
    </section>
  );
};
