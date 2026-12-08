import React from "react";
import { useMinute } from "../../hooks/useMinute";
import {
  formatClockDate,
  formatClockTime,
  formatOutlook,
  formatTempValue,
  tempSymbol,
} from "../../utils/format";
import { outlook } from "../../weather/outlook";
import type { Units, WeatherData } from "../../weather/types";
import { WeatherIcon } from "../icons";
import "./WeatherNow.scss";

interface WeatherNowProps {
  /** null until the first forecast is in: the clock alone. */
  weather: WeatherData | null;
  units: Units;
}

/** Above the search box: the temperature, what it's doing and what comes next, and the clock. */
export const WeatherNow = ({ weather, units }: WeatherNowProps): React.ReactElement => {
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
            {next && <p className="now-next">{formatOutlook(next)}</p>}
          </div>
        </>
      )}
      <p className="now-clock">
        <time dateTime={now.toISOString()}>{formatClockTime(now)}</time>
        <span className="now-date">{formatClockDate(now)}</span>
      </p>
    </section>
  );
};
