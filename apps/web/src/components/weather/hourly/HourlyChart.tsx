import { sunAltitudeDeg } from "@aw/scene/params/sky";
import { useMinute } from "@aw/ui/hooks/useMinute";
import { useReducedMotion } from "@aw/ui/hooks/useReducedMotion";
import { WeatherIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { skyTint } from "@aw/ui/sky-tint";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import {
  formatClockHour,
  formatClockTime,
  formatDegrees,
  formatLocalDate,
  formatPercent,
  formatPrecip,
  formatRelative,
  formatWind,
  type TimeFormat,
  tempSymbol,
} from "@aw/weather/format";
import { daysFrom, HALF_HOUR_S, hourFrom } from "@aw/weather/now";
import { codeLabel, WEATHER_TEXT } from "@aw/weather/text";
import type { Units, WeatherData } from "@aw/weather/types";
import { type WindUnit, windSpeed } from "@aw/weather/units";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useText } from "../../../text";
import { Scroller } from "../../scroller/Scroller";
import "./HourlyChart.scss";

interface HourlyChartProps {
  weather: WeatherData;
  /** The start of the day whose hours to show; null (or a day the forecast no longer has): the coming hours. */
  picked: number | null;
  units: Units;
  wind: WindUnit;
  timeFormat: TimeFormat;
}

interface Column {
  time: number;
  code: number;
  isDay: boolean;
  temp: number;
  /** mm */
  precip: number;
  /** %; 0 where the model gives none. */
  chance: number;
  wind?: number;
  windDir?: number;
}

/** Today's: the hours from now. */
const HOURS = 24;
const DAY_S = 86_400;
/** The plot, px: a temperature line over the sky, its numbers above it (PLOT_TOP), sunrise and sunset under it. */
const PLOT_H = 96;
const PLOT_TOP = 24;
const PLOT_BOTTOM = 64;
/** A temperature's number sits this far above its point, px. */
const TEMP_ABOVE = 20;
/** The plot spans at least this many degrees: a 2° evening drift stays a gentle slope. */
const MIN_SPAN = 8;
/** Samples of the sky per hour: its edges and every quarter hour. */
const SKY_STEPS = 4;
/** What falls fills the bar at this many mm in the hour; a square root keeps drizzle in sight. */
const FULL_BAR_MM = 8;
const BAR_H = 28;
/** Chances below this stay unshown, %. */
const SHOW_CHANCE = 30;

