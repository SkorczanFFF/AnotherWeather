import { plural } from "../lang";
import type { WetKind } from "../outlook";
import { en, type WeatherText } from "./en";

const WET: Record<WetKind, string> = { drizzle: "Ψιχάλα", rain: "Βροχή", snow: "Χιόνι", thunder: "Καταιγίδες" };

// "τις 18:00" but "τη 1:00": only one o'clock is singular.
const theHour = (at: string): string => `${/^0?1\D/.test(at) ? "τη" : "τις"} ${at}`;

export const el: WeatherText = {
  codes: {
    0: "Αίθριος",
    1: "Κυρίως αίθριος",
    2: "Μερικώς νεφελώδης",
    3: "Συννεφιά",
    45: "Ομίχλη",
    48: "Ομίχλη με πάχνη",
    51: "Ασθενής ψιχάλα",
    53: "Μέτρια ψιχάλα",
    55: "Πυκνή ψιχάλα",
    56: "Ασθενής παγωμένη ψιχάλα",
    57: "Πυκνή παγωμένη ψιχάλα",
    61: "Ασθενής βροχή",
    63: "Μέτρια βροχή",
    65: "Ισχυρή βροχή",
    66: "Ασθενής παγωμένη βροχή",
    67: "Ισχυρή παγωμένη βροχή",
    71: "Ασθενής χιονόπτωση",
    73: "Μέτρια χιονόπτωση",
    75: "Ισχυρή χιονόπτωση",
    77: "Χιονόκοκκοι",
    80: "Ασθενείς μπόρες",
    81: "Μέτριες μπόρες",
    82: "Ραγδαίες μπόρες",
    85: "Ασθενείς μπόρες χιονιού",
    86: "Ισχυρές μπόρες χιονιού",
    95: "Καταιγίδα",
    96: "Καταιγίδα με ασθενές χαλάζι",
    99: "Καταιγίδα με ισχυρό χαλάζι",
  },
  unknown: "Άγνωστος καιρός",
  outlook: (o, at) => {
    if (o.change === "soon") return `${WET[o.kind]} ${at}`;
    if (o.change === "start") return `${WET[o.kind]} από ${theHour(at)}`;
    if (o.change === "stop") return `${WET[o.kind]} έως ${theHour(at)}`;
    const hours = plural("el", o.hours, { one: "την επόμενη ώρα", other: `τις επόμενες ${o.hours} ώρες` });
    return `${o.kind ? WET[o.kind] : "Χωρίς υετό"} ${hours}`;
  },
  cardinals: ["Β", "ΒΒΑ", "ΒΑ", "ΑΒΑ", "Α", "ΑΝΑ", "ΝΑ", "ΝΝΑ", "Ν", "ΝΝΔ", "ΝΔ", "ΔΝΔ", "Δ", "ΔΒΔ", "ΒΔ", "ΒΒΔ"],
  measures: { feels: "Αισθητή", wind: "Άνεμος", humidity: "Υγρασία" },
  speed: { kmh: "χλμ/ώ", ms: "μ/δ", mph: "mph" },
  precip: en.precip,
  credits: {
    weather: "Δεδομένα καιρού: Open-Meteo",
    places: "Ονόματα τοποθεσιών © OpenStreetMap contributors",
    cities: "Αναζήτηση πόλεων © GeoNames",
  },
};
