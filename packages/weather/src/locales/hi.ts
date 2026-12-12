import { plural } from "../lang";
import type { WetKind } from "../outlook";
import type { WeatherText } from "./en";

const WET: Record<WetKind, string> = {
  drizzle: "बूंदाबांदी",
  rain: "बारिश",
  snow: "बर्फ़बारी",
  thunder: "आंधी-तूफ़ान",
};

const nextHours = (n: number): string => plural("hi", n, { one: `अगले ${n} घंटे तक`, other: `अगले ${n} घंटों तक` });

export const hi: WeatherText = {
  codes: {
    0: "साफ़ आसमान",
    1: "ज़्यादातर साफ़",
    2: "आंशिक रूप से बादल",
    3: "घने बादल",
    45: "कोहरा",
    48: "पाले वाला कोहरा",
    51: "हल्की बूंदाबांदी",
    53: "मध्यम बूंदाबांदी",
    55: "तेज़ बूंदाबांदी",
    56: "हल्की जमने वाली बूंदाबांदी",
    57: "तेज़ जमने वाली बूंदाबांदी",
    61: "हल्की बारिश",
    63: "मध्यम बारिश",
    65: "भारी बारिश",
    66: "हल्की जमने वाली बारिश",
    67: "भारी जमने वाली बारिश",
    71: "हल्की बर्फ़बारी",
    73: "मध्यम बर्फ़बारी",
    75: "भारी बर्फ़बारी",
    77: "बर्फ़ के कण",
    80: "बारिश की हल्की बौछारें",
    81: "बारिश की मध्यम बौछारें",
    82: "बारिश की बहुत तेज़ बौछारें",
    85: "बर्फ़ की हल्की बौछारें",
    86: "बर्फ़ की भारी बौछारें",
    95: "आंधी-तूफ़ान",
    96: "हल्के ओलों के साथ आंधी-तूफ़ान",
    99: "भारी ओलों के साथ आंधी-तूफ़ान",
  },
  unknown: "अज्ञात",
  outlook: (o, at) => {
    if (o.change === "soon") return `${at} ${WET[o.kind]}`;
    if (o.change === "start") return `${at} से ${WET[o.kind]}`;
    if (o.change === "stop") return `${at} तक ${WET[o.kind]}`;
    return `${nextHours(o.hours)} ${o.kind ? WET[o.kind] : "सूखा मौसम"}`;
  },
  // Hindi forecasts name eight points.
  cardinals: ["उत्तर", "उत्तर-पूर्व", "पूर्व", "दक्षिण-पूर्व", "दक्षिण", "दक्षिण-पश्चिम", "पश्चिम", "उत्तर-पश्चिम"],
  measures: { feels: "महसूस", wind: "हवा", humidity: "नमी" },
  speed: { kmh: "किमी/घं", ms: "मी/से", mph: "मील/घं" },
  precip: { metric: "मिमी", imperial: "इंच" },
  credits: {
    weather: "मौसम का डेटा: Open-Meteo",
    places: "जगहों के नाम © OpenStreetMap contributors",
    cities: "शहर की खोज © GeoNames",
  },
};
