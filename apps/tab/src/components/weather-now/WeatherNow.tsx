import { useMinute } from "@yaw/ui/hooks/useMinute";
import { WeatherIcon } from "@yaw/ui/icons";
import { useLang } from "@yaw/ui/text";
import { Ticker } from "@yaw/ui/ticker";
import {
  formatClockDate,
  formatClockTime,
  formatDegrees,
  formatOutlook,
  formatPercent,
  formatTempValue,
  formatWind,
  type TimeFormat,
  tempSymbol,
} from "@yaw/weather/format";
import { readingAt } from "@yaw/weather/now";
import { outlook } from "@yaw/weather/outlook";
import { codeLabel, WEATHER_TEXT } from "@yaw/weather/text";
import type { Units, WeatherData } from "@yaw/weather/types";
import type React from "react";
import { useSyncExternalStore } from "react";
import { useText } from "../../text";
import "./WeatherNow.scss";

const subscribeOnline = (change: () => void): (() => void) => {
  window.addEventListener("online", change);
  window.addEventListener("offline", change);
  return () => {
    window.removeEventListener("online", change);
    window.removeEventListener("offline", change);
  };
};

interface WeatherNowProps {
  /** null until the first forecast is in: a line saying why, and the clock. */
  weather: WeatherData | null;
  /** When it was fetched, ms. */
  fetchedAt: number;
  /** The cache has been read: until then no line says the weather is missing. */
  ready: boolean;
  /** The last fetch failed. */
  failed: boolean;
  /** The saved place's name in the page's language. */
  place: string;
  units: Units;
  timeFormat: TimeFormat;
  /** Beside the weather, or "large": over it, the page's centrepiece (the clock layout). */
  clock: boolean | "large";
  /** Feels like, wind and humidity under what comes next. */
  details: boolean;
}

/** Above the search box: the temperature, what it's doing and what comes next, and the clock. */
export const WeatherNow = ({
  weather,
  fetchedAt,
  ready,
  failed,
  place,
  units,
  timeFormat,
  clock,
  details,
}: WeatherNowProps): React.ReactElement => {
  const lang = useLang();
  const t = useText().now;
  const now = useMinute();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
  const reading = weather && readingAt(weather, fetchedAt, now.getTime());
  const next = reading && outlook(reading.code, weather.hourly, weather.quarters, now.getTime() / 1000);
  const { measures } = WEATHER_TEXT[lang];
  const clockLine = clock && (
    <p className="now-clock">
      <time dateTime={now.toISOString()}>
        <Ticker text={formatClockTime(now, timeFormat, lang)} clock />
      </time>
      <span className="now-date">{formatClockDate(now, lang)}</span>
    </p>
  );

  return (
    <section className={clock === "large" ? "now now--clock" : "now"} aria-label={t.label}>
      {clock === "large" && clockLine}
      {reading ? (
        <>
          <p className="now-temp">
            <Ticker text={formatTempValue(reading.temp)} />
            <span className="now-unit">{tempSymbol(units)}</span>
          </p>
          <div className="now-text">
            <p className="now-condition">
              <WeatherIcon className="now-icon" code={reading.code} isDay={reading.isDay} />
              <span>{t.condition(codeLabel(reading.code, lang), place)}</span>
            </p>
            {next && <p className="now-next">{formatOutlook(next, timeFormat, lang)}</p>}
            {/* The fetch's alone: the hours carry no feels like, wind or humidity. */}
            {details && reading.fresh && (
              <p className="now-details">
                {[
                  `${measures.feels} ${formatDegrees(weather.feels_like)}`,
                  `${measures.wind} ${formatWind(weather.speed, weather.wind_direction, units, lang)}`,
                  `${measures.humidity} ${formatPercent(weather.humidity, lang)}`,
                ].join(" · ")}
              </p>
            )}
          </div>
        </>
      ) : (
        ready && (
          <p className="now-waiting" role="status">
            {/* A forecast whose hours have run out waits for the next one as the first did. */}
            {!online ? t.offline : failed ? t.failed : t.loading}
          </p>
        )
      )}
      {clock === true && clockLine}
    </section>
  );
};
