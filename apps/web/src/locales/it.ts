import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const it: WebText = {
  loading: {
    first: "Caricamento del meteo",
    place: (place) => `Caricamento: ${place}`,
    location: "Caricamento della tua posizione",
    units: (symbol) => `Passaggio a ${symbol}`,
    language: "Cambio lingua",
    map: "Caricamento della mappa",
  },
  errors: {
    notFound: "Città non trovata. Controlla il nome e riprova.",
    unavailable: "Il servizio meteo è temporaneamente non disponibile.",
    network: "Errore di rete. Controlla la connessione.",
  },
  navbar: {
    search: "Cerca città…",
    searchLabel: "Cerca città",
    searching: "Ricerca…",
    submit: "Cerca",
    clear: "Cancella",
    map: "Scegli il luogo sulla mappa",
    tab: "Estensione: il cielo nella nuova scheda",
  },
  toasts: {
    invalidCity: "Inserisci un nome di città valido.",
  },
  hero: {
    high: "Max",
    low: "Min",
  },
  stats: {
    pressure: "Pressione",
    uv: "Indice UV",
    uvLevels: { low: "basso", moderate: "moderato", high: "alto", veryHigh: "molto alto", extreme: "estremo" },
    visibility: "Visibilità",
    cloud: "Nuvolosità",
    precip: "Precip.",
    dewPoint: "Punto di rugiada",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Alba", sunset: "Tramonto" },
  hourly: {
    title: (hours) => plural("it", hours, { one: "Prossima ora", other: `Prossime ${hours} ore` }),
    temperature: "Temperatura",
  },
  weekly: {
    label: (days) => `Previsioni a ${days} ${plural("it", days, { one: "giorno", other: "giorni" })}`,
    precip: "Precip.",
    uvMax: "UV max",
  },
  footer: {
    updated: (time) => `Open-Meteo · Aggiornato: ${time}`,
    refresh: "Aggiorna il meteo",
    source: "Codice sorgente su GitHub",
    coords: (lat, lon) => `Lat ${lat} · Lon ${lon}`,
  },
  map: {
    label: "Scegli un luogo sulla mappa",
    closePanel: "Chiudi il pannello della mappa",
    title: "Scegli il luogo",
    selected: "Selezionato",
    hint: "Fai clic sulla mappa per scegliere",
    confirm: "Usa questo luogo",
  },
  settings: {
    glassHint: "Quanto cielo si vede attraverso le schede e i pannelli.",
    qualityHint: "Auto la riduce quando la fluidità cala.",
  },
};
