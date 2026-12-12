import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "毛毛雨", rain: "雨", snow: "雪", thunder: "雷阵雨" };

export const zhCN: WeatherText = {
  codes: {
    0: "晴",
    1: "少云",
    2: "多云",
    3: "阴",
    45: "雾",
    48: "冻雾",
    51: "小毛毛雨",
    53: "毛毛雨",
    55: "强毛毛雨",
    56: "小冻毛毛雨",
    57: "强冻毛毛雨",
    61: "小雨",
    63: "中雨",
    65: "大雨",
    66: "小冻雨",
    67: "大冻雨",
    71: "小雪",
    73: "中雪",
    75: "大雪",
    77: "米雪",
    80: "小阵雨",
    81: "中阵雨",
    82: "强阵雨",
    85: "小阵雪",
    86: "大阵雪",
    95: "雷阵雨",
    96: "雷阵雨伴有小冰雹",
    99: "雷阵雨伴有大冰雹",
  },
  unknown: "未知",
  outlook: (o, at) => {
    if (o.change === "soon") return `${at}有${WET[o.kind]}`;
    if (o.change === "start") return `${at} 起有${WET[o.kind]}`;
    if (o.change === "stop") return `${WET[o.kind]}将于 ${at} 停止`;
    return `未来 ${o.hours} 小时${o.kind ? `持续有${WET[o.kind]}` : "无降水"}`;
  },
  // Chinese forecasts name eight points.
  cardinals: ["北", "东北", "东", "东南", "南", "西南", "西", "西北"],
  measures: { feels: "体感", wind: "风", humidity: "湿度" },
  speed: { kmh: "km/h", ms: "米/秒", mph: "英里/时" },
  precip: { metric: "mm", imperial: "英寸" },
  credits: {
    weather: "天气数据：Open-Meteo",
    places: "地名 © OpenStreetMap contributors",
    cities: "城市搜索 © GeoNames",
  },
};
