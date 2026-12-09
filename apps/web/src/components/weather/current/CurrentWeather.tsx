import { useMinute } from "@yaw/ui/hooks/useMinute";
import { PinIcon, WeatherIcon } from "@yaw/ui/icons";
import { useLang } from "@yaw/ui/text";
import { Ticker } from "@yaw/ui/ticker";
import {
  formatLocalDate,
  formatTemperature,
  formatTempValue,
  formatToLocalTime,
  tempSymbol,
} from "@yaw/weather/format";
import { codeLabel } from "@yaw/weather/text";
import type { Units, WeatherData } from "@yaw/weather/types";
import type React from "react";
import { useText } from "../../../text";
import { HeroStats } from "./HeroStats";
import { SunArc } from "./SunArc";
import "./CurrentWeather.scss";

interface CurrentWeatherProps {
  weather: WeatherData;
  units: Units;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ weather, units }) => {
  const lang = useLang();
  const t = useText().hero;
  const nowSeconds = useMinute().getTime() / 1000;

  return (
    <section className="hero">
      <div className="meta-row">
        <span className="pin">
          <PinIcon strokeWidth={2} />
        </span>
        <span>
          {formatLocalDate(nowSeconds, weather.timezone, lang, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </span>
        <span className="sep" aria-hidden="true" />
        <Ticker text={formatToLocalTime(nowSeconds, weather.timezone, "HH:mm")} clock />
      </div>

      <div className="hero-core">
        <div className="hero-temp-wrap">
          <div className="location">
            {weather.name}
            {weather.country && <span className="country">, {weather.country}</span>}
          </div>
          <div className="condition">
            <WeatherIcon className="cond-icon" code={weather.weather_code} isDay={weather.is_day !== 0} />
            <span>{codeLabel(weather.weather_code, lang)}</span>
          </div>
          <div className="temp">
            <Ticker text={formatTempValue(weather.temp)} />
            <span className="deg">{tempSymbol(units)}</span>
          </div>
          <div className="temp-sub">
            <span className="kv">
              <span className="k">{t.feels}</span>
              <span className="v">{formatTemperature(weather.feels_like, units)}</span>
            </span>
            <span className="kv">
              <span className="k">{t.high}</span>
              <span className="v">{formatTemperature(weather.temp_max, units)}</span>
            </span>
            <span className="kv">
              <span className="k">{t.low}</span>
              <span className="v">{formatTemperature(weather.temp_min, units)}</span>
            </span>
          </div>
        </div>

        <HeroStats weather={weather} units={units} />
      </div>

      <SunArc weather={weather} nowSeconds={nowSeconds} />
    </section>
  );
};
