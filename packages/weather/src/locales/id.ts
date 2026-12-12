import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Gerimis", rain: "Hujan", snow: "Salju", thunder: "Badai petir" };

export const id: WeatherText = {
  codes: {
    0: "Cerah",
    1: "Cerah berawan",
    2: "Berawan",
    3: "Berawan tebal",
    45: "Kabut",
    48: "Kabut beku",
    51: "Gerimis ringan",
    53: "Gerimis sedang",
    55: "Gerimis lebat",
    56: "Gerimis beku ringan",
    57: "Gerimis beku lebat",
    61: "Hujan ringan",
    63: "Hujan sedang",
    65: "Hujan lebat",
    66: "Hujan beku ringan",
    67: "Hujan beku lebat",
    71: "Salju ringan",
    73: "Salju sedang",
    75: "Salju lebat",
    77: "Butiran salju",
    80: "Hujan ringan sesaat",
    81: "Hujan sedang sesaat",
    82: "Hujan sangat lebat sesaat",
    85: "Salju ringan sesaat",
    86: "Salju lebat sesaat",
    95: "Badai petir",
    96: "Badai petir dengan hujan es ringan",
    99: "Badai petir dengan hujan es lebat",
  },
  unknown: "Tidak diketahui",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} mulai ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} hingga ${at}`;
    return `${o.kind ? WET[o.kind] : "Tidak ada hujan"} selama ${o.hours} jam ke depan`;
  },
  // Indonesian forecasts name eight points.
  cardinals: ["U", "TL", "T", "TG", "S", "BD", "B", "BL"],
  measures: { feels: "Terasa", wind: "Angin", humidity: "Kelembapan" },
  speed: { kmh: "km/j", ms: "m/d", mph: "mph" },
  precip: en.precip,
  credits: {
    weather: "Data cuaca dari Open-Meteo",
    places: "Nama tempat © OpenStreetMap contributors",
    cities: "Pencarian kota © GeoNames",
  },
};
