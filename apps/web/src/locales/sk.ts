import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const sk: WebText = {
  loading: {
    first: "Načítava sa počasie",
    place: (place) => `Načítava sa: ${place}`,
    location: "Načítava sa vaša poloha",
    units: (symbol) => `Prepína sa na ${symbol}`,
    language: "Prepína sa jazyk",
    map: "Načítava sa mapa",
  },
  errors: {
    notFound: "Mesto sa nenašlo. Skontrolujte názov a skúste to znova.",
    unavailable: "Služba počasia je dočasne nedostupná.",
    network: "Chyba siete. Skontrolujte pripojenie.",
  },
  navbar: {
    useLocation: "Použiť moju polohu",
    locating: "Zisťuje sa poloha…",
    search: "Hľadať mesto…",
    searchLabel: "Hľadať mesto",
    searching: "Hľadá sa…",
    submit: "Hľadať",
    map: "Vybrať miesto na mape",
    units: "Jednotky",
    language: "Jazyk",
  },
  toasts: {
    invalidCity: "Zadajte platný názov mesta.",
    noGeolocation: "Tento prehliadač nepodporuje geolokáciu.",
    denied: "Prístup k polohe bol zamietnutý. Povoľte ho v nastaveniach prehliadača.",
    unavailable: "Poloha nie je k dispozícii. Skúste to znova.",
    timedOut: "Zisťovanie polohy trvalo príliš dlho. Skúste to znova.",
    failed: "Polohu sa nepodarilo zistiť.",
  },
  hero: {
    feels: "Pocitovo",
    high: "Max.",
    low: "Min.",
  },
  stats: {
    wind: "Vietor",
    humidity: "Vlhkosť",
    pressure: "Tlak",
    uv: "UV index",
    uvLevels: { low: "nízky", moderate: "stredný", high: "vysoký", veryHigh: "veľmi vys.", extreme: "extrémny" },
    visibility: "Viditeľnosť",
    cloud: "Oblačnosť",
    precip: "Zrážky",
    dewPoint: "Rosný bod",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Východ", sunset: "Západ" },
  hourly: {
    title: (hours) =>
      plural("sk", hours, {
        one: "Najbližšia hodina",
        few: `Najbližšie ${hours} hodiny`,
        many: `Najbližších ${hours} hodiny`,
        other: `Najbližších ${hours} hodín`,
      }),
    temperature: "Teplota",
  },
  weekly: {
    label: (days) =>
      `Predpoveď na ${days} ${plural("sk", days, { one: "deň", few: "dni", many: "dňa", other: "dní" })}`,
    precip: "Zrážky",
    wind: "Vietor",
    uvMax: "UV max.",
  },
  footer: {
    updated: (time) => `Open-Meteo · aktualizované ${time}`,
    refresh: "Obnoviť počasie",
    source: "Zdrojový kód na GitHube",
    coords: (lat, lon) => `Šírka ${lat} · Dĺžka ${lon}`,
  },
  map: {
    label: "Vyberte miesto na mape",
    closePanel: "Zavrieť panel mapy",
    title: "Vybrať miesto",
    selected: "Vybrané",
    hint: "Miesto vyberiete kliknutím na mapu",
    confirm: "Použiť toto miesto",
  },
};
