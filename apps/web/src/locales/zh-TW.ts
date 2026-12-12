import type { WebText } from "./en";

export const zhTW: WebText = {
  loading: {
    first: "正在取得天氣資訊",
    place: (place) => `正在載入：${place}`,
    location: "正在載入你的位置",
    units: (symbol) => `正在切換為 ${symbol}`,
    language: "正在切換語言",
    map: "正在載入地圖",
  },
  errors: {
    notFound: "找不到這個城市。請檢查名稱，然後再試一次。",
    unavailable: "天氣服務暫時無法使用。",
    network: "網路錯誤。請檢查網路連線。",
  },
  navbar: {
    search: "搜尋城市…",
    searchLabel: "搜尋城市",
    searching: "搜尋中…",
    submit: "搜尋",
    clear: "清除",
    map: "從地圖選擇位置",
  },
  toasts: {
    invalidCity: "請輸入有效的城市名稱。",
  },
  hero: {
    high: "最高",
    low: "最低",
  },
  stats: {
    pressure: "氣壓",
    uv: "紫外線指數",
    uvLevels: { low: "低量級", moderate: "中量級", high: "高量級", veryHigh: "過量級", extreme: "危險級" },
    visibility: "能見度",
    cloud: "雲量",
    precip: "降水量",
    dewPoint: "露點",
  },
  units: { hPa: "百帕", km: "公里" },
  sun: { sunrise: "日出", sunset: "日落" },
  hourly: {
    title: (hours) => `未來 ${hours} 小時`,
    temperature: "氣溫",
  },
  weekly: {
    label: (days) => `${days} 天預報`,
    precip: "降水量",
    uvMax: "最高紫外線",
  },
  footer: {
    updated: (time) => `Open-Meteo · ${time} 更新`,
    refresh: "重新整理天氣",
    source: "在 GitHub 上查看原始碼",
    coords: (lat, lon) => `緯度 ${lat} · 經度 ${lon}`,
  },
  map: {
    label: "在地圖上選擇位置",
    closePanel: "關閉地圖面板",
    title: "選擇位置",
    selected: "已選取",
    hint: "按一下地圖即可選取",
    confirm: "使用這個位置",
  },
  settings: {
    languageAuto: "與瀏覽器相同",
    glassHint: "透過卡片和面板能看見多少天空。",
    qualityHint: "「自動」會在幀率下降時調低畫質。",
  },
};
