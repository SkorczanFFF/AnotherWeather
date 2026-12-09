import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const ru: WebText = {
  loading: {
    first: "Загрузка погоды",
    place: (place) => `Загрузка: ${place}`,
    location: "Загрузка местоположения",
    units: (symbol) => `Переключение на ${symbol}`,
    language: "Смена языка",
    map: "Загрузка карты",
  },
  errors: {
    notFound: "Город не найден. Проверьте название и повторите попытку.",
    unavailable: "Сервис погоды временно недоступен.",
    network: "Ошибка сети. Проверьте подключение к интернету.",
  },
  navbar: {
    useLocation: "Использовать моё местоположение",
    locating: "Определение местоположения…",
    search: "Найти город…",
    searchLabel: "Найти город",
    searching: "Поиск…",
    submit: "Найти",
    map: "Выбрать место на карте",
    units: "Единицы",
    language: "Язык",
  },
  toasts: {
    invalidCity: "Введите правильное название города.",
    noGeolocation: "Этот браузер не поддерживает геолокацию.",
    denied: "Доступ к местоположению запрещён. Разрешите его в настройках браузера.",
    unavailable: "Местоположение недоступно. Повторите попытку.",
    timedOut: "Время ожидания местоположения истекло. Повторите попытку.",
    failed: "Не удалось определить местоположение.",
  },
  hero: {
    feels: "Ощущается",
    high: "Макс.",
    low: "Мин.",
  },
  stats: {
    wind: "Ветер",
    humidity: "Влажность",
    pressure: "Давление",
    uv: "УФ-индекс",
    uvLevels: { low: "низкий", moderate: "умер.", high: "высокий", veryHigh: "оч. высокий", extreme: "экстрем." },
    visibility: "Видимость",
    cloud: "Облачность",
    precip: "Осадки",
    dewPoint: "Точка росы",
  },
  units: { hPa: "гПа", km: "км" },
  sun: { sunrise: "Восход", sunset: "Закат" },
  hourly: {
    title: (hours) =>
      plural("ru", hours, {
        one: `Ближайший ${hours} час`,
        few: `Ближайшие ${hours} часа`,
        many: `Ближайшие ${hours} часов`,
        other: `Ближайшие ${hours} часа`,
      }),
    temperature: "Температура",
  },
  weekly: {
    label: (days) =>
      `Прогноз на ${days} ${plural("ru", days, { one: "день", few: "дня", many: "дней", other: "дня" })}`,
    precip: "Осадки",
    wind: "Ветер",
    uvMax: "УФ макс.",
  },
  footer: {
    updated: (time) => `Open-Meteo · обновлено: ${time}`,
    refresh: "Обновить погоду",
    source: "Исходный код на GitHub",
    coords: (lat, lon) => `Шир. ${lat} · Долг. ${lon}`,
  },
  map: {
    label: "Выберите место на карте",
    closePanel: "Закрыть панель карты",
    title: "Выбор места",
    selected: "Выбрано",
    hint: "Нажмите на карту, чтобы выбрать место",
    confirm: "Использовать это место",
  },
};
