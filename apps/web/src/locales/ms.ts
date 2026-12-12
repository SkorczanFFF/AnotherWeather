import type { WebText } from "./en";

export const ms: WebText = {
  loading: {
    first: "Mendapatkan cuaca",
    place: (place) => `Memuatkan ${place}`,
    location: "Memuatkan lokasi anda",
    units: (symbol) => `Bertukar kepada ${symbol}`,
    language: "Menukar bahasa",
    map: "Memuatkan peta",
  },
  errors: {
    notFound: "Bandar tidak ditemui. Sila semak nama dan cuba lagi.",
    unavailable: "Perkhidmatan cuaca tidak tersedia buat sementara waktu.",
    network: "Ralat rangkaian. Sila semak sambungan anda.",
  },
  navbar: {
    search: "Cari bandar…",
    searchLabel: "Cari bandar",
    searching: "Mencari…",
    submit: "Cari",
    clear: "Kosongkan",
    map: "Pilih lokasi daripada peta",
  },
  toasts: {
    invalidCity: "Sila masukkan nama bandar yang sah.",
  },
  hero: {
    high: "Maks",
    low: "Min",
  },
  stats: {
    pressure: "Tekanan",
    uv: "Indeks UV",
    uvLevels: { low: "rendah", moderate: "sederhana", high: "tinggi", veryHigh: "sangat tinggi", extreme: "ekstrem" },
    visibility: "Jarak penglihatan",
    cloud: "Litupan awan",
    precip: "Kerpasan",
    dewPoint: "Takat embun",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Terbit", sunset: "Terbenam" },
  hourly: {
    title: (hours) => `${hours} jam akan datang`,
    temperature: "Suhu",
  },
  weekly: {
    label: (days) => `Ramalan ${days} hari`,
    precip: "Kerpasan",
    uvMax: "UV maks",
  },
  footer: {
    updated: (time) => `Open-Meteo · Dikemas kini ${time}`,
    refresh: "Muat semula cuaca",
    source: "Lihat kod sumber di GitHub",
    coords: (lat, lon) => `Lat ${lat} · Long ${lon}`,
  },
  map: {
    label: "Pilih lokasi pada peta",
    closePanel: "Tutup panel peta",
    title: "Pilih lokasi",
    selected: "Dipilih",
    hint: "Klik pada peta untuk memilih",
    confirm: "Gunakan lokasi ini",
  },
  settings: {
    languageAuto: "Sama seperti penyemak imbas",
    glassHint: "Sejauh mana langit kelihatan melalui kad dan panel.",
    qualityHint: "Auto menurunkannya apabila kadar bingkai jatuh.",
  },
};
