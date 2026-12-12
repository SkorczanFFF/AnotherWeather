import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = {
  drizzle: "Tihkusadetta",
  rain: "Sadetta",
  snow: "Lumisadetta",
  thunder: "Ukkosta",
};

const nextHours = (n: number): string => plural("fi", n, { one: "seuraavan tunnin", other: `seuraavat ${n} tuntia` });

export const fi: WeatherText = {
  codes: {
    0: "Selkeää",
    1: "Melko selkeää",
    2: "Puolipilvistä",
    3: "Pilvistä",
    45: "Sumua",
    48: "Jäätävää sumua",
    51: "Heikkoa tihkusadetta",
    53: "Kohtalaista tihkusadetta",
    55: "Runsasta tihkusadetta",
    56: "Heikkoa jäätävää tihkusadetta",
    57: "Runsasta jäätävää tihkusadetta",
    61: "Heikkoa vesisadetta",
    63: "Kohtalaista vesisadetta",
    65: "Voimakasta vesisadetta",
    66: "Heikkoa jäätävää sadetta",
    67: "Voimakasta jäätävää sadetta",
    71: "Heikkoa lumisadetta",
    73: "Kohtalaista lumisadetta",
    75: "Sakeaa lumisadetta",
    77: "Lumijyväsiä",
    80: "Heikkoja sadekuuroja",
    81: "Kohtalaisia sadekuuroja",
    82: "Rankkoja sadekuuroja",
    85: "Heikkoja lumikuuroja",
    86: "Sakeita lumikuuroja",
    95: "Ukkosta",
    96: "Ukkosta ja heikkoa raesadetta",
    99: "Ukkosta ja voimakasta raesadetta",
  },
  unknown: "Tuntematon sää",
  // "klo … alkaen / asti" keeps a case suffix off the formatted time.
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} klo ${at} alkaen`;
    if (o.change === "stop") return `${WET[o.kind]} klo ${at} asti`;
    return `${o.kind ? WET[o.kind] : "Poutaa"} ${nextHours(o.hours)}`;
  },
  // Finnish forecasts name eight points.
  cardinals: ["P", "KO", "I", "KA", "E", "LO", "L", "LU"],
  measures: { feels: "Tuntuu", wind: "Tuuli", humidity: "Kosteus" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "in" },
  credits: {
    weather: "Säätiedot: Open-Meteo",
    places: "Paikannimet © OpenStreetMap contributors",
    cities: "Kaupunkihaku © GeoNames",
  },
};
