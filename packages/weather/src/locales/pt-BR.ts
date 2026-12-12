import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Garoa", rain: "Chuva", snow: "Neve", thunder: "Tempestades" };

// "das 18:00" but "da 1:00": midnight and one o'clock are singular.
const article = (at: string): string => (/^0?[01]\D/.test(at) ? "a" : "as");

export const ptBR: WeatherText = {
  codes: {
    0: "Céu limpo",
    1: "Poucas nuvens",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina com geada",
    51: "Garoa fraca",
    53: "Garoa moderada",
    55: "Garoa intensa",
    56: "Garoa congelante fraca",
    57: "Garoa congelante intensa",
    61: "Chuva fraca",
    63: "Chuva moderada",
    65: "Chuva forte",
    66: "Chuva congelante fraca",
    67: "Chuva congelante forte",
    71: "Neve fraca",
    73: "Neve moderada",
    75: "Neve forte",
    77: "Grãos de neve",
    80: "Pancadas de chuva fracas",
    81: "Pancadas de chuva moderadas",
    82: "Pancadas de chuva violentas",
    85: "Pancadas de neve fracas",
    86: "Pancadas de neve fortes",
    95: "Tempestade",
    96: "Tempestade com granizo fraco",
    99: "Tempestade com granizo forte",
  },
  unknown: "Tempo desconhecido",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} a partir d${article(at)} ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} até ${article(at)} ${at}`;
    const hours = plural("pt-BR", o.hours, { one: "na próxima hora", other: `nas próximas ${o.hours} horas` });
    return `${o.kind ? WET[o.kind] : "Tempo seco"} ${hours}`;
  },
  // Brazil writes L (leste) for east.
  cardinals: ["N", "NNE", "NE", "ENE", "L", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
  measures: { feels: "Sensação", wind: "Vento", humidity: "Umidade" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "pol" },
  credits: {
    weather: "Dados meteorológicos: Open-Meteo",
    places: "Nomes de lugares © OpenStreetMap contributors",
    cities: "Busca de cidades © GeoNames",
  },
};
