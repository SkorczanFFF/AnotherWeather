import {
  formatClockDate,
  formatClockTime,
  formatOutlook,
  formatTempValue,
  type TimeFormat,
  tempSymbol,
} from "@yaw/scene/utils/format";
import { outlook } from "@yaw/scene/weather/outlook";
import type { Units, WeatherData } from "@yaw/scene/weather/types";
import { useMinute } from "@yaw/ui/hooks/useMinute";
import { WeatherIcon } from "@yaw/ui/icons";
import type React from "react";
import "./WeatherNow.scss";

interface WeatherNowProps {
  /** null until the first forecast is in: the clock alone. */
  weather: WeatherData | null;
  units: Units;
  timeFormat: TimeFormat;
  showClock: boolean;
}

/** Above the search box: the temperature, what it's doing and what comes next, and the clock. */
export const WeatherNow = ({ weather, units, timeFormat, showClock }: WeatherNowProps): React.ReactElement => {
  const now = useMinute();
  const next = weather && outlook(weather.weather_code, weather.hourly, now.getTime() / 1000);

  return (
    <section className="now" aria-label="Weather now">
      {weather && (
        <>
          <p className="now-temp">
            {formatTempValue(weather.temp)}
            <span className="now-unit">{tempSymbol(units)}</span>
          </p>
          <div className="now-text">
            <p className="now-condition">
              <WeatherIcon className="now-icon" code={weather.weather_code} isDay={weather.is_day !== 0} />
              <span>
                {weather.details} in {weather.name}
              </span>
            </p>
            {next && <p className="now-next">{formatOutlook(next, timeFormat)}</p>}
          </div>
        </>
      )}
      {showClock && (
        <p className="now-clock">
          <time dateTime={now.toISOString()}>{formatClockTime(now, timeFormat)}</time>
          <span className="now-date">{formatClockDate(now)}</span>
        </p>
      )}
    </section>
  );
};
