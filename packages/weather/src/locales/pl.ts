import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Mżawka", rain: "Deszcz", snow: "Śnieg", thunder: "Burze" };

const nextHours = (n: number): string =>
  n === 1
    ? "przez najbliższą godzinę"
    : `przez najbliższe ${n} ${plural("pl", n, { few: "godziny", many: "godzin", other: "godziny" })}`;

export const pl: WeatherText = {
  codes: {
    0: "Bezchmurnie",
    1: "Przeważnie bezchmurnie",
    2: "Częściowe zachmurzenie",
    3: "Pochmurno",
    45: "Mgła",
    48: "Mgła osadzająca szadź",
    51: "Lekka mżawka",
    53: "Umiarkowana mżawka",
    55: "Gęsta mżawka",
    56: "Lekka marznąca mżawka",
    57: "Gęsta marznąca mżawka",
    61: "Słaby deszcz",
    63: "Umiarkowany deszcz",
    65: "Silny deszcz",
    66: "Słaby marznący deszcz",
    67: "Silny marznący deszcz",
    71: "Słabe opady śniegu",
    73: "Umiarkowane opady śniegu",
    75: "Silne opady śniegu",
    77: "Śnieg ziarnisty",
    80: "Słabe przelotne opady deszczu",
    81: "Umiarkowane przelotne opady deszczu",
    82: "Gwałtowne ulewy",
    85: "Słabe przelotne opady śniegu",
    86: "Silne przelotne opady śniegu",
    95: "Burza",
    96: "Burza ze słabym gradem",
    99: "Burza z silnym gradem",
  },
  unknown: "Nieznana pogoda",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} od ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} do ${at}`;
    return `${o.kind ? WET[o.kind] : "Bez opadów"} ${nextHours(o.hours)}`;
  },
  // Polish forecasts use the international letters.
  cardinals: en.cardinals,
  measures: { feels: "Odczuwalna", wind: "Wiatr", humidity: "Wilgotność" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Dane pogodowe: Open-Meteo",
    places: "Nazwy miejsc © OpenStreetMap contributors",
    cities: "Wyszukiwanie miast © GeoNames",
  },
};
