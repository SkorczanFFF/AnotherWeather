import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "رذاذ", rain: "أمطار", snow: "ثلوج", thunder: "عواصف رعدية" };

const nextHours = (n: number): string =>
  plural("ar", n, {
    zero: `طوال الـ${n} ساعة القادمة`,
    one: "طوال الساعة القادمة",
    two: "طوال الساعتين القادمتين",
    few: `طوال الـ${n} ساعات القادمة`,
    many: `طوال الـ${n} ساعة القادمة`,
    other: `طوال الـ${n} ساعة القادمة`,
  });

export const ar: WeatherText = {
  codes: {
    0: "سماء صافية",
    1: "سماء صافية غالبًا",
    2: "غائم جزئيًا",
    3: "غائم كليًا",
    45: "ضباب",
    48: "ضباب متجمد",
    51: "رذاذ خفيف",
    53: "رذاذ معتدل",
    55: "رذاذ كثيف",
    56: "رذاذ متجمد خفيف",
    57: "رذاذ متجمد كثيف",
    61: "أمطار خفيفة",
    63: "أمطار معتدلة",
    65: "أمطار غزيرة",
    66: "أمطار متجمدة خفيفة",
    67: "أمطار متجمدة غزيرة",
    71: "تساقط ثلوج خفيف",
    73: "تساقط ثلوج معتدل",
    75: "تساقط ثلوج كثيف",
    77: "حبيبات ثلجية",
    80: "زخات مطر خفيفة",
    81: "زخات مطر معتدلة",
    82: "زخات مطر غزيرة جدًا",
    85: "زخات ثلج خفيفة",
    86: "زخات ثلج كثيفة",
    95: "عاصفة رعدية",
    96: "عاصفة رعدية مع بَرَد خفيف",
    99: "عاصفة رعدية مع بَرَد كثيف",
  },
  unknown: "غير معروف",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} اعتبارًا من ${at}`;
    if (o.change === "stop") return `${WET[o.kind]} حتى ${at}`;
    return `${o.kind ? WET[o.kind] : "طقس جاف"} ${nextHours(o.hours)}`;
  },
  // Arabic forecasts name the wind by the eight points.
  cardinals: ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"],
  measures: { feels: "المحسوسة", wind: "الرياح", humidity: "الرطوبة" },
  speed: { kmh: "كم/س", ms: "م/ث", mph: "ميل/س" },
  precip: { metric: "مم", imperial: "بوصة" },
  credits: {
    weather: "بيانات الطقس من Open-Meteo",
    places: "أسماء الأماكن © OpenStreetMap contributors",
    cities: "البحث عن المدن © GeoNames",
  },
};
