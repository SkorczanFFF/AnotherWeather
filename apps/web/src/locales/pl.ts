import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const pl: WebText = {
  loading: {
    first: "Pobieranie pogody",
    place: (place) => `Wczytywanie: ${place}`,
    location: "Wczytywanie lokalizacji",
    units: (symbol) => `Przełączanie na ${symbol}`,
    language: "Zmiana języka",
    map: "Wczytywanie mapy",
  },
  errors: {
    notFound: "Nie znaleziono miasta. Sprawdź nazwę i spróbuj ponownie.",
    unavailable: "Serwis pogodowy jest chwilowo niedostępny.",
    network: "Błąd sieci. Sprawdź połączenie.",
  },
  navbar: {
    search: "Szukaj miasta…",
    searchLabel: "Szukaj miasta",
    searching: "Wyszukiwanie…",
    submit: "Szukaj",
    clear: "Wyczyść",
    map: "Wybierz miejsce na mapie",
    tab: "Rozszerzenie: niebo w nowej karcie",
  },
  toasts: {
    invalidCity: "Wpisz poprawną nazwę miasta.",
  },
  hero: {
    high: "Maks.",
    low: "Min.",
  },
  stats: {
    pressure: "Ciśnienie",
    uv: "Indeks UV",
    uvLevels: { low: "niski", moderate: "umiark.", high: "wysoki", veryHigh: "b. wysoki", extreme: "ekstremalny" },
    visibility: "Widoczność",
    cloud: "Zachmurzenie",
    precip: "Opady",
    dewPoint: "Punkt rosy",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Wschód", sunset: "Zachód" },
  hourly: {
    title: (hours) =>
      `Najbliższe ${hours} ${plural("pl", hours, { one: "godzina", few: "godziny", many: "godzin", other: "godziny" })}`,
    temperature: "Temperatura",
  },
  weekly: {
    label: (days) => `Prognoza na ${days} ${plural("pl", days, { one: "dzień", other: "dni" })}`,
    precip: "Opady",
    uvMax: "UV maks.",
  },
  footer: {
    updated: (time) => `Open-Meteo · zaktualizowano ${time}`,
    refresh: "Odśwież pogodę",
    source: "Kod źródłowy na GitHubie",
    coords: (lat, lon) => `Szer. ${lat} · Dł. ${lon}`,
  },
  map: {
    label: "Wybierz miejsce na mapie",
    closePanel: "Zamknij panel mapy",
    title: "Wybierz miejsce",
    selected: "Wybrane",
    hint: "Kliknij na mapie, żeby wybrać",
    confirm: "Użyj tego miejsca",
  },
  settings: {
    glassHint: "Ile nieba prześwituje przez karty i panele.",
    qualityHint: "Auto obniża ją, gdy spada płynność.",
  },
};
