import { plural } from "@yaw/weather/lang";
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
    useLocation: "Meinen Standort verwenden",
    locating: "Standort wird ermittelt…",
    search: "Stadt suchen…",
    searchLabel: "Stadt suchen",
    searching: "Suche läuft…",
    submit: "Suchen",
    map: "Ort auf der Karte wählen",
    units: "Einheiten",
    language: "Sprache",
  },
  toasts: {
    invalidCity: "Geben Sie einen gültigen Städtenamen ein.",
    noGeolocation: "Ihr Browser unterstützt keine Standortermittlung.",
    denied: "Standortzugriff verweigert. Aktivieren Sie ihn in den Browsereinstellungen.",
    unavailable: "Standort nicht verfügbar. Versuchen Sie es noch einmal.",
    timedOut: "Zeitüberschreitung bei der Standortabfrage. Versuchen Sie es noch einmal.",
    failed: "Standort konnte nicht ermittelt werden.",
  },
  hero: {
    feels: "Gefühlt",
    high: "Max.",
    low: "Min.",
  },
  stats: {
    wind: "Wind",
    humidity: "Luftfeuchte",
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
    wind: "Wind",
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
};
