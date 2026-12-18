/** BCP 47 tags. */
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

/** A language's variants as "Language (variant)", so they sort side by side. */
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

export const langDir = (lang: Lang): "rtl" | "ltr" => (lang === "ar" || lang === "he" ? "rtl" : "ltr");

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

export const browserLangs = (): Lang[] => [...new Set(browserTags().flatMap((tag) => langOf(tag) ?? []))];

export const browserLang = (): Lang => browserLangs()[0] ?? "en";

export type LangChoice = Lang | "auto";

export const chosenLang = (choice: LangChoice): Lang => (choice === "auto" ? browserLang() : choice);

/** The browser's own tag when it is that language (en-GB keeps its dates and clock). */
export const intlLocale = (lang: Lang): string => {
  const tag = browserTags().find((tag) => langOf(tag) === lang) ?? lang;
  // Latin digits, as the page writes its temperatures and speeds: Intl gives ar-SA's or ar-EG's times in Arabic ones.
  return lang === "ar" ? new Intl.Locale(tag, { numberingSystem: "latn" }).toString() : tag;
};

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export const plural = (lang: Lang, n: number, forms: PluralForms): string =>
  forms[new Intl.PluralRules(lang).select(n)] ?? forms.other;
