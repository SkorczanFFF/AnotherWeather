import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const he: WebText = {
  loading: {
    first: "טוען את מזג האוויר",
    place: (place) => `טוען את ${place}`,
    location: "טוען את המיקום שלך",
    units: (symbol) => `עובר ל-${symbol}`,
    language: "מחליף שפה",
    map: "טוען את המפה",
  },
  errors: {
    notFound: "העיר לא נמצאה. יש לבדוק את השם ולנסות שוב.",
    unavailable: "שירות מזג האוויר אינו זמין כרגע.",
    network: "שגיאת רשת. יש לבדוק את החיבור לאינטרנט.",
  },
  navbar: {
    search: "חיפוש עיר…",
    searchLabel: "חיפוש עיר",
    searching: "מחפש…",
    submit: "חיפוש",
    clear: "ניקוי",
    map: "בחירת מיקום מהמפה",
    tab: "תוסף: השמיים בכרטיסייה חדשה",
  },
  toasts: {
    invalidCity: "יש להזין שם עיר תקין.",
  },
  hero: {
    high: "מקס׳",
    low: "מינ׳",
  },
  stats: {
    pressure: "לחץ אוויר",
    uv: "מדד UV",
    uvLevels: { low: "נמוך", moderate: "בינוני", high: "גבוה", veryHigh: "גבוה מאוד", extreme: "קיצוני" },
    visibility: "ראות",
    cloud: "כיסוי עננים",
    precip: "משקעים",
    dewPoint: "נקודת טל",
  },
  units: { hPa: "hPa", km: "ק״מ" },
  sun: { sunrise: "זריחה", sunset: "שקיעה" },
  hourly: {
    title: (hours) =>
      plural("he", hours, {
        one: "השעה הקרובה",
        two: "השעתיים הקרובות",
        other: `${hours} השעות הקרובות`,
      }),
    temperature: "טמפרטורה",
  },
  weekly: {
    label: (days) => plural("he", days, { one: "תחזית ליום אחד", two: "תחזית ליומיים", other: `תחזית ל-${days} ימים` }),
    precip: "משקעים",
    uvMax: "UV מרבי",
  },
  footer: {
    updated: (time) => `Open-Meteo · עודכן: ${time}`,
    refresh: "רענון מזג האוויר",
    source: "צפייה בקוד המקור ב-GitHub",
    coords: (lat, lon) => `קו רוחב ${lat} · קו אורך ${lon}`,
  },
  map: {
    label: "בחירת מיקום במפה",
    closePanel: "סגירת חלונית המפה",
    title: "בחירת מיקום",
    selected: "נבחר",
    hint: "לוחצים על המפה כדי לבחור",
    confirm: "שימוש במיקום הזה",
  },
  settings: {
    glassHint: "כמה מהשמיים נראים דרך הכרטיסים והחלוניות.",
    qualityHint: "במצב אוטומטי האיכות יורדת כשקצב הפריימים נופל.",
  },
};
