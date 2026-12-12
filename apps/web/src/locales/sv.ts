import { plural } from "@aw/weather/lang";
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
    search: "Sök stad…",
    searchLabel: "Sök stad",
    searching: "Söker…",
    submit: "Sök",
    clear: "Rensa",
    map: "Välj plats på kartan",
  },
  toasts: {
    invalidCity: "Ange ett giltigt stadsnamn.",
  },
  hero: {
    high: "Max",
    low: "Min",
  },
  stats: {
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
  settings: {
    languageAuto: "Samma som webbläsaren",
    glassHint: "Hur mycket himmel som syns genom korten och panelerna.",
    qualityHint: "Auto sänker kvaliteten när bildfrekvensen sjunker.",
  },
};
