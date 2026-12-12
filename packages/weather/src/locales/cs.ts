import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Mrholení", rain: "Déšť", snow: "Sněžení", thunder: "Bouřky" };

const nextHours = (n: number): string => (n === 1 ? "v příští hodině" : `v příštích ${n} hodinách`);

export const cs: WeatherText = {
  codes: {
    0: "Jasno",
    1: "Převážně jasno",
    2: "Polojasno",
    3: "Zataženo",
    45: "Mlha",
    48: "Mlha s námrazou",
    51: "Slabé mrholení",
    53: "Mírné mrholení",
    55: "Husté mrholení",
    56: "Slabé mrznoucí mrholení",
    57: "Husté mrznoucí mrholení",
    61: "Slabý déšť",
    63: "Mírný déšť",
    65: "Silný déšť",
    66: "Slabý mrznoucí déšť",
    67: "Silný mrznoucí déšť",
    71: "Slabé sněžení",
    73: "Mírné sněžení",
    75: "Silné sněžení",
    77: "Sněhová zrna",
    80: "Slabé dešťové přeháňky",
    81: "Mírné dešťové přeháňky",
    82: "Prudké dešťové přeháňky",
    85: "Slabé sněhové přeháňky",
    86: "Silné sněhové přeháňky",
    95: "Bouřka",
    96: "Bouřka se slabým krupobitím",
    99: "Bouřka se silným krupobitím",
  },
  unknown: "Neznámé počasí",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} od ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} do ${at}`;
    return `${o.kind ? WET[o.kind] : "Bez srážek"} ${nextHours(o.hours)}`;
  },
  cardinals: ["S", "SSV", "SV", "VSV", "V", "VJV", "JV", "JJV", "J", "JJZ", "JZ", "ZJZ", "Z", "ZSZ", "SZ", "SSZ"],
  measures: { feels: "Pocitově", wind: "Vítr", humidity: "Vlhkost" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Data o počasí: Open-Meteo",
    places: "Názvy míst © OpenStreetMap contributors",
    cities: "Hledání měst © GeoNames",
  },
};
