import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = {
  drizzle: "Çisenti",
  rain: "Yağmur",
  snow: "Kar",
  thunder: "Gök gürültülü fırtına",
};

// The case suffix follows the time as read aloud: its minutes, or its hour on the hour ("18:00" is "on sekiz").
// Indexed by the last word read: sıfır, bir … dokuz; TENS by on, yirmi, otuz, kırk, elli.
const FROM = ["dan", "den", "den", "ten", "ten", "ten", "dan", "den", "den", "dan"];
const FROM_TENS = ["", "dan", "den", "dan", "tan", "den"];
const TO = ["a", "e", "ye", "e", "e", "e", "ya", "ye", "e", "a"];
const TO_TENS = ["", "a", "ye", "a", "a", "ye"];

const suffixed = (at: string, units: readonly string[], tens: readonly string[]): string => {
  const [, hour, minute] = /(\d+)\D(\d+)/.exec(at) ?? ["", "0", "0"];
  const n = Number(minute) || Number(hour);
  return `${at}'${n % 10 || n === 0 ? units[n % 10] : tens[n / 10]}`;
};

export const tr: WeatherText = {
  codes: {
    0: "Açık",
    1: "Çoğunlukla açık",
    2: "Parçalı bulutlu",
    3: "Kapalı",
    45: "Sis",
    48: "Kırağılı sis",
    51: "Hafif çisenti",
    53: "Orta şiddetli çisenti",
    55: "Yoğun çisenti",
    56: "Hafif dondurucu çisenti",
    57: "Yoğun dondurucu çisenti",
    61: "Hafif yağmur",
    63: "Orta şiddetli yağmur",
    65: "Kuvvetli yağmur",
    66: "Hafif dondurucu yağmur",
    67: "Kuvvetli dondurucu yağmur",
    71: "Hafif kar",
    73: "Orta şiddetli kar",
    75: "Yoğun kar",
    77: "Kar taneleri",
    80: "Hafif sağanak",
    81: "Orta şiddetli sağanak",
    82: "Şiddetli sağanak",
    85: "Hafif kar sağanağı",
    86: "Yoğun kar sağanağı",
    95: "Gök gürültülü fırtına",
    96: "Hafif dolulu gök gürültülü fırtına",
    99: "Kuvvetli dolulu gök gürültülü fırtına",
  },
  unknown: "Bilinmiyor",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} ${suffixed(at, FROM, FROM_TENS)} itibaren`;
    if (o.change === "stop") return `${WET[o.kind]} ${suffixed(at, TO, TO_TENS)} kadar`;
    const rest = o.kind ? `boyunca ${WET[o.kind].toLocaleLowerCase("tr")}` : "yağış yok";
    return `Önümüzdeki ${o.hours} saat ${rest}`;
  },
  cardinals: ["K", "KKD", "KD", "DKD", "D", "DGD", "GD", "GGD", "G", "GGB", "GB", "BGB", "B", "BKB", "KB", "KKB"],
  measures: { feels: "Hissedilen", wind: "Rüzgar", humidity: "Nem" },
  speed: { kmh: "km/sa", ms: "m/sn", mph: "mil/sa" },
  precip: { metric: "mm", imperial: "inç" },
  credits: {
    weather: "Hava durumu verileri: Open-Meteo",
    places: "Yer adları © OpenStreetMap contributors",
    cities: "Şehir arama © GeoNames",
  },
};
