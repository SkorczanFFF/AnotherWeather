import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Nieselregen", rain: "Regen", snow: "Schnee", thunder: "Gewitter" };

const nextHours = (n: number): string =>
  plural("de", n, { one: "in der nächsten Stunde", other: `in den nächsten ${n} Stunden` });

export const de: WeatherText = {
  codes: {
    0: "Wolkenlos",
    1: "Überwiegend klar",
    2: "Teilweise bewölkt",
    3: "Bedeckt",
    45: "Nebel",
    48: "Nebel mit Raureif",
    51: "Leichter Nieselregen",
    53: "Mäßiger Nieselregen",
    55: "Starker Nieselregen",
    56: "Leichter gefrierender Nieselregen",
    57: "Starker gefrierender Nieselregen",
    61: "Leichter Regen",
    63: "Mäßiger Regen",
    65: "Starker Regen",
    66: "Leichter gefrierender Regen",
    67: "Starker gefrierender Regen",
    71: "Leichter Schneefall",
    73: "Mäßiger Schneefall",
    75: "Starker Schneefall",
    77: "Schneegriesel",
    80: "Leichte Regenschauer",
    81: "Mäßige Regenschauer",
    82: "Heftige Regenschauer",
    85: "Leichte Schneeschauer",
    86: "Starke Schneeschauer",
    95: "Gewitter",
    96: "Gewitter mit leichtem Hagel",
    99: "Gewitter mit starkem Hagel",
  },
  unknown: "Unbekannt",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} ab ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} bis ${at}`;
    return `${o.kind ? WET[o.kind] : "Trocken"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"],
  measures: { feels: "Gefühlt", wind: "Wind", humidity: "Luftfeuchte" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Wetterdaten von Open-Meteo",
    places: "Ortsnamen © OpenStreetMap contributors",
    cities: "Ortssuche © GeoNames",
  },
};
