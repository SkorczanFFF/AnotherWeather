import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const esMX: WebText = {
  loading: {
    first: "Cargando el clima",
    place: (place) => `Cargando ${place}`,
    location: "Cargando tu ubicación",
    units: (symbol) => `Cambiando a ${symbol}`,
    language: "Cambiando el idioma",
    map: "Cargando el mapa",
  },
  errors: {
    notFound: "No se encontró la ciudad. Verifica el nombre y vuelve a intentarlo.",
    unavailable: "El servicio del clima no está disponible temporalmente.",
    network: "Error de red. Verifica tu conexión.",
  },
  navbar: {
    useLocation: "Usar mi ubicación",
    locating: "Localizando…",
    search: "Buscar ciudad…",
    searchLabel: "Buscar ciudad",
    searching: "Buscando…",
    submit: "Buscar",
    map: "Elegir ubicación en el mapa",
    units: "Unidades",
    language: "Idioma",
  },
  toasts: {
    invalidCity: "Ingresa un nombre de ciudad válido.",
    noGeolocation: "Tu navegador no admite la geolocalización.",
    denied: "Permiso de ubicación denegado. Actívalo en la configuración del navegador.",
    unavailable: "Ubicación no disponible. Vuelve a intentarlo.",
    timedOut: "Se agotó el tiempo de espera de la ubicación. Vuelve a intentarlo.",
    failed: "No se pudo obtener la ubicación.",
  },
  hero: {
    feels: "Sensación",
    high: "Máx.",
    low: "Mín.",
  },
  stats: {
    wind: "Viento",
    humidity: "Humedad",
    pressure: "Presión",
    uv: "Índice UV",
    uvLevels: { low: "bajo", moderate: "mod.", high: "alto", veryHigh: "muy alto", extreme: "extremo" },
    visibility: "Visibilidad",
    cloud: "Nubosidad",
    precip: "Precip.",
    dewPoint: "Punto de rocío",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Amanecer", sunset: "Atardecer" },
  hourly: {
    title: (hours) => plural("es-MX", hours, { one: "Próxima hora", other: `Próximas ${hours} horas` }),
    temperature: "Temperatura",
  },
  weekly: {
    label: (days) => `Pronóstico de ${days} ${plural("es-MX", days, { one: "día", other: "días" })}`,
    precip: "Precip.",
    wind: "Viento",
    uvMax: "UV máx.",
  },
  footer: {
    updated: (time) => `Open-Meteo · Actualizado: ${time}`,
    refresh: "Actualizar el clima",
    source: "Ver el código fuente en GitHub",
    coords: (lat, lon) => `Lat. ${lat} · Long. ${lon}`,
  },
  map: {
    label: "Elige un lugar en el mapa",
    closePanel: "Cerrar el panel del mapa",
    title: "Elegir ubicación",
    selected: "Seleccionado",
    hint: "Haz clic en el mapa para elegir",
    confirm: "Usar esta ubicación",
  },
};
