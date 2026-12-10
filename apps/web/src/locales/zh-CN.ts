import type { WebText } from "./en";

export const zhCN: WebText = {
  loading: {
    first: "正在获取天气",
    place: (place) => `正在加载：${place}`,
    location: "正在加载您的位置",
    units: (symbol) => `正在切换到 ${symbol}`,
    language: "正在切换语言",
    map: "正在加载地图",
  },
  errors: {
    notFound: "找不到该城市。请检查名称后重试。",
    unavailable: "天气服务暂时不可用。",
    network: "网络错误。请检查您的网络连接。",
  },
  navbar: {
    search: "搜索城市…",
    searchLabel: "搜索城市",
    searching: "正在搜索…",
    submit: "搜索",
    map: "在地图上选择位置",
    units: "单位",
    language: "语言",
  },
  toasts: {
    invalidCity: "请输入有效的城市名称。",
    noGeolocation: "您的浏览器不支持地理定位。",
    denied: "位置权限被拒绝。请在浏览器设置中开启。",
    unavailable: "无法获取位置信息。请重试。",
    timedOut: "位置请求超时。请重试。",
    failed: "无法获取位置。",
  },
  hero: {
    high: "最高",
    low: "最低",
  },
  stats: {
    pressure: "气压",
    uv: "紫外线指数",
    uvLevels: { low: "弱", moderate: "中等", high: "强", veryHigh: "很强", extreme: "极强" },
    visibility: "能见度",
    cloud: "云量",
    precip: "降水量",
    dewPoint: "露点",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "日出", sunset: "日落" },
  hourly: {
    title: (hours) => `未来 ${hours} 小时`,
    temperature: "气温",
  },
  weekly: {
    label: (days) => `${days} 天预报`,
    precip: "降水概率",
    uvMax: "最高 UV",
  },
  footer: {
    updated: (time) => `Open-Meteo · ${time} 更新`,
    refresh: "刷新天气",
    source: "在 GitHub 上查看源代码",
    coords: (lat, lon) => `纬度 ${lat} · 经度 ${lon}`,
  },
  map: {
    label: "在地图上选择位置",
    closePanel: "关闭地图面板",
    title: "选择位置",
    selected: "已选择",
    hint: "点击地图进行选择",
    confirm: "使用此位置",
  },
};
