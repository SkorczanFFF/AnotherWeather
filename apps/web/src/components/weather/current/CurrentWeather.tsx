import { useMinute } from "@aw/ui/hooks/useMinute";
import { PinIcon, WeatherIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import {
  formatClockTime,
  formatCountry,
  formatLocalDate,
  formatTemperature,
  formatTempValue,
  type TimeFormat,
  tempSymbol,
} from "@aw/weather/format";
import { codeLabel, WEATHER_TEXT } from "@aw/weather/text";
import type { Units, WeatherData } from "@aw/weather/types";
import type { WindUnit } from "@aw/weather/units";
import type React from "react";
import { useText } from "../../../text";
import { HeroStats } from "./HeroStats";
import { SunArc } from "./SunArc";
import "./CurrentWeather.scss";

interface CurrentWeatherProps {
  weather: WeatherData;
  units: Units;
  wind: WindUnit;
  /** The shown place's; without one the place stands alone. */
  countryCode?: string;
  timeFormat: TimeFormat;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ weather, units, wind, countryCode, timeFormat }) => {
  const lang = useLang();
  const t = useText().hero;
  const now = useMinute();
  const nowSeconds = now.getTime() / 1000;

  return (
    <section className="hero" data-backdrop="hero" data-tone={startTone("hero")}>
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
        <Ticker text={formatClockTime(now, timeFormat, lang, weather.timezone)} clock />
      </div>

      <div className="hero-core">
        <div className="hero-temp-wrap">
          <div className="location">
            {weather.name}
            {countryCode && <span className="country">, {formatCountry(countryCode, lang)}</span>}
          </div>
          <div className="condition">
            <WeatherIcon className="cond-icon" code={weather.weather_code} isDay={weather.is_day !== 0} tinted />
            <span>{codeLabel(weather.weather_code, lang)}</span>
          </div>
          <div className="temp">
            <Ticker text={formatTempValue(weather.temp)} />
            <span className="deg">{tempSymbol(units)}</span>
          </div>
          <div className="temp-sub">
            <span className="kv">
              <span className="k">{WEATHER_TEXT[lang].measures.feels}</span>
              <span className="v">
                <Ticker text={formatTemperature(weather.feels_like, units)} />
              </span>
            </span>
            <span className="kv">
              <span className="k">{t.high}</span>
              <span className="v">
                <Ticker text={formatTemperature(weather.temp_max, units)} />
              </span>
            </span>
            <span className="kv">
              <span className="k">{t.low}</span>
              <span className="v">
                <Ticker text={formatTemperature(weather.temp_min, units)} />
              </span>
            </span>
          </div>
        </div>

        <HeroStats weather={weather} units={units} wind={wind} />
      </div>

      <SunArc weather={weather} nowSeconds={nowSeconds} timeFormat={timeFormat} />
    </section>
  );
};
