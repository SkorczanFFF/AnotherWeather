import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const nb: WebText = {
  loading: {
    first: "Henter været",
    place: (place) => `Laster inn ${place}`,
    location: "Laster inn posisjonen din",
    units: (symbol) => `Bytter til ${symbol}`,
    language: "Bytter språk",
    map: "Laster inn kart",
  },
  errors: {
    notFound: "Fant ikke byen. Sjekk navnet og prøv igjen.",
    unavailable: "Værtjenesten er midlertidig utilgjengelig.",
    network: "Nettverksfeil. Sjekk tilkoblingen.",
  },
  navbar: {
    search: "Søk etter by…",
    searchLabel: "Søk etter by",
    searching: "Søker…",
    submit: "Søk",
    clear: "Tøm",
    map: "Velg sted på kartet",
    tab: "Utvidelse: himmelen i en ny fane",
  },
  toasts: {
    invalidCity: "Skriv inn et gyldig bynavn.",
  },
  hero: {
    high: "Maks",
    low: "Min",
  },
  stats: {
    pressure: "Lufttrykk",
    uv: "UV-indeks",
    uvLevels: { low: "lav", moderate: "moderat", high: "høy", veryHigh: "svært høy", extreme: "ekstrem" },
    visibility: "Sikt",
    cloud: "Skydekke",
    precip: "Nedbør",
    dewPoint: "Duggpunkt",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Soloppgang", sunset: "Solnedgang" },
  hourly: {
    title: (hours) => plural("nb", hours, { one: "Neste time", other: `Neste ${hours} timer` }),
    temperature: "Temperatur",
  },
  weekly: {
    label: (days) => `${days}-dagersvarsel`,
    precip: "Nedbør",
    uvMax: "UV maks",
  },
  footer: {
    updated: (time) => `Open-Meteo · Oppdatert ${time}`,
    refresh: "Oppdater været",
    source: "Se kildekoden på GitHub",
    coords: (lat, lon) => `Bredde ${lat} · Lengde ${lon}`,
  },
  map: {
    label: "Velg et sted på kartet",
    closePanel: "Lukk kartpanelet",
    title: "Velg sted",
    selected: "Valgt",
    hint: "Klikk på kartet for å velge",
    confirm: "Bruk dette stedet",
  },
  settings: {
    glassHint: "Hvor mye himmel som synes gjennom kortene og panelene.",
    qualityHint: "Auto senker kvaliteten når bildefrekvensen faller.",
  },
};