export const HourlyChart: React.FC<HourlyChartProps> = ({ weather, picked, units, wind, timeFormat }) => {
  const lang = useLang();
  const text = useText();
  const t = text.hourly;
  const nowSeconds = useMinute().getTime() / 1000;
  const days = daysFrom(weather, nowSeconds);
  const day = Math.max(
    days.findIndex((d) => d.time === picked),
    0,
  );
  const ref = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  // A day picked in the week below draws its hours in and brings them into sight where the page has scrolled them off.
  // Only a pick: midnight or another place may change the day shown, never `picked`.
  const [view, setView] = useState({ picked, drawIn: false });
  if (view.picked !== picked) setView({ picked, drawIn: true });
  useEffect(() => {
    if (!view.drawIn) return;
    ref.current?.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
    // Then hours that come later (the next one, a new place) arrive as on the first load, not drawn in.
    let live = true;
    const drawing = ref.current?.querySelector(".hours")?.getAnimations({ subtree: true }) ?? [];
    Promise.allSettled(drawing.map((a) => a.finished)).then(() => live && setView((v) => ({ ...v, drawIn: false })));
    return () => {
      live = false;
    };
  }, [view]);

  const { hourly, timezone } = weather;
  const from = hourFrom(hourly, nowSeconds);
  const start = days[day]?.time ?? 0;
  const end = days[day + 1]?.time ?? start + DAY_S;
  const hours =
    day === 0
      ? from < 0
        ? []
        : hourly.slice(from, from + HOURS)
      : hourly.filter((h) => h.time >= start && h.time < end);
  const columns: Column[] = hours.map((h, i) => {
    // The hour now as the card above reads it.
    const now = day === 0 && i === 0;
    return {
      time: h.time,
      code: now ? weather.weather_code : h.code,
      isDay: (now ? weather.is_day : h.is_day) !== 0,
      temp: now ? weather.temp : h.temp,
      precip: h.precip ?? 0,
      chance: h.precip_prob ?? 0,
      wind: h.wind,
      windDir: h.wind_dir,
    };
  });
  if (columns.length < 2) return null;

  const temps = columns.map((c) => c.temp);
  const span = Math.max(Math.max(...temps) - Math.min(...temps), MIN_SPAN);
  const min = (Math.max(...temps) + Math.min(...temps) - span) / 2;
  const ys = temps.map((temp) => PLOT_BOTTOM - ((temp - min) / span) * (PLOT_BOTTOM - PLOT_TOP));
  const xs = columns.map((_, i) => ((i + 0.5) / columns.length) * 100);
  const line = `M0 ${ys[0]} ${xs.map((x, i) => `L${x} ${ys[i]}`).join(" ")} L100 ${ys[ys.length - 1]}`;
  const outline = xs.map((x, i) => `${x}% ${ys[i]}px`).join(", ");

  const first = columns[0].time - HALF_HOUR_S;
  const last = columns[columns.length - 1].time + HALF_HOUR_S;
  const sky = Array.from({ length: columns.length * SKY_STEPS + 1 }, (_, k) =>
    skyTint(sunAltitudeDeg((first + (k * 3600) / SKY_STEPS) * 1000, weather.lat, weather.lon)),
  );
  // Open-Meteo's times, as the card's arc gives them; none in a polar day or night, where they sit on midnight.
  const suns = days.flatMap((d, i) => {
    const next = days[i + 1]?.time ?? d.time + DAY_S;
    return (["sunrise", "sunset"] as const).flatMap((kind) => {
      const at = d[kind];
      return at > d.time && at < next && at >= first && at < last
        ? [{ kind, at, x: (at - first) / (last - first) }]
        : [];
    });
  });

  // "11 PM" is twice as wide as "23": a 12-hour clock labels every other hour.
  const hourStep = timeFormat === "24h" ? 1 : 2;
  const title =
    day === 0
      ? t.title(HOURS)
      : formatLocalDate(start, timezone, lang, { weekday: "long", day: "numeric", month: "long" });
  const dayOf = (secs: number) => formatLocalDate(secs, timezone, lang, { day: "numeric" });

  return (
    <section ref={ref} className="hourly" data-backdrop="hourly" data-tone={startTone("hourly")}>
      <div className="section-head">
        <span className="section-title">{title}</span>
        <span className="section-hint">
          {t.temperature} {tempSymbol(units)} · {WEATHER_TEXT[lang].measures.wind} {WEATHER_TEXT[lang].speed[wind]}
        </span>
      </div>
      {/* Another day starts at its first hour. */}
      <Scroller key={picked ?? 0} fade="row">
        <div
          className="hours"
          data-draw-in={view.drawIn || undefined}
          style={{ "--columns": columns.length, "--plot-h": `${PLOT_H}px` } as React.CSSProperties}
        >
          <div className="hours-art" aria-hidden="true">
            <div
              className="hours-sky"
              style={{
                clipPath: `polygon(0 ${ys[0]}px, ${outline}, 100% ${ys[ys.length - 1]}px, 100% 100%, 0 100%)`,
                maskImage: `linear-gradient(#000 ${Math.min(...ys)}px, transparent)`,
                background: `linear-gradient(to right, ${sky.join(", ")})`,
              }}
            />
            <svg viewBox={`0 0 100 ${PLOT_H}`} preserveAspectRatio="none" aria-hidden="true">
              <path d={line} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <ol className="hours-columns" aria-label={title}>
            {columns.map((c, i) => {
              const prev = columns[i - 1];
              const same = prev?.code === c.code && prev.isDay === c.isDay;
              // "now" runs on into the next hour's place in a long word ("maintenant"): that hour goes unlabelled.
              const labelled = i % hourStep === 0 && !(day === 0 && i === 1);
              const previousLabel = columns[i - hourStep];
              return (
                <li
                  key={c.time}
                  className={[
                    day === 0 && i === 0 ? "is-now" : "",
                    prev && dayOf(prev.time) !== dayOf(c.time) ? "is-new-day" : "",
                  ].join(" ")}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span className="hour-label">
                    {day === 0 && i === 0
                      ? formatRelative("second", lang)
                      : labelled &&
                        formatClockHour(
                          new Date(c.time * 1000),
                          timeFormat,
                          lang,
                          timezone,
                          // After "now", the hour's half of the day in full.
                          previousLabel && !(day === 0 && i === hourStep)
                            ? new Date(previousLabel.time * 1000)
                            : undefined,
                        )}
                  </span>
                  <WeatherIcon className={`hour-icon${same ? " is-same" : ""}`} code={c.code} isDay={c.isDay} tinted />
                  <span className="sr-only">{codeLabel(c.code, lang)}</span>
                  <span className="hour-plot">
                    <span className="hour-temp" style={{ top: ys[i] - TEMP_ABOVE }}>
                      <Ticker text={formatDegrees(c.temp)} />
                    </span>
                    <span className="hour-dot" style={{ top: ys[i] }} />
                  </span>
                  <span className="hour-rain">
                    {c.precip > 0 && (
                      <span
                        className="hour-bar"
                        style={{ height: Math.max(Math.sqrt(Math.min(c.precip / FULL_BAR_MM, 1)) * BAR_H, 2) }}
                      >
                        <span className="sr-only">{formatPrecip(c.precip, units, lang)}</span>
                      </span>
                    )}
                  </span>
                  <span className="hour-chance">
                    {c.chance >= SHOW_CHANCE && <Ticker text={formatPercent(c.chance, lang)} />}
                  </span>
                  {c.wind != null && (
                    <span className="hour-wind">
                      <svg
                        viewBox="0 0 12 12"
                        aria-hidden="true"
                        style={{ rotate: c.windDir == null ? undefined : `${c.windDir + 180}deg` }}
                      >
                        {/* Where the wind blows: from its bearing, turned half round. */}
                        <path d="M6 10.5V1.5M2.5 5 6 1.5 9.5 5" />
                      </svg>
                      <span aria-hidden="true">
                        <Ticker text={windSpeed(c.wind, units, wind).toFixed()} />
                      </span>
                      <span className="sr-only">{formatWind(c.wind, c.windDir, units, wind, lang)}</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {suns.map((s) => (
            <span
              key={s.at}
              className={`hours-sun is-${s.kind}`}
              style={
                { "--x": s.x, "--shift": s.x < 0.04 ? "0%" : s.x > 0.96 ? "-100%" : "-50%" } as React.CSSProperties
              }
            >
              <span className="sr-only">{text.sun[s.kind]} </span>
              {formatClockTime(new Date(s.at * 1000), timeFormat, lang, timezone)}
            </span>
          ))}
        </div>
      </Scroller>
    </section>
  );
};
