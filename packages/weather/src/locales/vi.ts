import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Mưa phùn", rain: "Mưa", snow: "Tuyết rơi", thunder: "Dông" };

export const vi: WeatherText = {
  codes: {
    0: "Trời quang",
    1: "Ít mây",
    2: "Có mây",
    3: "Trời âm u",
    45: "Sương mù",
    48: "Sương mù kèm sương muối",
    51: "Mưa phùn nhẹ",
    53: "Mưa phùn vừa",
    55: "Mưa phùn dày",
    56: "Mưa phùn đóng băng nhẹ",
    57: "Mưa phùn đóng băng dày",
    61: "Mưa nhỏ",
    63: "Mưa vừa",
    65: "Mưa to",
    66: "Mưa đóng băng nhỏ",
    67: "Mưa đóng băng to",
    71: "Tuyết rơi nhẹ",
    73: "Tuyết rơi vừa",
    75: "Tuyết rơi dày",
    77: "Tuyết hạt",
    80: "Mưa rào nhẹ",
    81: "Mưa rào vừa",
    82: "Mưa rào rất to",
    85: "Tuyết rơi từng đợt nhẹ",
    86: "Tuyết rơi từng đợt dày",
    95: "Dông",
    96: "Dông kèm mưa đá nhỏ",
    99: "Dông kèm mưa đá lớn",
  },
  unknown: "Không xác định",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} từ ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} cho đến ${at}`;
    return `${o.kind ? WET[o.kind] : "Khô ráo"} suốt ${o.hours} giờ tới`;
  },
  cardinals: ["B", "BĐB", "ĐB", "ĐĐB", "Đ", "ĐĐN", "ĐN", "NĐN", "N", "NTN", "TN", "TTN", "T", "TTB", "TB", "BTB"],
  measures: { feels: "Cảm giác như", wind: "Gió", humidity: "Độ ẩm" },
  speed: en.speed,
  precip: en.precip,
  credits: {
    weather: "Dữ liệu thời tiết từ Open-Meteo",
    places: "Tên địa điểm © OpenStreetMap contributors",
    cities: "Tìm kiếm thành phố © GeoNames",
  },
};
