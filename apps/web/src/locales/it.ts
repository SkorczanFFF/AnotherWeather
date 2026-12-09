import { plural } from "@yaw/weather/lang";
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
    useLocation: "Usa la mia posizione",
    locating: "Localizzazione…",
    search: "Cerca città…",
    searchLabel: "Cerca città",
    searching: "Ricerca…",
    submit: "Cerca",
    map: "Scegli il luogo sulla mappa",
    units: "Unità",
    language: "Lingua",
  },
  toasts: {
    invalidCity: "Inserisci un nome di città valido.",
    noGeolocation: "Il browser non supporta la geolocalizzazione.",
    denied: "Autorizzazione alla posizione negata. Attivala nelle impostazioni del browser.",
    unavailable: "Posizione non disponibile. Riprova.",
    timedOut: "La richiesta della posizione è scaduta. Riprova.",
    failed: "Impossibile ottenere la posizione.",
  },
  hero: {
    feels: "Percepita",
    high: "Max",
    low: "Min",
  },
  stats: {
    wind: "Vento",
    humidity: "Umidità",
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
    wind: "Vento",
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
};
