import { HORIZON_DEG, sunAltitudeDeg } from "@aw/scene/params/sky";
import { useMinute } from "@aw/ui/hooks/useMinute";
import { useThumb } from "@aw/ui/hooks/useThumb";
import { RefreshIcon, WeatherIcon } from "@aw/ui/icons";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import {
  formatClockTime,
  formatDegrees,
  formatFetchTime,
  formatLocalDate,
  formatPercent,
  formatPrecip,
  type TimeFormat,
} from "@aw/weather/format";
import type { Lang } from "@aw/weather/lang";
import { clamp, smoothstep } from "@aw/weather/math";
import { HALF_HOUR_S, hourFrom, type Reading, readingAt } from "@aw/weather/now";
import { FORECAST_HOURS } from "@aw/weather/services/weatherService";
import { codeLabel } from "@aw/weather/text";
import type { Units, WeatherData } from "@aw/weather/types";
import type React from "react";
import { useRef, useState } from "react";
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
  /** What may fall: a chance (hours) or the day's sum (days); empty when nothing much. */
  precip: string;
  /** Hours: the sky's tint across the column, left to right. */
  sky?: string[];
  /** Hours: a sunrise or sunset inside the column, `x` 0–1 across it. */
  sun?: { kind: "sunrise" | "sunset"; x: number; time: string };
  /** Today: the temperature now, marked on its bar. */
  now?: number;
  /** The hour now, or today: written in full. */
  current: boolean;
  /** Hours: the one before or after those shown, its line and sky only, fading out beside the strip. */
  edge?: boolean;
}

/** Chances below this stay unshown: the strip only flags what may fall, %. */
const SHOW_PRECIP = 30;
/** Smaller daily sums are a trace, mm. */
const SHOW_SUM = 0.2;
/** The plot under the icons, px: hours draw a temperature line in it, days a low–high bar. */
const PLOT_H = 84;
/** Where the plotted temperatures may sit in it (the numbers need room above and below). */
const PLOT_TOP = 22;
const PLOT_BOTTOM = 62;
/** A temperature's number sits this far above its point, px. */
const TEMP_ABOVE = 21;
/** A day's bar is at least this tall, px. */
const BAR_MIN = 6;
/** The plot spans at least this many degrees: a 2° evening drift stays a gentle slope. */
const MIN_SPAN = 8;
/** Samples of the sky per hour column: its edges and every quarter hour. */
const SKY_STEPS = 4;
/** The last day's length, with no next day to end it (one with a clock change has its own), s. */
const DAY_S = 86_400;

/** Lighter by day than at night (in light ink the day is tinted, in dark ink the night: `--ink`), warm while the sun is
 * near the horizon. Mixed in oklab: in oklch the warm hue would swing through red to dark ink's blue. */
const skyTint = (altitude: number): string => {
  const day = smoothstep(altitude, -6, 6);
  const glow = clamp(1 - Math.abs(altitude + 1) / 7, 0, 1);
  const tint = `calc(5% + (${day.toFixed(2)} + var(--ink) * ${(1 - 2 * day).toFixed(2)}) * 20%)`;
  const warm = `${Math.round(glow * 75)}%`;
  return `color-mix(in oklab, var(--sun) ${warm}, color-mix(in oklab, var(--fg) ${tint}, transparent))`;
};

const hourColumns = (
  weather: WeatherData,
  nowSeconds: number,
  /** The weather now (`readingAt`): the first column's, as the weather above shows it. */
  reading: Reading | null,
  format: TimeFormat,
  lang: Lang,
  t: TabText["strip"],
): Column[] => {
  // From the hour now (@aw/weather's, as the weather now reads it); none once the hours have run out.
  const from = hourFrom(weather.hourly, nowSeconds);
  if (from < 0) return [];
  // With the hour before and the one after, where the forecast has them.
  const first = Math.max(from - 1, 0);
  return weather.hourly.slice(first, from + FORECAST_HOURS + 1).map((h, n) => {
    const i = first + n - from;
    const edge = i < 0 || i >= FORECAST_HOURS;
    // A column is the hour around its point.
    const start = h.time - HALF_HOUR_S;
    const times = Array.from({ length: SKY_STEPS + 1 }, (_, k) => start + (k * 3600) / SKY_STEPS);
    const altitudes = times.map((s) => sunAltitudeDeg(s * 1000, weather.lat, weather.lon));
    const k = altitudes.findIndex((a, j) => j < SKY_STEPS && a < HORIZON_DEG !== altitudes[j + 1] < HORIZON_DEG);
    let sun: Column["sun"];
    if (k >= 0 && !edge) {
      const at = (HORIZON_DEG - altitudes[k]) / (altitudes[k + 1] - altitudes[k]);
      const seconds = times[k] + (at * 3600) / SKY_STEPS;
      sun = {
        kind: altitudes[k + 1] > altitudes[k] ? "sunrise" : "sunset",
        x: (k + at) / SKY_STEPS,
        time: formatClockTime(new Date(seconds * 1000), format, lang),
      };
    }
    const now = i === 0 ? reading : null;
    return {
      label: i === 0 ? t.now : formatClockTime(new Date(h.time * 1000), format, lang),
      current: i === 0,
      code: now?.code ?? h.code,
      isDay: now ? now.isDay : h.is_day !== 0,
      temp: now?.temp ?? h.temp,
      precip: (h.precip_prob ?? 0) >= SHOW_PRECIP ? formatPercent(h.precip_prob ?? 0, lang) : "",
      sky: altitudes.map(skyTint),
      sun,
      edge,
    };
  });
};

