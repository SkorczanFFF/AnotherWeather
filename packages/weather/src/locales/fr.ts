import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Bruine", rain: "Pluie", snow: "Neige", thunder: "Orages" };

export const fr: WeatherText = {
  codes: {
    0: "Ciel dégagé",
    1: "Plutôt dégagé",
    2: "Partiellement nuageux",
    3: "Couvert",
    45: "Brouillard",
    48: "Brouillard givrant",
    51: "Bruine légère",
    53: "Bruine modérée",
    55: "Bruine dense",
    56: "Bruine verglaçante légère",
    57: "Bruine verglaçante dense",
    61: "Pluie faible",
    63: "Pluie modérée",
    65: "Pluie forte",
    66: "Pluie verglaçante faible",
    67: "Pluie verglaçante forte",
    71: "Faibles chutes de neige",
    73: "Chutes de neige modérées",
    75: "Fortes chutes de neige",
    77: "Neige en grains",
    80: "Faibles averses de pluie",
    81: "Averses de pluie modérées",
    82: "Violentes averses de pluie",
    85: "Faibles averses de neige",
    86: "Fortes averses de neige",
    95: "Orage",
    96: "Orage avec grêle faible",
    99: "Orage avec forte grêle",
  },
  unknown: "Temps inconnu",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} à partir de ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} jusqu’à ${at}`;
    const hours = plural("fr", o.hours, {
      one: "pendant la prochaine heure",
      other: `pendant les ${o.hours} prochaines heures`,
    });
    return `${o.kind ? WET[o.kind] : "Temps sec"} ${hours}`;
  },
  cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
  measures: { feels: "Ressenti", wind: "Vent", humidity: "Humidité" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mi/h" },
  precip: { metric: "mm", imperial: "po" },
  credits: {
    weather: "Données météo : Open-Meteo",
    places: "Noms de lieux © OpenStreetMap contributors",
    cities: "Recherche de villes © GeoNames",
  },
};
