import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Støvregn", rain: "Regn", snow: "Sne", thunder: "Torden" };

const nextHours = (n: number): string => plural("da", n, { one: "den næste time", other: `de næste ${n} timer` });

export const da: WeatherText = {
  codes: {
    0: "Skyfrit",
    1: "Overvejende skyfrit",
    2: "Delvis skyet",
    3: "Overskyet",
    45: "Tåge",
    48: "Tåge med rimfrost",
    51: "Let støvregn",
    53: "Moderat støvregn",
    55: "Tæt støvregn",
    56: "Let underafkølet støvregn",
    57: "Tæt underafkølet støvregn",
    61: "Let regn",
    63: "Moderat regn",
    65: "Kraftig regn",
    66: "Let underafkølet regn",
    67: "Kraftig underafkølet regn",
    71: "Let snefald",
    73: "Moderat snefald",
    75: "Kraftigt snefald",
    77: "Kornsne",
    80: "Lette regnbyger",
    81: "Moderate regnbyger",
    82: "Voldsomme regnbyger",
    85: "Lette snebyger",
    86: "Kraftige snebyger",
    95: "Tordenvejr",
    96: "Tordenvejr med let hagl",
    99: "Tordenvejr med kraftig hagl",
  },
  unknown: "Ukendt vejr",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} fra ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} indtil ${at}`;
    return `${o.kind ? WET[o.kind] : "Tørt"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNØ", "NØ", "ØNØ", "Ø", "ØSØ", "SØ", "SSØ", "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV"],
  measures: { feels: "Føles som", wind: "Vind", humidity: "Luftfugtighed" },
  speed: { kmh: "km/t", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "in" },
  credits: {
    weather: "Vejrdata fra Open-Meteo",
    places: "Stednavne © OpenStreetMap contributors",
    cities: "Bysøgning © GeoNames",
  },
};