const dayColumns = (
  weather: WeatherData,
  nowSeconds: number,
  /** The temperature now (`readingAt`), marked on the day it was fetched. */
  nowTemp: number | undefined,
  units: Units,
  lang: Lang,
  t: TabText["strip"],
): Column[] => {
  const days = weather.today ? [weather.today, ...weather.daily] : weather.daily;
  // A cache from days before (a laptop waking offline) starts with days gone by: the strip starts at the place's today.
  const first = days.findIndex((d, i) => (days[i + 1]?.time ?? d.time + DAY_S) > nowSeconds);
  return (first < 0 ? [] : days.slice(first)).map((d, i) => {
    const today = i === 0 && d.time <= nowSeconds;
    return {
      label: today ? t.today : formatLocalDate(d.time, weather.timezone, lang, { weekday: "short" }),
      current: today,
      code: d.code,
      isDay: true,
      temp: d.temp,
      low: d.temp_min,
      precip: d.precip_sum >= SHOW_SUM ? formatPrecip(d.precip_sum, units, lang) : "",
      // Only on the day it was fetched.
      now: today && d === weather.today ? nowTemp : undefined,
    };
  });
};

interface ForecastStripProps {
  /** Null while a new place's forecast comes in: the strip keeps its header. */
  weather: WeatherData | null;
  /** The ones the weather was fetched in. */
  units: Units;
  timeFormat: TimeFormat;
  /** When the forecast was fetched, ms. */
  fetchedAt: number;
  refreshing: boolean;
  onRefresh: () => void;
}

