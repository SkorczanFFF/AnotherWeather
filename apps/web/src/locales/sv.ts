import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const sv: WebText = {
  loading: {
    first: "Hämtar väder",
    place: (place) => `Läser in ${place}`,
    location: "Läser in din plats",
    units: (symbol) => `Byter till ${symbol}`,
    language: "Byter språk",
    map: "Läser in karta",
  },
  errors: {
    notFound: "Staden hittades inte. Kontrollera namnet och försök igen.",
    unavailable: "Vädertjänsten är tillfälligt otillgänglig.",
    network: "Nätverksfel. Kontrollera anslutningen.",
  },
  navbar: {
    useLocation: "Använd min plats",
    locating: "Hämtar plats…",
    search: "Sök stad…",
    searchLabel: "Sök stad",
    searching: "Söker…",
    submit: "Sök",
    map: "Välj plats på kartan",
    units: "Enheter",
    language: "Språk",
  },
  toasts: {
    invalidCity: "Ange ett giltigt stadsnamn.",
    noGeolocation: "Webbläsaren har inte stöd för geolokalisering.",
    denied: "Platsåtkomst nekades. Tillåt den i webbläsarens inställningar.",
    unavailable: "Platsen är inte tillgänglig. Försök igen.",
    timedOut: "Det tog för lång tid att hämta platsen. Försök igen.",
    failed: "Det gick inte att hämta platsen.",
  },
  hero: {
    feels: "Känns",
    high: "Max",
    low: "Min",
  },
  stats: {
    wind: "Vind",
    humidity: "Luftfuktighet",
    pressure: "Lufttryck",
    uv: "UV-index",
    uvLevels: { low: "låg", moderate: "måttlig", high: "hög", veryHigh: "mkt hög", extreme: "extrem" },
    visibility: "Sikt",
    cloud: "Molnighet",
    precip: "Nederb.",
    dewPoint: "Daggpunkt",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Soluppgång", sunset: "Solnedgång" },
  hourly: {
    title: (hours) => plural("sv", hours, { one: "Kommande timme", other: `Kommande ${hours} timmar` }),
    temperature: "Temperatur",
  },
  weekly: {
    label: (days) => `${days}-dagarsprognos`,
    precip: "Nederb.",
    wind: "Vind",
    uvMax: "UV max",
  },
  footer: {
    updated: (time) => `Open-Meteo · Uppdaterad ${time}`,
    refresh: "Uppdatera vädret",
    source: "Visa källkoden på GitHub",
    coords: (lat, lon) => `Lat ${lat} · Long ${lon}`,
  },
  map: {
    label: "Välj en plats på kartan",
    closePanel: "Stäng kartpanelen",
    title: "Välj plats",
    selected: "Vald",
    hint: "Klicka på kartan för att välja",
    confirm: "Använd den här platsen",
  },
};
