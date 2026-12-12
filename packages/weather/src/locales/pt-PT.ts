import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Chuvisco", rain: "Chuva", snow: "Neve", thunder: "Trovoada" };

// "das 18:00" but "da 1:00": only one o'clock is singular.
const isOne = (at: string): boolean => /^0?1\D/.test(at);

export const ptPT: WeatherText = {
  codes: {
    0: "Céu limpo",
    1: "Pouco nublado",
    2: "Parcialmente nublado",
    3: "Céu encoberto",
    45: "Nevoeiro",
    48: "Nevoeiro com geada",
    51: "Chuvisco fraco",
    53: "Chuvisco moderado",
    55: "Chuvisco intenso",
    56: "Chuvisco gelado fraco",
    57: "Chuvisco gelado intenso",
    61: "Chuva fraca",
    63: "Chuva moderada",
    65: "Chuva forte",
    66: "Chuva gelada fraca",
    67: "Chuva gelada forte",
    71: "Queda de neve fraca",
    73: "Queda de neve moderada",
    75: "Queda de neve forte",
    77: "Grãos de neve",
    80: "Aguaceiros fracos",
    81: "Aguaceiros moderados",
    82: "Aguaceiros muito fortes",
    85: "Aguaceiros de neve fracos",
    86: "Aguaceiros de neve fortes",
    95: "Trovoada",
    96: "Trovoada com granizo fraco",
    99: "Trovoada com granizo forte",
  },
  unknown: "Tempo desconhecido",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} a partir ${isOne(at) ? "da" : "das"} ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} até ${isOne(at) ? "à" : "às"} ${at}`;
    const hours = plural("pt-PT", o.hours, { one: "na próxima hora", other: `nas próximas ${o.hours} horas` });
    return `${o.kind ? WET[o.kind] : "Tempo seco"} ${hours}`;
  },
  cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
  measures: { feels: "Sensação", wind: "Vento", humidity: "Humidade" },
  speed: en.speed,
  precip: { metric: "mm", imperial: "pol" },
  credits: {
    weather: "Dados meteorológicos: Open-Meteo",
    places: "Nomes de locais © OpenStreetMap contributors",
    cities: "Pesquisa de cidades © GeoNames",
  },
};
