import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Pioviggine", rain: "Pioggia", snow: "Neve", thunder: "Temporali" };

// "dalle 18:00" but "dall'1:00": one o'clock takes the elided article.
const article = (at: string): string => (/^0?1\D/.test(at) ? `l'${at}` : `le ${at}`);

export const it: WeatherText = {
  codes: {
    0: "Sereno",
    1: "Prevalentemente sereno",
    2: "Parzialmente nuvoloso",
    3: "Coperto",
    45: "Nebbia",
    48: "Nebbia con galaverna",
    51: "Pioviggine leggera",
    53: "Pioviggine moderata",
    55: "Pioviggine intensa",
    56: "Pioviggine gelata leggera",
    57: "Pioviggine gelata intensa",
    61: "Pioggia debole",
    63: "Pioggia moderata",
    65: "Pioggia forte",
    66: "Pioggia gelata debole",
    67: "Pioggia gelata forte",
    71: "Nevicata debole",
    73: "Nevicata moderata",
    75: "Nevicata forte",
    77: "Neve granulosa",
    80: "Rovesci di pioggia deboli",
    81: "Rovesci di pioggia moderati",
    82: "Rovesci di pioggia violenti",
    85: "Rovesci di neve deboli",
    86: "Rovesci di neve forti",
    95: "Temporale",
    96: "Temporale con grandine debole",
    99: "Temporale con grandine forte",
  },
  unknown: "Tempo sconosciuto",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} dal${article(at)}`;
    if (o.change === "stop") return `${WET[o.kind]} fino al${article(at)}`;
    const hours = plural("it", o.hours, { one: "per la prossima ora", other: `per le prossime ${o.hours} ore` });
    return `${o.kind ? WET[o.kind] : "Tempo asciutto"} ${hours}`;
  },
  cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
  measures: { feels: "Percepita", wind: "Vento", humidity: "Umidità" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Dati meteo: Open-Meteo",
    places: "Nomi dei luoghi © OpenStreetMap contributors",
    cities: "Ricerca città © GeoNames",
  },
};
