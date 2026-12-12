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

/** The wind's unit, a setting of its own: km/h, m/s (as the Nordic and the former Soviet countries' forecasts give it)
 * or mph (the °F countries' and the UK's). */
export const WIND_UNITS = ["kmh", "ms", "mph"] as const;
export type WindUnit = (typeof WIND_UNITS)[number];

const PER_MS: Record<WindUnit, number> = { kmh: 3.6, ms: 1, mph: 1 / 0.44704 };

/** A speed fetched in `units` (Open-Meteo gives km/h or mph) in `wind`. */
/** The wind's unit before it was a setting of its own, which units chosen then keep. */
export const windOfUnits = (units: Units): WindUnit => (units === "imperial" ? "mph" : "kmh");

export const windSpeed = (speed: number, units: Units, wind: WindUnit): number =>
  UNITS[units].toMs(speed) * PER_MS[wind];

const WIND_MS = new Set("NO SJ SE FI AX DK FO GL IS EE LV LT RU UA BY MD GE AM AZ KZ KG UZ TJ TM MN JP KR".split(" "));
const WIND_MPH = new Set([...FAHRENHEIT, "GB", "IM", "JE", "GG"]);

/** The wind's unit in a country's weather reports. */
export const windUnitOf = (countryCode: string | undefined): WindUnit =>
  WIND_MS.has(countryCode ?? "") ? "ms" : WIND_MPH.has(countryCode ?? "") ? "mph" : "kmh";

/** The time zones of the m/s countries above (ICU's names and IANA's where they differ), and the UK's. */
const WIND_MS_ZONES = new Set(
  `Europe/Oslo Arctic/Longyearbyen Europe/Stockholm Europe/Helsinki Europe/Mariehamn Europe/Copenhagen Atlantic/Faroe
  Atlantic/Faeroe America/Nuuk America/Godthab America/Danmarkshavn America/Scoresbysund America/Thule Atlantic/Reykjavik
  Europe/Tallinn Europe/Riga Europe/Vilnius Europe/Kyiv Europe/Kiev Europe/Uzhgorod Europe/Zaporozhye Europe/Simferopol
  Europe/Minsk Europe/Chisinau Asia/Tbilisi Asia/Yerevan Asia/Baku Asia/Almaty Asia/Qostanay Asia/Qyzylorda Asia/Aqtobe
  Asia/Aqtau Asia/Atyrau Asia/Oral Asia/Bishkek Asia/Tashkent Asia/Samarkand Asia/Dushanbe Asia/Ashgabat
  Asia/Ulaanbaatar Asia/Ulan_Bator Asia/Hovd Asia/Choibalsan Asia/Tokyo Asia/Seoul Europe/Kaliningrad Europe/Moscow
  Europe/Kirov Europe/Volgograd Europe/Astrakhan Europe/Saratov Europe/Ulyanovsk Europe/Samara Asia/Yekaterinburg
  Asia/Omsk Asia/Novosibirsk Asia/Barnaul Asia/Tomsk Asia/Novokuznetsk Asia/Krasnoyarsk Asia/Irkutsk Asia/Chita
  Asia/Yakutsk Asia/Khandyga Asia/Vladivostok Asia/Ust-Nera Asia/Magadan Asia/Sakhalin Asia/Srednekolymsk
  Asia/Kamchatka Asia/Anadyr`.split(/\s+/),
);
const UK_ZONES = new Set(["Europe/London", "Europe/Belfast", "Europe/Isle_of_Man", "Europe/Jersey", "Europe/Guernsey"]);

/** The wind's unit where the computer is, by its time zone. */
export const browserWindUnit = (timezone: string): WindUnit =>
  WIND_MS_ZONES.has(timezone) ? "ms" : FAHRENHEIT_ZONES.has(timezone) || UK_ZONES.has(timezone) ? "mph" : "kmh";
