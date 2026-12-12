import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Motregen", rain: "Regen", snow: "Sneeuw", thunder: "Onweer" };

const nextHours = (n: number): string => plural("nl", n, { one: "het komende uur", other: `de komende ${n} uur` });

export const nl: WeatherText = {
  codes: {
    0: "Onbewolkt",
    1: "Licht bewolkt",
    2: "Half bewolkt",
    3: "Zwaar bewolkt",
    45: "Mist",
    48: "Mist met rijp",
    51: "Lichte motregen",
    53: "Matige motregen",
    55: "Dichte motregen",
    56: "Lichte aanvriezende motregen",
    57: "Dichte aanvriezende motregen",
    61: "Lichte regen",
    63: "Matige regen",
    65: "Zware regen",
    66: "Lichte aanvriezende regen",
    67: "Zware aanvriezende regen",
    71: "Lichte sneeuwval",
    73: "Matige sneeuwval",
    75: "Zware sneeuwval",
    77: "Motsneeuw",
    80: "Lichte regenbuien",
    81: "Matige regenbuien",
    82: "Hevige regenbuien",
    85: "Lichte sneeuwbuien",
    86: "Zware sneeuwbuien",
    95: "Onweer",
    96: "Onweer met lichte hagel",
    99: "Onweer met zware hagel",
  },
  unknown: "Onbekend weer",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} vanaf ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} tot ${at}`;
    return `${o.kind ? WET[o.kind] : "Droog"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNO", "NO", "ONO", "O", "OZO", "ZO", "ZZO", "Z", "ZZW", "ZW", "WZW", "W", "WNW", "NW", "NNW"],
  measures: { feels: "Voelt als", wind: "Wind", humidity: "Luchtvochtigheid" },
  speed: { kmh: "km/u", ms: "m/s", mph: "mph" },
  precip: en.precip,
  credits: {
    weather: "Weergegevens van Open-Meteo",
    places: "Plaatsnamen © OpenStreetMap contributors",
    cities: "Steden zoeken © GeoNames",
  },
};
