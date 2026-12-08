/** The source: every other language has the same keys, or the build fails. */
export const en = {
  loading: {
    first: "Fetching weather",
    place: (place: string): string => `Loading ${place}`,
    location: "Loading your location",
    units: (symbol: string): string => `Switching to ${symbol}`,
    language: "Switching language",
    map: "Loading map",
  },
  errors: {
    notFound: "City not found. Please check the name and try again.",
    unavailable: "Weather service is temporarily unavailable.",
    network: "Network error. Please check your connection.",
  },
  navbar: {
    useLocation: "Use my location",
    locating: "Locating…",
    search: "Search city…",
    searchLabel: "Search city",
    searching: "Searching…",
    submit: "Search",
    map: "Pick location from map",
    units: "Units",
    language: "Language",
  },
  toasts: {
    invalidCity: "Please enter a valid city name.",
    noGeolocation: "Geolocation is not supported by your browser.",
    denied: "Location permission denied. Please enable it in browser settings.",
    unavailable: "Location unavailable. Please try again.",
    timedOut: "Location request timed out. Please try again.",
    failed: "Unable to get location.",
  },
  hero: {
    feels: "Feels",
    high: "High",
    low: "Low",
  },
  stats: {
    wind: "Wind",
    humidity: "Humidity",
    pressure: "Pressure",
    uv: "UV index",
    uvLevels: { low: "low", moderate: "mod", high: "high", veryHigh: "v.high", extreme: "extreme" },
    visibility: "Visibility",
    cloud: "Cloud cover",
    precip: "Precip.",
    dewPoint: "Dew point",
  },
  /** Unit symbols as the language writes them. */
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Sunrise", sunset: "Sunset" },
  hourly: {
    title: (hours: number): string => `Next ${hours} hours`,
    temperature: "Temperature",
  },
  weekly: {
    label: (days: number): string => `${days}-day forecast`,
    precip: "Precip",
    wind: "Wind",
    uvMax: "UV max",
  },
  footer: {
    updated: (time: string): string => `Open-Meteo · Updated ${time}`,
    refresh: "Refresh the weather",
    source: "View source on GitHub",
    coords: (lat: string, lon: string): string => `Lat ${lat} · Lon ${lon}`,
  },
  map: {
    label: "Pick a location on the map",
    closePanel: "Close map panel",
    title: "Pick location",
    selected: "Selected",
    hint: "Click on the map to pick",
    confirm: "Use this location",
  },
};

export type WebText = typeof en;
