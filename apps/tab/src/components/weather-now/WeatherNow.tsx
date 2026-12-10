import { useMinute } from "@yaw/ui/hooks/useMinute";
import { WeatherIcon } from "@yaw/ui/icons";
import { useLang } from "@yaw/ui/text";
import { Ticker } from "@yaw/ui/ticker";
import {
  formatClockDate,
  formatClockTime,
  formatOutlook,
  formatTempValue,
  type TimeFormat,
  tempSymbol,
} from "@yaw/weather/format";
import { readingAt } from "@yaw/weather/now";
import { outlook } from "@yaw/weather/outlook";
import { codeLabel } from "@yaw/weather/text";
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
  showClock: boolean;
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
  showClock,
}: WeatherNowProps): React.ReactElement => {
  const lang = useLang();
  const t = useText().now;
  const now = useMinute();
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
  const reading = weather && readingAt(weather, fetchedAt, now.getTime());
  const next = reading && outlook(reading.code, weather.hourly, weather.quarters, now.getTime() / 1000);

  return (
    <section className="now" aria-label={t.label}>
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
      {showClock && (
        <p className="now-clock">
          <time dateTime={now.toISOString()}>
            <Ticker text={formatClockTime(now, timeFormat, lang)} clock />
          </time>
          <span className="now-date">{formatClockDate(now, lang)}</span>
        </p>
      )}
    </section>
  );
};
