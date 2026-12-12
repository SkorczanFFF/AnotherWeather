import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Llovizna", rain: "Lluvia", snow: "Nieve", thunder: "Tormentas" };

// "la 1:00", "las 13:00": only one o'clock is singular.
const theHour = (at: string): string => `${/^0?1\D/.test(at) ? "la" : "las"} ${at}`;

const nextHours = (n: number): string =>
  plural("es", n, { one: "durante la próxima hora", other: `durante las próximas ${n} horas` });

export const es: WeatherText = {
  codes: {
    0: "Despejado",
    1: "Poco nuboso",
    2: "Intervalos nubosos",
    3: "Cubierto",
    45: "Niebla",
    48: "Niebla engelante",
    51: "Llovizna débil",
    53: "Llovizna moderada",
    55: "Llovizna intensa",
    56: "Llovizna engelante débil",
    57: "Llovizna engelante intensa",
    61: "Lluvia débil",
    63: "Lluvia moderada",
    65: "Lluvia fuerte",
    66: "Lluvia engelante débil",
    67: "Lluvia engelante fuerte",
    71: "Nevada débil",
    73: "Nevada moderada",
    75: "Nevada fuerte",
    77: "Granos de nieve",
    80: "Chubascos débiles",
    81: "Chubascos moderados",
    82: "Chubascos torrenciales",
    85: "Chubascos de nieve débiles",
    86: "Chubascos de nieve fuertes",
    95: "Tormenta",
    96: "Tormenta con granizo débil",
    99: "Tormenta con granizo fuerte",
  },
  unknown: "Desconocido",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} a partir de ${theHour(at)}`;
    if (o.change === "stop") return `${WET[o.kind]} hasta ${theHour(at)}`;
    return `${o.kind ? WET[o.kind] : "Seco"} ${nextHours(o.hours)}`;
  },
  cardinals: ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"],
  measures: { feels: "Sensación", wind: "Viento", humidity: "Humedad" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Datos meteorológicos de Open-Meteo",
    places: "Nombres de lugares © OpenStreetMap contributors",
    cities: "Búsqueda de ciudades © GeoNames",
  },
};
