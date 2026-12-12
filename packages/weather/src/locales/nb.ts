import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Duskregn", rain: "Regn", snow: "Snø", thunder: "Tordenvær" };

const nextHours = (n: number): string => plural("nb", n, { one: "den neste timen", other: `de neste ${n} timene` });

export const nb: WeatherText = {
  codes: {
    0: "Klarvær",
    1: "Lettskyet",
    2: "Delvis skyet",
    3: "Overskyet",
    45: "Tåke",
    48: "Tåke med rimfrost",
    51: "Lett duskregn",
    53: "Moderat duskregn",
    55: "Tett duskregn",
    56: "Lett underkjølt duskregn",
    57: "Tett underkjølt duskregn",
    61: "Lett regn",
    63: "Moderat regn",
    65: "Kraftig regn",
    66: "Lett underkjølt regn",
    67: "Kraftig underkjølt regn",
    71: "Lett snøfall",
    73: "Moderat snøfall",
    75: "Kraftig snøfall",
    77: "Kornsnø",
    80: "Lette regnbyger",
    81: "Moderate regnbyger",
    82: "Svært kraftige regnbyger",
    85: "Lette snøbyger",
    86: "Kraftige snøbyger",
    95: "Tordenvær",
    96: "Tordenvær med lett hagl",
    99: "Tordenvær med kraftig hagl",
  },
  unknown: "Ukjent vær",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} fra ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} til ${at}`;
    return `${o.kind ? WET[o.kind] : "Opphold"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNØ", "NØ", "ØNØ", "Ø", "ØSØ", "SØ", "SSØ", "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV"],
  measures: { feels: "Føles", wind: "Vind", humidity: "Luftfuktighet" },
  speed: { kmh: "km/t", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "in" },
  credits: {
    weather: "Værdata fra Open-Meteo",
    places: "Stedsnavn © OpenStreetMap contributors",
    cities: "Bysøk © GeoNames",
  },
};
