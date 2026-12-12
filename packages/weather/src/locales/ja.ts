import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "霧雨", rain: "雨", snow: "雪", thunder: "雷雨" };

export const ja: WeatherText = {
  codes: {
    0: "快晴",
    1: "おおむね晴れ",
    2: "晴れ時々曇り",
    3: "曇り",
    45: "霧",
    48: "着氷性の霧",
    51: "弱い霧雨",
    53: "霧雨",
    55: "強い霧雨",
    56: "弱い着氷性の霧雨",
    57: "強い着氷性の霧雨",
    61: "小雨",
    63: "雨",
    65: "大雨",
    66: "弱い着氷性の雨",
    67: "強い着氷性の雨",
    71: "小雪",
    73: "雪",
    75: "大雪",
    77: "霧雪",
    80: "弱いにわか雨",
    81: "にわか雨",
    82: "激しいにわか雨",
    85: "弱いにわか雪",
    86: "強いにわか雪",
    95: "雷雨",
    96: "弱いひょうを伴う雷雨",
    99: "強いひょうを伴う雷雨",
  },
  unknown: "不明",
  outlook: (o, at) => {
    if (o.change === "soon") return `${at}に${WET[o.kind]}`;
    if (o.change === "start") return `${at} から${WET[o.kind]}`;
    if (o.change === "stop") return `${at} まで${WET[o.kind]}`;
    return `今後 ${o.hours} 時間は${o.kind ? WET[o.kind] : "降水なし"}`;
  },
  cardinals: [
    "北",
    "北北東",
    "北東",
    "東北東",
    "東",
    "東南東",
    "南東",
    "南南東",
    "南",
    "南南西",
    "南西",
    "西南西",
    "西",
    "西北西",
    "北西",
    "北北西",
  ],
  measures: { feels: "体感", wind: "風", humidity: "湿度" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "インチ" },
  credits: {
    weather: "気象データ：Open-Meteo",
    places: "地名 © OpenStreetMap contributors",
    cities: "都市検索 © GeoNames",
  },
};
