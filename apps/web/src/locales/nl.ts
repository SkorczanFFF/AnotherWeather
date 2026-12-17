import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const nl: WebText = {
  loading: {
    first: "Weer ophalen",
    place: (place) => `${place} laden`,
    location: "Je locatie laden",
    units: (symbol) => `Overschakelen naar ${symbol}`,
    language: "Taal wijzigen",
    map: "Kaart laden",
  },
  errors: {
    notFound: "Stad niet gevonden. Controleer de naam en probeer het opnieuw.",
    unavailable: "De weerdienst is tijdelijk niet beschikbaar.",
    network: "Netwerkfout. Controleer je verbinding.",
  },
  navbar: {
    search: "Stad zoeken…",
    searchLabel: "Stad zoeken",
    searching: "Zoeken…",
    submit: "Zoeken",
    clear: "Wissen",
    map: "Locatie kiezen op de kaart",
    tab: "Extensie: de lucht in een nieuw tabblad",
  },
  toasts: {
    invalidCity: "Voer een geldige plaatsnaam in.",
  },
  hero: {
    high: "Max",
    low: "Min",
  },
  stats: {
    pressure: "Luchtdruk",
    uv: "UV-index",
    uvLevels: { low: "laag", moderate: "matig", high: "hoog", veryHigh: "zeer hoog", extreme: "extreem" },
    visibility: "Zicht",
    cloud: "Bewolking",
    precip: "Neerslag",
    dewPoint: "Dauwpunt",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Zonsopkomst", sunset: "Zonsondergang" },
  hourly: {
    title: (hours) => plural("nl", hours, { one: "Komend uur", other: `Komende ${hours} uur` }),
    temperature: "Temperatuur",
  },
  weekly: {
    label: (days) => `${days}-daagse verwachting`,
    precip: "Neerslag",
    uvMax: "UV max",
  },
  footer: {
    updated: (time) => `Open-Meteo · Bijgewerkt ${time}`,
    refresh: "Weer vernieuwen",
    source: "Broncode bekijken op GitHub",
    coords: (lat, lon) => `Breedte ${lat} · Lengte ${lon}`,
  },
  map: {
    label: "Kies een locatie op de kaart",
    closePanel: "Kaartpaneel sluiten",
    title: "Locatie kiezen",
    selected: "Geselecteerd",
    hint: "Klik op de kaart om te kiezen",
    confirm: "Deze locatie gebruiken",
  },
  settings: {
    glassHint: "Hoeveel lucht er door de kaarten en panelen te zien is.",
    qualityHint: "Auto gaat een stap omlaag als de beeldsnelheid daalt.",
  },
};
