import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const hi: WebText = {
  loading: {
    first: "मौसम की जानकारी लाई जा रही है",
    place: (place) => `लोड हो रहा है: ${place}`,
    location: "आपकी जगह लोड हो रही है",
    units: (symbol) => `${symbol} पर स्विच किया जा रहा है`,
    language: "भाषा बदली जा रही है",
    map: "मैप लोड हो रहा है",
  },
  errors: {
    notFound: "शहर नहीं मिला। कृपया नाम जांचें और फिर से कोशिश करें।",
    unavailable: "मौसम सेवा कुछ समय के लिए उपलब्ध नहीं है।",
    network: "नेटवर्क में गड़बड़ी। कृपया अपना कनेक्शन जांचें।",
  },
  navbar: {
    search: "शहर खोजें…",
    searchLabel: "शहर खोजें",
    searching: "खोजा जा रहा है…",
    submit: "खोजें",
    clear: "साफ़ करें",
    map: "मैप से जगह चुनें",
    tab: "एक्सटेंशन: नए टैब में आसमान",
  },
  toasts: {
    invalidCity: "कृपया शहर का सही नाम डालें।",
  },
  hero: {
    high: "अधिकतम",
    low: "न्यूनतम",
  },
  stats: {
    pressure: "वायुदाब",
    uv: "यूवी इंडेक्स",
    uvLevels: { low: "कम", moderate: "मध्यम", high: "ज़्यादा", veryHigh: "बहुत ज़्यादा", extreme: "अत्यधिक" },
    visibility: "दृश्यता",
    cloud: "बादल",
    precip: "वर्षा",
    dewPoint: "ओस बिंदु",
  },
  units: { hPa: "hPa", km: "किमी" },
  sun: { sunrise: "सूर्योदय", sunset: "सूर्यास्त" },
  hourly: {
    title: (hours) => plural("hi", hours, { one: `अगला ${hours} घंटा`, other: `अगले ${hours} घंटे` }),
    temperature: "तापमान",
  },
  weekly: {
    label: (days) => plural("hi", days, { one: `${days} दिन का पूर्वानुमान`, other: `${days} दिनों का पूर्वानुमान` }),
    precip: "वर्षा",
    uvMax: "अधिकतम यूवी",
  },
  footer: {
    updated: (time) => `Open-Meteo · ${time} पर अपडेट हुआ`,
    refresh: "मौसम रीफ़्रेश करें",
    source: "GitHub पर सोर्स कोड देखें",
    coords: (lat, lon) => `अक्षांश ${lat} · देशांतर ${lon}`,
  },
  map: {
    label: "मैप पर कोई जगह चुनें",
    closePanel: "मैप पैनल बंद करें",
    title: "जगह चुनें",
    selected: "चुनी गई",
    hint: "चुनने के लिए मैप पर क्लिक करें",
    confirm: "यह जगह इस्तेमाल करें",
  },
  settings: {
    glassHint: "कार्ड और पैनल में से आसमान कितना दिखता है।",
    qualityHint: "“ऑटो” फ़्रेम रेट गिरने पर क्वालिटी घटा देता है।",
  },
};
