import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "이슬비", rain: "비", snow: "눈", thunder: "뇌우" };

export const ko: WeatherText = {
  codes: {
    0: "맑음",
    1: "대체로 맑음",
    2: "구름 많음",
    3: "흐림",
    45: "안개",
    48: "착빙성 안개",
    51: "약한 이슬비",
    53: "이슬비",
    55: "강한 이슬비",
    56: "약한 어는 이슬비",
    57: "강한 어는 이슬비",
    61: "약한 비",
    63: "비",
    65: "강한 비",
    66: "약한 어는 비",
    67: "강한 어는 비",
    71: "약한 눈",
    73: "눈",
    75: "강한 눈",
    77: "쌀알눈",
    80: "약한 소나기",
    81: "소나기",
    82: "강한 소나기",
    85: "약한 소낙눈",
    86: "강한 소낙눈",
    95: "뇌우",
    96: "약한 우박을 동반한 뇌우",
    99: "강한 우박을 동반한 뇌우",
  },
  unknown: "알 수 없음",
  outlook: (o, at) => {
    if (o.change === "soon") return `${at} ${WET[o.kind]}`;
    if (o.change === "start") return `${at}부터 ${WET[o.kind]}`;
    if (o.change === "stop") return `${at}까지 ${WET[o.kind]}`;
    return `앞으로 ${o.hours}시간 동안 ${o.kind ? WET[o.kind] : "강수 없음"}`;
  },
  cardinals: [
    "북",
    "북북동",
    "북동",
    "동북동",
    "동",
    "동남동",
    "남동",
    "남남동",
    "남",
    "남남서",
    "남서",
    "서남서",
    "서",
    "서북서",
    "북서",
    "북북서",
  ],
  measures: { feels: "체감", wind: "바람", humidity: "습도" },
  speed: { kmh: "km/h", ms: "m/s", mph: "mph" },
  precip: { metric: "mm", imperial: "인치" },
  credits: {
    weather: "날씨 데이터: Open-Meteo",
    places: "장소 이름 © OpenStreetMap contributors",
    cities: "도시 검색 © GeoNames",
  },
};
