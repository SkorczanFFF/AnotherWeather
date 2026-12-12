/** The languages both apps speak, by BCP 47 tag. English is the source of every text. */
export const LANGS = [
  "en",
  "pl",
  "fr",
  "it",
  "de",
  "es",
  "es-419",
  "pt-BR",
  "pt-PT",
  "ru",
  "uk",
  "ja",
  "ko",
  "zh-CN",
  "zh-TW",
  "tr",
  "cs",
  "sk",
  "hu",
  "sv",
  "nb",
  "da",
  "fi",
  "nl",
  "ro",
  "el",
  "id",
  "ms",
  "vi",
  "th",
  "hi",
  "ar",
  "he",
] as const;
export type Lang = (typeof LANGS)[number];

/** Each language named in itself; a language's variants as "Language (variant)", so they sort side by side. */
export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  pl: "Polski",
  fr: "Français",
  it: "Italiano",
  de: "Deutsch",
  es: "Español (España)",
  "es-419": "Español (Latinoamérica)",
  "pt-BR": "Português (Brasil)",
  "pt-PT": "Português (Portugal)",
  ru: "Русский",
  uk: "Українська",
  ja: "日本語",
  ko: "한국어",
  "zh-CN": "中文（简体）",
  "zh-TW": "中文（繁體）",
  tr: "Türkçe",
  cs: "Čeština",
  sk: "Slovenčina",
  hu: "Magyar",
  sv: "Svenska",
  nb: "Norsk bokmål",
  da: "Dansk",
  fi: "Suomi",
  nl: "Nederlands",
  ro: "Română",
  el: "Ελληνικά",
  id: "Bahasa Indonesia",
  ms: "Bahasa Melayu",
  vi: "Tiếng Việt",
  th: "ไทย",
  hi: "हिन्दी",
  ar: "العربية",
  he: "עברית",
};

/** Written right to left: the page mirrors its layout, its time axes included. */
export const langDir = (lang: Lang): "rtl" | "ltr" => (lang === "ar" || lang === "he" ? "rtl" : "ltr");

/**
 * A browser's language tag as one of ours: Spanish outside Spain reads Latin America's, Portuguese outside Brazil
 * Portugal's, Chinese its script's, every Norwegian bokmål.
 */
function langOf(tag: string): Lang | undefined {
  let locale: Intl.Locale;
  try {
    locale = new Intl.Locale(tag).maximize();
  } catch {
    return undefined;
  }
  switch (locale.language) {
    case "es":
      return locale.region === "ES" ? "es" : "es-419";
    case "pt":
      return locale.region === "BR" ? "pt-BR" : "pt-PT";
    case "zh":
      return locale.script === "Hant" ? "zh-TW" : "zh-CN";
    case "no":
    case "nn":
      return "nb";
    default:
      return LANGS.find((lang) => lang === locale.language);
  }
}

const browserTags = (): readonly string[] => (navigator.languages?.length ? navigator.languages : [navigator.language]);

/** The browser's languages that are ours, in its order, each once. */
export const browserLangs = (): Lang[] => [...new Set(browserTags().flatMap((tag) => langOf(tag) ?? []))];

/** The first of the browser's languages that is one of ours; English when none is. */
export const browserLang = (): Lang => browserLangs()[0] ?? "en";

/** A language picked, or the browser's own. */
export type LangChoice = Lang | "auto";

export const chosenLang = (choice: LangChoice): Lang => (choice === "auto" ? browserLang() : choice);

/** Intl's locale for `lang`: the browser's own tag when it is that language (en-GB keeps its dates and clock). */
export const intlLocale = (lang: Lang): string => {
  const tag = browserTags().find((tag) => langOf(tag) === lang) ?? lang;
  // Latin digits, as the page writes its temperatures and speeds: Intl gives ar-SA's or ar-EG's times in Arabic ones.
  return lang === "ar" ? new Intl.Locale(tag, { numberingSystem: "latn" }).toString() : tag;
};

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** The form that goes with `n` in `lang`: Polish, Czech or Russian have three or four. */
export const plural = (lang: Lang, n: number, forms: PluralForms): string =>
  forms[new Intl.PluralRules(lang).select(n)] ?? forms.other;
