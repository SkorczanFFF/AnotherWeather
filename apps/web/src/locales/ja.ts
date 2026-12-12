import type { WebText } from "./en";

export const ja: WebText = {
  loading: {
    first: "天気を取得中",
    place: (place) => `読み込み中：${place}`,
    location: "現在地を読み込み中",
    units: (symbol) => `${symbol} に切り替え中`,
    language: "言語を切り替え中",
    map: "地図を読み込み中",
  },
  errors: {
    notFound: "都市が見つかりません。名前を確認して、もう一度お試しください。",
    unavailable: "天気サービスは一時的に利用できません。",
    network: "ネットワーク エラーです。接続を確認してください。",
  },
  navbar: {
    search: "都市を検索…",
    searchLabel: "都市を検索",
    searching: "検索中…",
    submit: "検索",
    clear: "クリア",
    map: "地図から場所を選択",
  },
  toasts: {
    invalidCity: "有効な都市名を入力してください。",
  },
  hero: {
    high: "最高",
    low: "最低",
  },
  stats: {
    pressure: "気圧",
    uv: "UV 指数",
    uvLevels: { low: "弱い", moderate: "中程度", high: "強い", veryHigh: "非常に強い", extreme: "極端に強い" },
    visibility: "視程",
    cloud: "雲量",
    precip: "降水量",
    dewPoint: "露点",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "日の出", sunset: "日の入り" },
  hourly: {
    title: (hours) => `今後 ${hours} 時間`,
    temperature: "気温",
  },
  weekly: {
    label: (days) => `${days} 日間の天気予報`,
    precip: "降水量",
    uvMax: "最大 UV",
  },
  footer: {
    updated: (time) => `Open-Meteo · ${time} 更新`,
    refresh: "天気を更新",
    source: "GitHub でソースを表示",
    coords: (lat, lon) => `緯度 ${lat} · 経度 ${lon}`,
  },
  map: {
    label: "地図で場所を選択",
    closePanel: "地図パネルを閉じる",
    title: "場所を選択",
    selected: "選択中",
    hint: "地図をクリックして選択",
    confirm: "この場所を使用",
  },
  settings: {
    languageAuto: "ブラウザと同じ",
    glassHint: "カードとパネル越しに見える空の量。",
    qualityHint: "「自動」はフレームレートが下がると画質を下げます。",
  },
};
