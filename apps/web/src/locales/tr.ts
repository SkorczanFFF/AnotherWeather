import type { WebText } from "./en";

export const tr: WebText = {
  loading: {
    first: "Hava durumu alınıyor",
    place: (place) => `${place} yükleniyor`,
    location: "Konumunuz yükleniyor",
    units: (symbol) => `${symbol} birimine geçiliyor`,
    language: "Dil değiştiriliyor",
    map: "Harita yükleniyor",
  },
  errors: {
    notFound: "Şehir bulunamadı. Adını kontrol edip tekrar deneyin.",
    unavailable: "Hava durumu hizmeti geçici olarak kullanılamıyor.",
    network: "Ağ hatası. Bağlantınızı kontrol edin.",
  },
  navbar: {
    search: "Şehir arayın…",
    searchLabel: "Şehir arayın",
    searching: "Aranıyor…",
    submit: "Ara",
    map: "Haritadan konum seç",
    units: "Birimler",
    language: "Dil",
  },
  toasts: {
    invalidCity: "Geçerli bir şehir adı girin.",
    noGeolocation: "Tarayıcınız coğrafi konumu desteklemiyor.",
    denied: "Konum izni reddedildi. Tarayıcı ayarlarından izin verin.",
    unavailable: "Konum kullanılamıyor. Tekrar deneyin.",
    timedOut: "Konum isteği zaman aşımına uğradı. Tekrar deneyin.",
    failed: "Konum alınamadı.",
  },
  hero: {
    high: "Maks.",
    low: "Min.",
  },
  stats: {
    pressure: "Basınç",
    uv: "UV indeksi",
    uvLevels: { low: "düşük", moderate: "orta", high: "yüksek", veryHigh: "çok yüksek", extreme: "aşırı" },
    visibility: "Görüş",
    cloud: "Bulutluluk",
    precip: "Yağış",
    dewPoint: "Çiğ noktası",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Gün doğumu", sunset: "Gün batımı" },
  hourly: {
    title: (hours) => `Önümüzdeki ${hours} saat`,
    temperature: "Sıcaklık",
  },
  weekly: {
    label: (days) => `${days} günlük tahmin`,
    precip: "Yağış",
    uvMax: "Maks. UV",
  },
  footer: {
    updated: (time) => `Open-Meteo · güncellendi: ${time}`,
    refresh: "Hava durumunu yenile",
    source: "Kaynak kodunu GitHub'da görüntüle",
    coords: (lat, lon) => `Enlem ${lat} · Boylam ${lon}`,
  },
  map: {
    label: "Haritadan bir konum seçin",
    closePanel: "Harita panelini kapat",
    title: "Konum seç",
    selected: "Seçilen",
    hint: "Seçmek için haritaya tıklayın",
    confirm: "Bu konumu kullan",
  },
};
