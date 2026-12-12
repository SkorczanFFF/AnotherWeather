import type { UiText } from "./en";

export const de: UiText = {
  close: "Schließen",
  or: "oder",
  place: {
    useLocation: "Meinen Standort verwenden",
    locating: "Standort wird ermittelt…",
    search: "Stadt suchen",
    noMatches: "Keine passenden Orte.",
    searchFailed: "Die Suche ist nicht verfügbar. Prüfen Sie Ihre Verbindung.",
    notSaved: "Der Ort konnte nicht gespeichert werden. Versuchen Sie es noch einmal.",
    blocked: "Der Standortzugriff ist blockiert. Suchen Sie stattdessen nach Ihrer Stadt.",
    timedOut:
      "Die Standortermittlung hat zu lange gedauert. Versuchen Sie es noch einmal oder suchen Sie nach Ihrer Stadt.",
    notFound: "Ihr Standort wurde nicht gefunden. Suchen Sie stattdessen nach Ihrer Stadt.",
  },
  settings: {
    title: "Einstellungen",
    general: "Allgemein",
    scene: "Szene",
    units: "Einheiten",
    language: "Sprache",
    time: "Uhrzeit",
    timeFormats: { "24h": "24 Stunden", "12h": "12 Stunden" },
    accent: "Akzentfarbe",
    accents: {
      none: "Schwarzweiß",
      amber: "Bernstein",
      green: "Grün",
      teal: "Petrol",
      blue: "Blau",
      violet: "Violett",
      pink: "Rosa",
    },
    glass: "Glas",
    glasses: { clear: "Klar", default: "Standard", frosted: "Milchig" },
    sky: "Himmel",
    skyHint:
      "Live folgt der Uhr. Die anderen zeigen den heutigen Himmel zu diesem Zeitpunkt, mit dem aktuellen Wetter.",
    skies: { live: "Live", day: "Tag", sunset: "Abend", night: "Nacht" },
    quality: "Szenenqualität",
    qualityNow: (tier) => `Jetzt: ${tier}.`,
    qualities: {
      auto: "Auto",
      potato: "Kartoffel",
      lite: "Leicht",
      low: "Niedrig",
      medium: "Mittel",
      high: "Hoch",
    },
    frameRate: "Bildrate",
    frameRateHint:
      "Auto richtet sich nach der Qualität. Standbild: Der Himmel steht still und wird jede Minute aktualisiert.",
    frameRates: { auto: "Auto", "30fps": "30 fps", "60fps": "60 fps", max: "Max.", still: "Standbild" },
    parallax: "Parallaxe",
    parallaxHint: "Der Himmel bewegt sich leicht mit dem Cursor.",
  },
};
