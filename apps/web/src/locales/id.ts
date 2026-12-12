import type { WebText } from "./en";

export const id: WebText = {
  loading: {
    first: "Mengambil data cuaca",
    place: (place) => `Memuat ${place}`,
    location: "Memuat lokasi Anda",
    units: (symbol) => `Beralih ke ${symbol}`,
    language: "Mengganti bahasa",
    map: "Memuat peta",
  },
  errors: {
    notFound: "Kota tidak ditemukan. Periksa namanya dan coba lagi.",
    unavailable: "Layanan cuaca untuk sementara tidak tersedia.",
    network: "Kesalahan jaringan. Periksa koneksi Anda.",
  },
  navbar: {
    search: "Cari kota…",
    searchLabel: "Cari kota",
    searching: "Mencari…",
    submit: "Cari",
    clear: "Hapus",
    map: "Pilih lokasi dari peta",
  },
  toasts: {
    invalidCity: "Masukkan nama kota yang valid.",
  },
  hero: {
    high: "Maks",
    low: "Min",
  },
  stats: {
    pressure: "Tekanan",
    uv: "Indeks UV",
    uvLevels: { low: "rendah", moderate: "sedang", high: "tinggi", veryHigh: "sangat tinggi", extreme: "ekstrem" },
    visibility: "Jarak pandang",
    cloud: "Tutupan awan",
    precip: "Presipitasi",
    dewPoint: "Titik embun",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Terbit", sunset: "Terbenam" },
  hourly: {
    title: (hours) => `${hours} jam ke depan`,
    temperature: "Suhu",
  },
  weekly: {
    label: (days) => `Prakiraan ${days} hari`,
    precip: "Presipitasi",
    uvMax: "UV maks",
  },
  footer: {
    updated: (time) => `Open-Meteo · Diperbarui ${time}`,
    refresh: "Perbarui cuaca",
    source: "Lihat kode sumber di GitHub",
    coords: (lat, lon) => `Lintang ${lat} · Bujur ${lon}`,
  },
  map: {
    label: "Pilih lokasi di peta",
    closePanel: "Tutup panel peta",
    title: "Pilih lokasi",
    selected: "Dipilih",
    hint: "Klik peta untuk memilih",
    confirm: "Gunakan lokasi ini",
  },
  settings: {
    languageAuto: "Sama seperti browser",
    glassHint: "Seberapa banyak langit yang terlihat melalui kartu dan panel.",
    qualityHint: "Otomatis menurunkannya saat kecepatan frame turun.",
  },
};
