import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const el: WebText = {
  loading: {
    first: "Λήψη καιρού",
    place: (place) => `Φόρτωση: ${place}`,
    location: "Φόρτωση της τοποθεσίας σας",
    units: (symbol) => `Αλλαγή σε ${symbol}`,
    language: "Αλλαγή γλώσσας",
    map: "Φόρτωση χάρτη",
  },
  errors: {
    notFound: "Η πόλη δεν βρέθηκε. Ελέγξτε το όνομα και δοκιμάστε ξανά.",
    unavailable: "Η υπηρεσία καιρού είναι προσωρινά μη διαθέσιμη.",
    network: "Σφάλμα δικτύου. Ελέγξτε τη σύνδεσή σας.",
  },
  navbar: {
    search: "Αναζήτηση πόλης…",
    searchLabel: "Αναζήτηση πόλης",
    searching: "Αναζήτηση…",
    submit: "Αναζήτηση",
    clear: "Εκκαθάριση",
    map: "Επιλογή τοποθεσίας στον χάρτη",
  },
  toasts: {
    invalidCity: "Εισαγάγετε ένα έγκυρο όνομα πόλης.",
  },
  hero: {
    high: "Μέγ.",
    low: "Ελάχ.",
  },
  stats: {
    pressure: "Πίεση",
    uv: "Δείκτης UV",
    uvLevels: { low: "χαμηλός", moderate: "μέτριος", high: "υψηλός", veryHigh: "πολύ υψηλός", extreme: "ακραίος" },
    visibility: "Ορατότητα",
    cloud: "Νεφοκάλυψη",
    precip: "Υετός",
    dewPoint: "Σημείο δρόσου",
  },
  units: { hPa: "hPa", km: "χλμ" },
  sun: { sunrise: "Ανατολή", sunset: "Δύση" },
  hourly: {
    title: (hours) => plural("el", hours, { one: "Επόμενη ώρα", other: `Επόμενες ${hours} ώρες` }),
    temperature: "Θερμοκρασία",
  },
  weekly: {
    label: (days) => `Πρόγνωση ${days} ${plural("el", days, { one: "ημέρας", other: "ημερών" })}`,
    precip: "Υετός",
    uvMax: "Μέγ. UV",
  },
  footer: {
    updated: (time) => `Open-Meteo · Ενημέρωση: ${time}`,
    refresh: "Ανανέωση καιρού",
    source: "Προβολή κώδικα στο GitHub",
    coords: (lat, lon) => `Γ. πλάτος ${lat} · Γ. μήκος ${lon}`,
  },
  map: {
    label: "Επιλέξτε τοποθεσία στον χάρτη",
    closePanel: "Κλείσιμο πλαισίου χάρτη",
    title: "Επιλογή τοποθεσίας",
    selected: "Επιλογή",
    hint: "Κάντε κλικ στον χάρτη για να επιλέξετε",
    confirm: "Χρήση αυτής της τοποθεσίας",
  },
  settings: {
    languageAuto: "Όπως στο πρόγραμμα περιήγησης",
    glassHint: "Πόσος ουρανός φαίνεται μέσα από τις κάρτες και τα πάνελ.",
    qualityHint: "Η αυτόματη ποιότητα κατεβαίνει ένα επίπεδο όταν πέφτουν τα καρέ.",
  },
};
