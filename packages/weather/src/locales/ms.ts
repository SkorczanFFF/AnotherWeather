import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Hujan renyai", rain: "Hujan", snow: "Salji", thunder: "Ribut petir" };

export const ms: WeatherText = {
  codes: {
    0: "Cerah",
    1: "Kebanyakannya cerah",
    2: "Sebahagiannya berawan",
    3: "Mendung",
    45: "Kabus",
    48: "Kabus beku",
    51: "Hujan renyai ringan",
    53: "Hujan renyai sederhana",
    55: "Hujan renyai lebat",
    56: "Hujan renyai beku ringan",
    57: "Hujan renyai beku lebat",
    61: "Hujan ringan",
    63: "Hujan sederhana",
    65: "Hujan lebat",
    66: "Hujan beku ringan",
    67: "Hujan beku lebat",
    71: "Salji ringan",
    73: "Salji sederhana",
    75: "Salji lebat",
    77: "Butiran salji",
    80: "Hujan ringan sekejap",
    81: "Hujan sederhana sekejap",
    82: "Hujan sangat lebat sekejap",
    85: "Salji ringan sekejap",
    86: "Salji lebat sekejap",
    95: "Ribut petir",
    96: "Ribut petir dengan hujan batu ringan",
    99: "Ribut petir dengan hujan batu lebat",
  },
  unknown: "Tidak diketahui",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} mulai ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} hingga ${at}`;
    return `${o.kind ? WET[o.kind] : "Tiada hujan"} untuk ${o.hours} jam akan datang`;
  },
  // Malay forecasts name eight points.
  cardinals: ["U", "TL", "T", "TG", "S", "BD", "B", "BL"],
  measures: { feels: "Terasa", wind: "Angin", humidity: "Kelembapan" },
  // A second is "saat": metres per second stay m/s.
  speed: { kmh: "km/j", ms: "m/s", mph: "mph" },
  precip: en.precip,
  credits: {
    weather: "Data cuaca oleh Open-Meteo",
    places: "Nama tempat © OpenStreetMap contributors",
    cities: "Carian bandar © GeoNames",
  },
};
