import { useMinute } from "@aw/ui/hooks/useMinute";
import { WeatherIcon } from "@aw/ui/icons";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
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
} from "@aw/weather/format";
import { readingAt } from "@aw/weather/now";
import { outlook } from "@aw/weather/outlook";
import { codeLabel, WEATHER_TEXT } from "@aw/weather/text";
import type { Units, WeatherData } from "@aw/weather/types";
import type { WindUnit } from "@aw/weather/units";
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
  /** Its country, ISO 3166-1; a place saved without one stands alone. */
  countryCode?: string;
  units: Units;
  wind: WindUnit;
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
  countryCode,
  units,
  wind,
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
  // The country's code, not its name: beside the clock the name would cut most conditions short.
  const where = countryCode ? `${place}, ${countryCode}` : place;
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
              <span>{t.condition(codeLabel(reading.code, lang), where)}</span>
            </p>
            {next && <p className="now-next">{formatOutlook(next, timeFormat, lang)}</p>}
            {/* The fetch's alone: the hours carry no feels like, wind or humidity. */}
            {details && reading.fresh && (
              <p className="now-details">
                {measures.feels}&nbsp;
                <Ticker text={formatDegrees(weather.feels_like)} /> · {measures.wind}&nbsp;
                <Ticker text={formatWind(weather.speed, weather.wind_direction, units, wind, lang)} /> ·{" "}
                {measures.humidity}&nbsp;
                <Ticker text={formatPercent(weather.humidity, lang)} />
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
