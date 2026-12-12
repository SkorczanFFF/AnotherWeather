import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "טפטוף", rain: "גשם", snow: "שלג", thunder: "סופות רעמים" };

const nextHours = (n: number): string =>
  plural("he", n, {
    one: "במשך השעה הקרובה",
    two: "במשך השעתיים הקרובות",
    other: `במשך ${n} השעות הקרובות`,
  });

export const he: WeatherText = {
  codes: {
    0: "בהיר",
    1: "בהיר ברובו",
    2: "מעונן חלקית",
    3: "מעונן",
    45: "ערפל",
    48: "ערפל קופא",
    51: "טפטוף קל",
    53: "טפטוף מתון",
    55: "טפטוף חזק",
    56: "טפטוף קופא קל",
    57: "טפטוף קופא חזק",
    61: "גשם קל",
    63: "גשם מתון",
    65: "גשם חזק",
    66: "גשם קופא קל",
    67: "גשם קופא חזק",
    71: "שלג קל",
    73: "שלג מתון",
    75: "שלג כבד",
    77: "גרגירי שלג",
    80: "ממטרים קלים",
    81: "ממטרים מתונים",
    82: "ממטרים עזים",
    85: "ממטרי שלג קלים",
    86: "ממטרי שלג כבדים",
    95: "סופת רעמים",
    96: "סופת רעמים עם ברד קל",
    99: "סופת רעמים עם ברד כבד",
  },
  unknown: "לא ידוע",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} החל מ-${at}`;
    if (o.change === "stop") return `${WET[o.kind]} עד ${at}`;
    return `${o.kind ? WET[o.kind] : "ללא משקעים"} ${nextHours(o.hours)}`;
  },
  // Hebrew forecasts name the wind by the eight points.
  cardinals: ["צפון", "צפון-מזרח", "מזרח", "דרום-מזרח", "דרום", "דרום-מערב", "מערב", "צפון-מערב"],
  measures: { feels: "מורגש", wind: "רוח", humidity: "לחות" },
  speed: { kmh: "קמ״ש", ms: "מ׳/שנ׳", mph: "מייל/ש׳" },
  precip: { metric: "מ״מ", imperial: "אינץ׳" },
  credits: {
    weather: "נתוני מזג אוויר: Open-Meteo",
    places: "שמות מקומות © OpenStreetMap contributors",
    cities: "חיפוש ערים © GeoNames",
  },
};
