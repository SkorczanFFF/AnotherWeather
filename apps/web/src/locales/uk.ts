import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const uk: WebText = {
  loading: {
    first: "Завантаження погоди",
    place: (place) => `Завантаження: ${place}`,
    location: "Завантаження місцезнаходження",
    units: (symbol) => `Перемикання на ${symbol}`,
    language: "Зміна мови",
    map: "Завантаження карти",
  },
  errors: {
    notFound: "Місто не знайдено. Перевірте назву й повторіть спробу.",
    unavailable: "Сервіс погоди тимчасово недоступний.",
    network: "Помилка мережі. Перевірте з’єднання з інтернетом.",
  },
  navbar: {
    useLocation: "Використати моє місцезнаходження",
    locating: "Визначення місцезнаходження…",
    search: "Знайти місто…",
    searchLabel: "Знайти місто",
    searching: "Пошук…",
    submit: "Знайти",
    map: "Вибрати місце на карті",
    units: "Одиниці",
    language: "Мова",
  },
  toasts: {
    invalidCity: "Введіть правильну назву міста.",
    noGeolocation: "Цей браузер не підтримує геолокацію.",
    denied: "Доступ до місцезнаходження заборонено. Дозвольте його в налаштуваннях браузера.",
    unavailable: "Місцезнаходження недоступне. Повторіть спробу.",
    timedOut: "Час очікування місцезнаходження минув. Повторіть спробу.",
    failed: "Не вдалося визначити місцезнаходження.",
  },
  hero: {
    feels: "Відчувається",
    high: "Макс.",
    low: "Мін.",
  },
  stats: {
    wind: "Вітер",
    humidity: "Вологість",
    pressure: "Тиск",
    uv: "УФ-індекс",
    uvLevels: { low: "низький", moderate: "помірний", high: "високий", veryHigh: "дуже високий", extreme: "екстрем." },
    visibility: "Видимість",
    cloud: "Хмарність",
    precip: "Опади",
    dewPoint: "Точка роси",
  },
  units: { hPa: "гПа", km: "км" },
  sun: { sunrise: "Схід", sunset: "Захід" },
  hourly: {
    title: (hours) =>
      plural("uk", hours, {
        one: `Найближча ${hours} година`,
        few: `Найближчі ${hours} години`,
        many: `Найближчі ${hours} годин`,
        other: `Найближчі ${hours} години`,
      }),
    temperature: "Температура",
  },
  weekly: {
    label: (days) =>
      `Прогноз на ${days} ${plural("uk", days, { one: "день", few: "дні", many: "днів", other: "дня" })}`,
    precip: "Опади",
    wind: "Вітер",
    uvMax: "УФ макс.",
  },
  footer: {
    updated: (time) => `Open-Meteo · оновлено: ${time}`,
    refresh: "Оновити погоду",
    source: "Вихідний код на GitHub",
    coords: (lat, lon) => `Шир. ${lat} · Довг. ${lon}`,
  },
  map: {
    label: "Виберіть місце на карті",
    closePanel: "Закрити панель карти",
    title: "Вибір місця",
    selected: "Вибрано",
    hint: "Натисніть на карту, щоб вибрати місце",
    confirm: "Використати це місце",
  },
};
