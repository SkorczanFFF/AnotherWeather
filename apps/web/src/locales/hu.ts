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
    map: "Hely kiválasztása a térképen",
    units: "Mértékegységek",
    language: "Nyelv",
  },
  toasts: {
    invalidCity: "Adjon meg egy érvényes városnevet.",
    noGeolocation: "A böngésző nem támogatja a helymeghatározást.",
    denied: "A helyhozzáférés megtagadva. Engedélyezze a böngésző beállításaiban.",
    unavailable: "A hely nem érhető el. Próbálja újra.",
    timedOut: "A hely meghatározása túl sokáig tartott. Próbálja újra.",
    failed: "Nem sikerült meghatározni a helyet.",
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
};
