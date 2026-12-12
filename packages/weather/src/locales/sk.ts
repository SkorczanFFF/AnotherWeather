import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Mrholenie", rain: "Dážď", snow: "Sneženie", thunder: "Búrky" };

const nextHours = (n: number): string => (n === 1 ? "v najbližšej hodine" : `v najbližších ${n} hodinách`);

export const sk: WeatherText = {
  codes: {
    0: "Jasno",
    1: "Prevažne jasno",
    2: "Polojasno",
    3: "Zamračené",
    45: "Hmla",
    48: "Hmla s námrazou",
    51: "Slabé mrholenie",
    53: "Mierne mrholenie",
    55: "Husté mrholenie",
    56: "Slabé mrznúce mrholenie",
    57: "Husté mrznúce mrholenie",
    61: "Slabý dážď",
    63: "Mierny dážď",
    65: "Silný dážď",
    66: "Slabý mrznúci dážď",
    67: "Silný mrznúci dážď",
    71: "Slabé sneženie",
    73: "Mierne sneženie",
    75: "Silné sneženie",
    77: "Snehové zrná",
    80: "Slabé dažďové prehánky",
    81: "Mierne dažďové prehánky",
    82: "Prudké dažďové prehánky",
    85: "Slabé snehové prehánky",
    86: "Silné snehové prehánky",
    95: "Búrka",
    96: "Búrka so slabým krupobitím",
    99: "Búrka so silným krupobitím",
  },
  unknown: "Neznáme počasie",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} od ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} do ${at}`;
    return `${o.kind ? WET[o.kind] : "Bez zrážok"} ${nextHours(o.hours)}`;
  },
  cardinals: ["S", "SSV", "SV", "VSV", "V", "VJV", "JV", "JJV", "J", "JJZ", "JZ", "ZJZ", "Z", "ZSZ", "SZ", "SSZ"],
  measures: { feels: "Pocitovo", wind: "Vietor", humidity: "Vlhkosť" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Údaje o počasí: Open-Meteo",
    places: "Názvy miest © OpenStreetMap contributors",
    cities: "Hľadanie miest © GeoNames",
  },
};
