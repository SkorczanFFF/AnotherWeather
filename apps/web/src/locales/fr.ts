import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const fr: WebText = {
  loading: {
    first: "Chargement de la météo",
    place: (place) => `Chargement : ${place}`,
    location: "Chargement de votre position",
    units: (symbol) => `Passage en ${symbol}`,
    language: "Changement de langue",
    map: "Chargement de la carte",
  },
  errors: {
    notFound: "Ville introuvable. Vérifiez le nom et réessayez.",
    unavailable: "Le service météo est temporairement indisponible.",
    network: "Erreur réseau. Vérifiez votre connexion.",
  },
  navbar: {
    useLocation: "Utiliser ma position",
    locating: "Localisation…",
    search: "Rechercher une ville…",
    searchLabel: "Rechercher une ville",
    searching: "Recherche…",
    submit: "Rechercher",
    map: "Choisir un lieu sur la carte",
    units: "Unités",
    language: "Langue",
  },
  toasts: {
    invalidCity: "Saisissez un nom de ville valide.",
    noGeolocation: "Votre navigateur ne prend pas en charge la géolocalisation.",
    denied: "Autorisation de localisation refusée. Activez-la dans les paramètres du navigateur.",
    unavailable: "Position indisponible. Réessayez.",
    timedOut: "La demande de localisation a expiré. Réessayez.",
    failed: "Impossible d’obtenir la position.",
  },
  hero: {
    feels: "Ressenti",
    high: "Max.",
    low: "Min.",
  },
  stats: {
    wind: "Vent",
    humidity: "Humidité",
    pressure: "Pression",
    uv: "Indice UV",
    uvLevels: { low: "faible", moderate: "modéré", high: "élevé", veryHigh: "très élevé", extreme: "extrême" },
    visibility: "Visibilité",
    cloud: "Nébulosité",
    precip: "Précip.",
    dewPoint: "Point de rosée",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Lever", sunset: "Coucher" },
  hourly: {
    title: (hours) => plural("fr", hours, { one: "La prochaine heure", other: `Les ${hours} prochaines heures` }),
    temperature: "Température",
  },
  weekly: {
    label: (days) => `Prévisions sur ${days} ${plural("fr", days, { one: "jour", other: "jours" })}`,
    precip: "Précip.",
    wind: "Vent",
    uvMax: "UV max",
  },
  footer: {
    updated: (time) => `Open-Meteo · Mis à jour : ${time}`,
    refresh: "Actualiser la météo",
    source: "Voir le code source sur GitHub",
    coords: (lat, lon) => `Lat. ${lat} · Long. ${lon}`,
  },
  map: {
    label: "Choisir un lieu sur la carte",
    closePanel: "Fermer le panneau de la carte",
    title: "Choisir un lieu",
    selected: "Sélection",
    hint: "Cliquez sur la carte pour choisir",
    confirm: "Utiliser ce lieu",
  },
};
