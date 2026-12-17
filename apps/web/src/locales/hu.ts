import type { WebText } from "./en";

export const hu: WebText = {
  loading: {
    first: "Időjárás lekérése",
    place: (place) => `Betöltés: ${place}`,
    location: "A helye betöltése",
    units: (symbol) => `Váltás erre: ${symbol}`,
    language: "Nyelv váltása",
    map: "Térkép betöltése",
  },
  errors: {
    notFound: "A város nem található. Ellenőrizze a nevet, és próbálja újra.",
    unavailable: "Az időjárás-szolgáltatás átmenetileg nem érhető el.",
    network: "Hálózati hiba. Ellenőrizze az internetkapcsolatot.",
  },
  navbar: {
    search: "Város keresése…",
    searchLabel: "Város keresése",
    searching: "Keresés…",
    submit: "Keresés",
    clear: "Törlés",
    map: "Hely kiválasztása a térképen",
    tab: "Bővítmény: az ég az új lapon",
  },
  toasts: {
    invalidCity: "Adjon meg egy érvényes városnevet.",
  },
  hero: {
    high: "Max.",
    low: "Min.",
  },
  stats: {
    pressure: "Légnyomás",
    uv: "UV-index",
    uvLevels: { low: "alacsony", moderate: "mérsékelt", high: "magas", veryHigh: "igen magas", extreme: "extrém" },
    visibility: "Látótávolság",
    cloud: "Felhőzet",
    precip: "Csapadék",
    dewPoint: "Harmatpont",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Napkelte", sunset: "Napnyugta" },
  hourly: {
    title: (hours) => `A következő ${hours} óra`,
    temperature: "Hőmérséklet",
  },
  weekly: {
    label: (days) => `${days} napos előrejelzés`,
    precip: "Csapadék",
    uvMax: "UV max.",
  },
  footer: {
    updated: (time) => `Open-Meteo · frissítve: ${time}`,
    refresh: "Időjárás frissítése",
    source: "Forráskód a GitHubon",
    coords: (lat, lon) => `Szélesség ${lat} · Hosszúság ${lon}`,
  },
  map: {
    label: "Hely kiválasztása a térképen",
    closePanel: "Térképpanel bezárása",
    title: "Hely kiválasztása",
    selected: "Kiválasztva",
    hint: "Kattintson a térképre a kiválasztáshoz",
    confirm: "Kiválasztott hely használata",
  },
  settings: {
    glassHint: "Mennyi égbolt látszik át a kártyákon és a paneleken.",
    qualityHint: "Az Auto lejjebb lép, ha akadozik a kép.",
  },
};
