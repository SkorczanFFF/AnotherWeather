import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Szitálás", rain: "Eső", snow: "Havazás", thunder: "Zivatar" };

const nextHours = (n: number): string => (n === 1 ? "a következő órában" : `a következő ${n} órában`);

export const hu: WeatherText = {
  codes: {
    0: "Derült ég",
    1: "Túlnyomóan derült",
    2: "Részben felhős",
    3: "Borult",
    45: "Köd",
    48: "Zúzmarás köd",
    51: "Gyenge szitálás",
    53: "Mérsékelt szitálás",
    55: "Sűrű szitálás",
    56: "Gyenge ónos szitálás",
    57: "Sűrű ónos szitálás",
    61: "Gyenge eső",
    63: "Mérsékelt eső",
    65: "Erős eső",
    66: "Gyenge ónos eső",
    67: "Erős ónos eső",
    71: "Gyenge havazás",
    73: "Mérsékelt havazás",
    75: "Erős havazás",
    77: "Szemcsés hó",
    80: "Gyenge zápor",
    81: "Mérsékelt zápor",
    82: "Heves zápor",
    85: "Gyenge hózápor",
    86: "Erős hózápor",
    95: "Zivatar",
    96: "Zivatar gyenge jégesővel",
    99: "Zivatar erős jégesővel",
  },
  unknown: "Ismeretlen időjárás",
  // The case ending goes on "óra", not on the formatted time, whose ending would depend on how it is read.
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} ${at} órától`;
    if (o.change === "stop") return `${WET[o.kind]} ${at} óráig`;
    return `${o.kind ? WET[o.kind] : "Száraz idő"} ${nextHours(o.hours)}`;
  },
  cardinals: [
    "É",
    "ÉÉK",
    "ÉK",
    "KÉK",
    "K",
    "KDK",
    "DK",
    "DDK",
    "D",
    "DDNy",
    "DNy",
    "NyDNy",
    "Ny",
    "NyÉNy",
    "ÉNy",
    "ÉÉNy",
  ],
  measures: { feels: "Hőérzet", wind: "Szél", humidity: "Páratartalom" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Időjárásadatok: Open-Meteo",
    places: "Helynevek © OpenStreetMap contributors",
    cities: "Városkeresés © GeoNames",
  },
};
