import type { Units } from "./types";

interface UnitSystem {
  /** Open-Meteo `temperature_unit` / `wind_speed_unit`. */
  temperatureApi: string;
  windApi: string;
  tempSymbol: string;
  toCelsius: (t: number) => number;
  toMs: (speed: number) => number;
}

export const UNITS: Record<Units, UnitSystem> = {
  metric: {
    temperatureApi: "celsius",
    windApi: "kmh",
    tempSymbol: "°C",
    toCelsius: (t) => t,
    toMs: (v) => v / 3.6,
  },
  imperial: {
    temperatureApi: "fahrenheit",
    windApi: "mph",
    tempSymbol: "°F",
    toCelsius: (t) => ((t - 32) * 5) / 9,
    toMs: (v) => v * 0.44704,
  },
};

/** Countries whose weather reports use °F (US with its territories, and a few others). */
const FAHRENHEIT = new Set(["US", "PR", "GU", "VI", "AS", "MP", "UM", "BS", "BZ", "KY", "PW", "FM", "MH", "LR"]);

/** Their time zones: ICU's names (Chrome, Safari), and IANA's for the four Firefox gives otherwise. */
const FAHRENHEIT_ZONES = new Set(
  `America/Adak America/Anchorage America/Boise America/Chicago America/Denver America/Detroit America/Indiana/Knox
  America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Tell_City America/Indiana/Vevay
  America/Indiana/Vincennes America/Indiana/Winamac America/Indianapolis America/Indiana/Indianapolis America/Juneau
  America/Kentucky/Monticello America/Los_Angeles America/Louisville America/Kentucky/Louisville America/Menominee
  America/Metlakatla America/New_York America/Nome America/North_Dakota/Beulah America/North_Dakota/Center
  America/North_Dakota/New_Salem America/Phoenix America/Sitka America/Yakutat Pacific/Honolulu America/Puerto_Rico
  Pacific/Guam America/St_Thomas Pacific/Pago_Pago Pacific/Saipan Pacific/Midway Pacific/Wake America/Nassau
  America/Belize America/Cayman Pacific/Palau Pacific/Kosrae Pacific/Ponape Pacific/Pohnpei Pacific/Truk Pacific/Chuuk
  Pacific/Kwajalein Pacific/Majuro Africa/Monrovia`.split(/\s+/),
);

/** The units a country's weather reports use. */
export const unitsOf = (countryCode: string | undefined): Units =>
  FAHRENHEIT.has(countryCode ?? "") ? "imperial" : "metric";

/** The units where the computer is, by its time zone: a browser in English says nothing of where it is. */
export const browserUnits = (timezone: string): Units => (FAHRENHEIT_ZONES.has(timezone) ? "imperial" : "metric");
