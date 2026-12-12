import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Duggregn", rain: "Regn", snow: "Snö", thunder: "Åska" };

const nextHours = (n: number): string =>
  plural("sv", n, { one: "den närmaste timmen", other: `de närmaste ${n} timmarna` });

export const sv: WeatherText = {
  codes: {
    0: "Klart",
    1: "Mestadels klart",
    2: "Halvklart",
    3: "Mulet",
    45: "Dimma",
    48: "Dimma med rimfrost",
    51: "Lätt duggregn",
    53: "Måttligt duggregn",
    55: "Tätt duggregn",
    56: "Lätt underkylt duggregn",
    57: "Tätt underkylt duggregn",
    61: "Lätt regn",
    63: "Måttligt regn",
    65: "Kraftigt regn",
    66: "Lätt underkylt regn",
    67: "Kraftigt underkylt regn",
    71: "Lätt snöfall",
    73: "Måttligt snöfall",
    75: "Kraftigt snöfall",
    77: "Kornsnö",
    80: "Lätta regnskurar",
    81: "Måttliga regnskurar",
    82: "Mycket kraftiga regnskurar",
    85: "Lätta snöbyar",
    86: "Kraftiga snöbyar",
    95: "Åska",
    96: "Åska med lätt hagel",
    99: "Åska med kraftigt hagel",
  },
  unknown: "Okänt väder",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} från ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} fram till ${at}`;
    return `${o.kind ? WET[o.kind] : "Uppehåll"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNO", "NO", "ONO", "O", "OSO", "SO", "SSO", "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV"],
  measures: { feels: "Känns", wind: "Vind", humidity: "Luftfuktighet" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "tum" },
  credits: {
    weather: "Väderdata från Open-Meteo",
    places: "Ortnamn © OpenStreetMap contributors",
    cities: "Stadssökning © GeoNames",
  },
};
