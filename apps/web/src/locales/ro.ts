import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const ro: WebText = {
  loading: {
    first: "Se încarcă vremea",
    place: (place) => `Se încarcă ${place}`,
    location: "Se încarcă locația ta",
    units: (symbol) => `Se trece la ${symbol}`,
    language: "Se schimbă limba",
    map: "Se încarcă harta",
  },
  errors: {
    notFound: "Orașul nu a fost găsit. Verifică numele și încearcă din nou.",
    unavailable: "Serviciul meteo este temporar indisponibil.",
    network: "Eroare de rețea. Verifică-ți conexiunea.",
  },
  navbar: {
    search: "Caută un oraș…",
    searchLabel: "Caută un oraș",
    searching: "Se caută…",
    submit: "Caută",
    clear: "Șterge",
    map: "Alege locul pe hartă",
    tab: "Extensie: cerul într-o filă nouă",
  },
  toasts: {
    invalidCity: "Introdu un nume de oraș valid.",
  },
  hero: {
    high: "Max.",
    low: "Min.",
  },
  stats: {
    pressure: "Presiune",
    uv: "Indice UV",
    uvLevels: { low: "scăzut", moderate: "moderat", high: "ridicat", veryHigh: "foarte ridicat", extreme: "extrem" },
    visibility: "Vizibilitate",
    cloud: "Nebulozitate",
    precip: "Precip.",
    dewPoint: "Punct de rouă",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Răsărit", sunset: "Apus" },
  hourly: {
    // From 20 on, Romanian puts "de" between the number and the noun: "12 ore", "24 de ore".
    title: (hours) =>
      plural("ro", hours, {
        one: "Următoarea oră",
        few: `Următoarele ${hours} ore`,
        other: `Următoarele ${hours} de ore`,
      }),
    temperature: "Temperatură",
  },
  weekly: {
    label: (days) => `Prognoză pe ${days} ${plural("ro", days, { one: "zi", few: "zile", other: "de zile" })}`,
    precip: "Precip.",
    uvMax: "UV max.",
  },
  footer: {
    updated: (time) => `Open-Meteo · Actualizat: ${time}`,
    refresh: "Reîmprospătează vremea",
    source: "Vezi codul sursă pe GitHub",
    coords: (lat, lon) => `Lat. ${lat} · Long. ${lon}`,
  },
  map: {
    label: "Alege un loc pe hartă",
    closePanel: "Închide panoul hărții",
    title: "Alege locul",
    selected: "Selectat",
    hint: "Dă clic pe hartă pentru a alege",
    confirm: "Folosește acest loc",
  },
  settings: {
    glassHint: "Cât din cer se vede prin carduri și prin panouri.",
    qualityHint: "Auto coboară un nivel când cadrele scad.",
  },
};
