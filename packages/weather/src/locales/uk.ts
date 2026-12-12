import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Мряка", rain: "Дощ", snow: "Сніг", thunder: "Грози" };

const nextHours = (n: number): string =>
  n === 1
    ? "у найближчу годину"
    : `у найближчі ${n} ${plural("uk", n, { one: "година", few: "години", many: "годин", other: "години" })}`;

export const uk: WeatherText = {
  codes: {
    0: "Ясно",
    1: "Переважно ясно",
    2: "Мінлива хмарність",
    3: "Похмуро",
    45: "Туман",
    48: "Туман із памороззю",
    51: "Невелика мряка",
    53: "Помірна мряка",
    55: "Сильна мряка",
    56: "Невелика крижана мряка",
    57: "Сильна крижана мряка",
    61: "Невеликий дощ",
    63: "Помірний дощ",
    65: "Сильний дощ",
    66: "Невеликий крижаний дощ",
    67: "Сильний крижаний дощ",
    71: "Невеликий сніг",
    73: "Помірний сніг",
    75: "Сильний сніг",
    77: "Снігові зерна",
    80: "Невелика злива",
    81: "Помірна злива",
    82: "Сильна злива",
    85: "Невеликий зливовий сніг",
    86: "Сильний зливовий сніг",
    95: "Гроза",
    96: "Гроза з невеликим градом",
    99: "Гроза з сильним градом",
  },
  unknown: "Невідомо",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} з ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} до ${at}`;
    return `${o.kind ? WET[o.kind] : "Без опадів"} ${nextHours(o.hours)}`;
  },
  // Ukrainian forecasts name eight points.
  cardinals: ["Пн", "Пн-Сх", "Сх", "Пд-Сх", "Пд", "Пд-Зх", "Зх", "Пн-Зх"],
  measures: { feels: "Відчувається", wind: "Вітер", humidity: "Вологість" },
  speed: { kmh: "км/год", ms: "м/с", mph: "миль/год" },
  precip: { metric: "мм", imperial: "дюйм" },
  credits: {
    weather: "Дані про погоду: Open-Meteo",
    places: "Назви місць © OpenStreetMap contributors",
    cities: "Пошук міст © GeoNames",
  },
};