/** Along the bottom of the page: the coming hours (a temperature line over the sky) or days (low–high bars). */
export const ForecastStrip = ({
  weather,
  units,
  timeFormat,
  fetchedAt,
  refreshing,
  onRefresh,
}: ForecastStripProps): React.ReactElement => {
  const lang = useLang();
  const text = useText().strip;
  const [picked, setPicked] = useState<View>("hours");
  const now = useMinute();
  const nowSeconds = now.getTime() / 1000;
  const reading = weather && readingAt(weather, fetchedAt, now.getTime());
  const hours = weather ? hourColumns(weather, nowSeconds, reading, timeFormat, lang, text) : [];
  // A cache older than the fetched hours (a laptop waking offline) has days only.
  const daysOnly = weather !== null && !hours.length;
  const view = daysOnly ? "days" : picked;
  const columns = !weather
    ? []
    : view === "hours"
      ? hours
      : dayColumns(weather, nowSeconds, reading?.temp, units, lang, text);
  const views = useRef<HTMLDivElement>(null);
  useThumb(views, '[aria-pressed="true"]', view);

  // One scale for the whole strip: the days' lows count too, the faded hours at its ends don't.
  const all = columns.flatMap((c) => (c.edge ? [] : c.low == null ? [c.temp] : [c.temp, c.low]));
  const span = Math.max(Math.max(...all) - Math.min(...all), MIN_SPAN);
  const min = (Math.max(...all) + Math.min(...all) - span) / 2;
  const y = (t: number) => PLOT_BOTTOM - ((t - min) / span) * (PLOT_BOTTOM - PLOT_TOP);
  const ys = columns.map((c) => (c.edge ? clamp(y(c.temp), PLOT_TOP, PLOT_BOTTOM) : y(c.temp)));

  return (
    <section className="strip" aria-label={text.label}>
      <div ref={views} className="strip-views">
        {(["hours", "days"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            disabled={v === "hours" && daysOnly}
            onClick={() => setPicked(v)}
          >
            {text[v]}
          </button>
        ))}
        <p className="strip-updated">
          {fetchedAt > 0 && <Ticker text={text.updated(formatFetchTime(new Date(fetchedAt), now, timeFormat, lang))} />}
          <button type="button" aria-label={text.refresh} onClick={onRefresh}>
            <RefreshIcon className={refreshing ? "is-spinning" : undefined} />
          </button>
        </p>
      </div>
      {/* Another place's forecast draws in anew, in the view chosen. */}
      <ol
        key={weather ? `${weather.lat} ${weather.lon}` : ""}
        className="strip-columns"
        style={{ "--columns": columns.filter((c) => !c.edge).length, "--plot-h": `${PLOT_H}px` } as React.CSSProperties}
      >
        {columns.map((c, i) => {
          if (c.edge)
            return (
              <li
                key={`${view}${i}`}
                className="strip-edge"
                aria-hidden="true"
                style={{ "--i": i } as React.CSSProperties}
              >
                <span className="strip-plot">
                  <HourPlot column={c} ys={ys} i={i} text={text} />
                </span>
              </li>
            );
          const prev = columns[i - 1];
          // An hour like the one before is dimmed; each day is a forecast of its own.
          const same = view === "hours" && !prev?.edge && prev?.code === c.code && prev.isDay === c.isDay;
          return (
            <li
              key={`${view}${i}`}
              className={c.current ? "is-now" : undefined}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="strip-label">{c.label}</span>
              <WeatherIcon className={`strip-icon${same ? " is-same" : ""}`} code={c.code} isDay={c.isDay} />
              <span className="sr-only">{codeLabel(c.code, lang)}</span>
              <span className="strip-plot">
                {view === "hours" ? (
                  <HourPlot column={c} ys={ys} i={i} text={text} />
                ) : (
                  <DayBar column={c} top={ys[i]} y={y} />
                )}
              </span>
              <span className="strip-precip">{c.precip}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

/** The line through one hour, from halfway to its left neighbour to halfway to the right one, over its sky. */
const HourPlot = ({ column, ys, i, text }: { column: Column; ys: number[]; i: number; text: TabText["strip"] }) => {
  // One fade for every column, from the highest point down, or their edges would show.
  const fadeTop = Math.min(...ys);
  const left = (ys[Math.max(i - 1, 0)] + ys[i]) / 2;
  const right = (ys[Math.min(i + 1, ys.length - 1)] + ys[i]) / 2;
  const trace = (
    <span className="strip-trace">
      <span
        className="strip-sky"
        style={{
          clipPath: `polygon(0 ${left}px, 50% ${ys[i]}px, 100% ${right}px, 100% 100%, 0 100%)`,
          maskImage: `linear-gradient(#000 ${fadeTop}px, transparent)`,
          background: `linear-gradient(to right, ${column.sky?.join(", ")})`,
        }}
      />
      <svg viewBox={`0 0 100 ${PLOT_H}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={`M0 ${left} L50 ${ys[i]} L100 ${right}`} vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
  if (column.edge) return trace;
  return (
    <>
      {trace}
      <span className="strip-dot" style={{ top: ys[i] }} />
      <span className="strip-temp" style={{ top: ys[i] - TEMP_ABOVE }}>
        {formatDegrees(column.temp)}
      </span>
      {column.sun && (
        <span className={`strip-sun is-${column.sun.kind}`} style={{ "--x": column.sun.x } as React.CSSProperties}>
          <span className="sr-only">{text[column.sun.kind]} </span>
          {column.sun.time}
        </span>
      )}
    </>
  );
};

/** A day's high over its low, the bar between them; today marks the temperature now on it. */
const DayBar = ({ column, top, y }: { column: Column; top: number; y: (t: number) => number }) => {
  const low = column.low ?? column.temp;
  // Swapped or equal values still draw a bar down from the high, the low under it.
  const bottom = Math.max(y(Math.min(low, column.temp)), top + BAR_MIN);
  return (
    <>
      <span className="strip-temp" style={{ top: top - TEMP_ABOVE }}>
        {formatDegrees(column.temp)}
      </span>
      <span className="strip-bar" style={{ top, height: bottom - top }} />
      {column.now !== undefined && (
        <span className="strip-now" style={{ top: clamp(y(column.now), top, bottom) }} aria-hidden="true" />
      )}
      <span className="strip-temp strip-low" style={{ top: bottom + 3 }}>
        {formatDegrees(low)}
      </span>
    </>
  );
};
