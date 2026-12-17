import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const da: WebText = {
  loading: {
    first: "Henter vejret",
    place: (place) => `Indlæser ${place}`,
    location: "Indlæser din placering",
    units: (symbol) => `Skifter til ${symbol}`,
    language: "Skifter sprog",
    map: "Indlæser kort",
  },
  errors: {
    notFound: "Byen blev ikke fundet. Tjek navnet, og prøv igen.",
    unavailable: "Vejrtjenesten er midlertidigt utilgængelig.",
    network: "Netværksfejl. Tjek din forbindelse.",
  },
  navbar: {
    search: "Søg efter by…",
    searchLabel: "Søg efter by",
    searching: "Søger…",
    submit: "Søg",
    clear: "Ryd",
    map: "Vælg sted på kortet",
    tab: "Udvidelse: himlen i en ny fane",
  },
  toasts: {
    invalidCity: "Indtast et gyldigt bynavn.",
  },
  hero: {
    high: "Maks",
    low: "Min",
  },
  stats: {
    pressure: "Lufttryk",
    uv: "UV-indeks",
    uvLevels: { low: "lav", moderate: "moderat", high: "høj", veryHigh: "meget høj", extreme: "ekstrem" },
    visibility: "Sigtbarhed",
    cloud: "Skydække",
    precip: "Nedbør",
    dewPoint: "Dugpunkt",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Solopgang", sunset: "Solnedgang" },
  hourly: {
    title: (hours) => plural("da", hours, { one: "Næste time", other: `Næste ${hours} timer` }),
    temperature: "Temperatur",
  },
  weekly: {
    label: (days) => `${days}-dagesprognose`,
    precip: "Nedbør",
    uvMax: "UV maks",
  },
  footer: {
    updated: (time) => `Open-Meteo · Opdateret ${time}`,
    refresh: "Opdater vejret",
    source: "Se kildekoden på GitHub",
    coords: (lat, lon) => `Bredde ${lat} · Længde ${lon}`,
  },
  map: {
    label: "Vælg et sted på kortet",
    closePanel: "Luk kortpanelet",
    title: "Vælg sted",
    selected: "Valgt",
    hint: "Klik på kortet for at vælge",
    confirm: "Brug dette sted",
  },
  settings: {
    glassHint: "Hvor meget af himlen der ses gennem kortene og panelerne.",
    qualityHint: "Auto sænker kvaliteten, når billedhastigheden falder.",
  },
};
