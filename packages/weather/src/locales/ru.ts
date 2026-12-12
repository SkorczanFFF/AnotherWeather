import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Морось", rain: "Дождь", snow: "Снег", thunder: "Грозы" };

const nextHours = (n: number): string =>
  n === 1
    ? "в ближайший час"
    : `в ближайшие ${n} ${plural("ru", n, { one: "час", few: "часа", many: "часов", other: "часа" })}`;

export const ru: WeatherText = {
  codes: {
    0: "Ясно",
    1: "Преимущественно ясно",
    2: "Переменная облачность",
    3: "Пасмурно",
    45: "Туман",
    48: "Туман с изморозью",
    51: "Небольшая морось",
    53: "Умеренная морось",
    55: "Сильная морось",
    56: "Небольшая ледяная морось",
    57: "Сильная ледяная морось",
    61: "Небольшой дождь",
    63: "Умеренный дождь",
    65: "Сильный дождь",
    66: "Небольшой ледяной дождь",
    67: "Сильный ледяной дождь",
    71: "Небольшой снег",
    73: "Умеренный снег",
    75: "Сильный снег",
    77: "Снежные зёрна",
    80: "Небольшой ливень",
    81: "Умеренный ливень",
    82: "Сильный ливень",
    85: "Небольшой ливневый снег",
    86: "Сильный ливневый снег",
    95: "Гроза",
    96: "Гроза с небольшим градом",
    99: "Гроза с сильным градом",
  },
  unknown: "Неизвестно",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} с ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} до ${at}`;
    return `${o.kind ? WET[o.kind] : "Без осадков"} ${nextHours(o.hours)}`;
  },
  cardinals: ["С", "ССВ", "СВ", "ВСВ", "В", "ВЮВ", "ЮВ", "ЮЮВ", "Ю", "ЮЮЗ", "ЮЗ", "ЗЮЗ", "З", "ЗСЗ", "СЗ", "ССЗ"],
  measures: { feels: "Ощущается", wind: "Ветер", humidity: "Влажность" },
  speed: { kmh: "км/ч", ms: "м/с", mph: "миль/ч" },
  precip: { metric: "мм", imperial: "дюйм" },
  credits: {
    weather: "Данные о погоде: Open-Meteo",
    places: "Названия мест © OpenStreetMap contributors",
    cities: "Поиск городов © GeoNames",
  },
};
