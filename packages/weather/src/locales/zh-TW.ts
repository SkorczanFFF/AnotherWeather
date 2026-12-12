import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "毛毛雨", rain: "雨", snow: "雪", thunder: "雷雨" };

export const zhTW: WeatherText = {
  codes: {
    0: "晴朗",
    1: "晴時多雲",
    2: "多雲",
    3: "陰天",
    45: "霧",
    48: "凍霧",
    51: "小毛毛雨",
    53: "毛毛雨",
    55: "強毛毛雨",
    56: "小凍毛毛雨",
    57: "強凍毛毛雨",
    61: "小雨",
    63: "中雨",
    65: "大雨",
    66: "小凍雨",
    67: "大凍雨",
    71: "小雪",
    73: "中雪",
    75: "大雪",
    77: "米雪",
    80: "小陣雨",
    81: "陣雨",
    82: "強烈陣雨",
    85: "小陣雪",
    86: "大陣雪",
    95: "雷雨",
    96: "雷雨伴隨小冰雹",
    99: "雷雨伴隨大冰雹",
  },
  unknown: "未知",
  outlook: (o, at) => {
    if (o.change === "soon") return `${at}有${WET[o.kind]}`;
    if (o.change === "start") return `${at} 起有${WET[o.kind]}`;
    if (o.change === "stop") return `${WET[o.kind]}將於 ${at} 停止`;
    return `未來 ${o.hours} 小時${o.kind ? `持續有${WET[o.kind]}` : "無降水"}`;
  },
  cardinals: [
    "北",
    "北北東",
    "東北",
    "東北東",
    "東",
    "東南東",
    "東南",
    "南南東",
    "南",
    "南南西",
    "西南",
    "西南西",
    "西",
    "西北西",
    "西北",
    "北北西",
  ],
  measures: { feels: "體感", wind: "風", humidity: "濕度" },
  speed: { kmh: "公里/時", ms: "公尺/秒", mph: "英里/時" },
  precip: { metric: "毫米", imperial: "英吋" },
  credits: {
    weather: "天氣資料：Open-Meteo",
    places: "地名 © OpenStreetMap contributors",
    cities: "城市搜尋 © GeoNames",
  },
};
