import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Burniță", rain: "Ploaie", snow: "Ninsoare", thunder: "Furtuni" };

// From 20 on, Romanian puts "de" between the number and the noun: "12 ore", "24 de ore".
const nextHours = (n: number): string =>
  plural("ro", n, {
    one: "în următoarea oră",
    few: `în următoarele ${n} ore`,
    other: `în următoarele ${n} de ore`,
  });

export const ro: WeatherText = {
  codes: {
    0: "Cer senin",
    1: "Predominant senin",
    2: "Parțial noros",
    3: "Cer acoperit",
    45: "Ceață",
    48: "Ceață cu depunere de chiciură",
    51: "Burniță slabă",
    53: "Burniță moderată",
    55: "Burniță densă",
    56: "Burniță slabă care îngheață",
    57: "Burniță densă care îngheață",
    61: "Ploaie slabă",
    63: "Ploaie moderată",
    65: "Ploaie puternică",
    66: "Ploaie slabă care îngheață",
    67: "Ploaie puternică care îngheață",
    71: "Ninsoare slabă",
    73: "Ninsoare moderată",
    75: "Ninsoare puternică",
    77: "Zăpadă grăunțoasă",
    80: "Averse slabe de ploaie",
    81: "Averse moderate de ploaie",
    82: "Averse torențiale de ploaie",
    85: "Averse slabe de ninsoare",
    86: "Averse puternice de ninsoare",
    95: "Furtună",
    96: "Furtună cu grindină slabă",
    99: "Furtună cu grindină puternică",
  },
  unknown: "Vreme necunoscută",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} de la ora ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} până la ora ${at}`;
    return `${o.kind ? WET[o.kind] : "Fără precipitații"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSV", "SV", "VSV", "V", "VNV", "NV", "NNV"],
  measures: { feels: "Resimțită", wind: "Vânt", humidity: "Umiditate" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Date meteo de la Open-Meteo",
    places: "Nume de locuri © OpenStreetMap contributors",
    cities: "Căutarea orașelor © GeoNames",
  },
};
