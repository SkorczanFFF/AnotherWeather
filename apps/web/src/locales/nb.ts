import { plural } from "@yaw/weather/lang";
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
    useLocation: "Bruk posisjonen min",
    locating: "Henter posisjon…",
    search: "Søk etter by…",
    searchLabel: "Søk etter by",
    searching: "Søker…",
    submit: "Søk",
    map: "Velg sted på kartet",
    units: "Enheter",
    language: "Språk",
  },
  toasts: {
    invalidCity: "Skriv inn et gyldig bynavn.",
    noGeolocation: "Nettleseren støtter ikke geolokalisering.",
    denied: "Tilgang til posisjon ble avslått. Slå den på i nettleserinnstillingene.",
    unavailable: "Posisjonen er ikke tilgjengelig. Prøv igjen.",
    timedOut: "Det tok for lang tid å hente posisjonen. Prøv igjen.",
    failed: "Kunne ikke hente posisjonen.",
  },
  hero: {
    feels: "Føles",
    high: "Maks",
    low: "Min",
  },
  stats: {
    wind: "Vind",
    humidity: "Luftfuktighet",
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
    wind: "Vind",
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
};
