import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const de: WebText = {
  loading: {
    first: "Wetter wird geladen",
    place: (place) => `${place} wird geladen`,
    location: "Ihr Standort wird geladen",
    units: (symbol) => `Wechsel zu ${symbol}`,
    language: "Sprache wird gewechselt",
    map: "Karte wird geladen",
  },
  errors: {
    notFound: "Stadt nicht gefunden. Prüfen Sie den Namen und versuchen Sie es noch einmal.",
    unavailable: "Der Wetterdienst ist vorübergehend nicht verfügbar.",
    network: "Netzwerkfehler. Prüfen Sie Ihre Verbindung.",
  },
  navbar: {
    search: "Stadt suchen…",
    searchLabel: "Stadt suchen",
    searching: "Suche läuft…",
    submit: "Suchen",
    clear: "Löschen",
    map: "Ort auf der Karte wählen",
    tab: "Erweiterung: der Himmel im neuen Tab",
  },
  toasts: {
    invalidCity: "Geben Sie einen gültigen Städtenamen ein.",
  },
  hero: {
    high: "Max.",
    low: "Min.",
  },
  stats: {
    pressure: "Luftdruck",
    uv: "UV-Index",
    uvLevels: { low: "niedrig", moderate: "mäßig", high: "hoch", veryHigh: "s. hoch", extreme: "extrem" },
    visibility: "Sichtweite",
    cloud: "Bewölkung",
    precip: "Niederschlag",
    dewPoint: "Taupunkt",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Aufgang", sunset: "Untergang" },
  hourly: {
    title: (hours) => plural("de", hours, { one: "Nächste Stunde", other: `Nächste ${hours} Stunden` }),
    temperature: "Temperatur",
  },
  weekly: {
    label: (days) => `${days}-Tage-Vorhersage`,
    precip: "Niederschlag",
    uvMax: "UV max.",
  },
  footer: {
    updated: (time) => `Open-Meteo · Stand: ${time}`,
    refresh: "Wetter aktualisieren",
    source: "Quellcode auf GitHub ansehen",
    coords: (lat, lon) => `Breite ${lat} · Länge ${lon}`,
  },
  map: {
    label: "Ort auf der Karte wählen",
    closePanel: "Kartenbereich schließen",
    title: "Ort wählen",
    selected: "Ausgewählt",
    hint: "Zum Auswählen auf die Karte klicken",
    confirm: "Diesen Ort verwenden",
  },
  settings: {
    glassHint: "Wie viel Himmel durch die Karten und die Fenster scheint.",
    qualityHint: "Auto senkt sie, wenn die Bildrate einbricht.",
  },
};
