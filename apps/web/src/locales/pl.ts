import { plural } from "@yaw/weather/lang";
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
    useLocation: "Użyj mojej lokalizacji",
    locating: "Ustalanie lokalizacji…",
    search: "Szukaj miasta…",
    searchLabel: "Szukaj miasta",
    searching: "Wyszukiwanie…",
    submit: "Szukaj",
    map: "Wybierz miejsce na mapie",
    units: "Jednostki",
    language: "Język",
  },
  toasts: {
    invalidCity: "Wpisz poprawną nazwę miasta.",
    noGeolocation: "Ta przeglądarka nie obsługuje geolokalizacji.",
    denied: "Brak zgody na lokalizację. Włącz ją w ustawieniach przeglądarki.",
    unavailable: "Lokalizacja jest niedostępna. Spróbuj ponownie.",
    timedOut: "Ustalanie lokalizacji trwało zbyt długo. Spróbuj ponownie.",
    failed: "Nie udało się ustalić lokalizacji.",
  },
  hero: {
    feels: "Odczuwalna",
    high: "Maks.",
    low: "Min.",
  },
  stats: {
    wind: "Wiatr",
    humidity: "Wilgotność",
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
    wind: "Wiatr",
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
};
