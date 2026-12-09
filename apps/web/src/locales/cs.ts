import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const cs: WebText = {
  loading: {
    first: "Načítání počasí",
    place: (place) => `Načítání: ${place}`,
    location: "Načítání vaší polohy",
    units: (symbol) => `Přepínání na ${symbol}`,
    language: "Přepínání jazyka",
    map: "Načítání mapy",
  },
  errors: {
    notFound: "Město nebylo nalezeno. Zkontrolujte název a zkuste to znovu.",
    unavailable: "Služba počasí je dočasně nedostupná.",
    network: "Chyba sítě. Zkontrolujte připojení.",
  },
  navbar: {
    useLocation: "Použít moji polohu",
    locating: "Zjišťování polohy…",
    search: "Hledat město…",
    searchLabel: "Hledat město",
    searching: "Hledání…",
    submit: "Hledat",
    map: "Vybrat místo na mapě",
    units: "Jednotky",
    language: "Jazyk",
  },
  toasts: {
    invalidCity: "Zadejte platný název města.",
    noGeolocation: "Tento prohlížeč nepodporuje geolokaci.",
    denied: "Přístup k poloze byl zamítnut. Povolte ho v nastavení prohlížeče.",
    unavailable: "Poloha není k dispozici. Zkuste to znovu.",
    timedOut: "Zjišťování polohy trvalo příliš dlouho. Zkuste to znovu.",
    failed: "Polohu se nepodařilo zjistit.",
  },
  hero: {
    feels: "Pocitově",
    high: "Max.",
    low: "Min.",
  },
  stats: {
    wind: "Vítr",
    humidity: "Vlhkost",
    pressure: "Tlak",
    uv: "UV index",
    uvLevels: { low: "nízký", moderate: "střední", high: "vysoký", veryHigh: "velmi vys.", extreme: "extrémní" },
    visibility: "Viditelnost",
    cloud: "Oblačnost",
    precip: "Srážky",
    dewPoint: "Rosný bod",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Východ", sunset: "Západ" },
  hourly: {
    title: (hours) =>
      plural("cs", hours, {
        one: "Příští hodina",
        few: `Příští ${hours} hodiny`,
        many: `Příštích ${hours} hodiny`,
        other: `Příštích ${hours} hodin`,
      }),
    temperature: "Teplota",
  },
  weekly: {
    label: (days) =>
      `Předpověď na ${days} ${plural("cs", days, { one: "den", few: "dny", many: "dne", other: "dní" })}`,
    precip: "Srážky",
    wind: "Vítr",
    uvMax: "UV max.",
  },
  footer: {
    updated: (time) => `Open-Meteo · aktualizováno ${time}`,
    refresh: "Obnovit počasí",
    source: "Zdrojový kód na GitHubu",
    coords: (lat, lon) => `Šířka ${lat} · Délka ${lon}`,
  },
  map: {
    label: "Vyberte místo na mapě",
    closePanel: "Zavřít panel mapy",
    title: "Vybrat místo",
    selected: "Vybráno",
    hint: "Místo vyberete kliknutím na mapu",
    confirm: "Použít toto místo",
  },
};
