/** The languages both apps speak, by BCP 47 tag. English is the source of every text. */
export const LANGS = [
  "en",
  "pl",
  "fr",
  "it",
  "de",
  "es",
  "es-MX",
  "pt-BR",
  "ru",
  "uk",
  "ja",
  "ko",
  "zh-CN",
  "tr",
  "cs",
  "sk",
  "hu",
  "sv",
  "nb",
  "fi",
] as const;
export type Lang = (typeof LANGS)[number];

/** Each language named in itself. */
export const LANG_NAMES: Record<Lang, string> = {
  en: "English",
  pl: "Polski",
  fr: "Français",
  it: "Italiano",
  de: "Deutsch",
  es: "Español (España)",
  "es-MX": "Español (México)",
  "pt-BR": "Português (Brasil)",
  ru: "Русский",
  uk: "Українська",
  ja: "日本語",
  ko: "한국어",
  "zh-CN": "简体中文",
  tr: "Türkçe",
  cs: "Čeština",
  sk: "Slovenčina",
  hu: "Magyar",
  sv: "Svenska",
  nb: "Norsk bokmål",
  fi: "Suomi",
};

/**
 * A browser's language tag as one of ours: Spanish outside Spain reads Mexico's, any Portuguese Brazil's,
 * every Norwegian bokmål; traditional Chinese has none.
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
      return locale.region === "ES" ? "es" : "es-MX";
    case "pt":
      return "pt-BR";
    case "zh":
      return locale.script === "Hans" ? "zh-CN" : undefined;
    case "no":
    case "nn":
      return "nb";
    default:
      return LANGS.find((lang) => lang === locale.language);
  }
}

const browserTags = (): readonly string[] => (navigator.languages?.length ? navigator.languages : [navigator.language]);

/** The first of the browser's languages that is one of ours; English when none is. */
export const browserLang = (): Lang =>
  browserTags()
    .map(langOf)
    .find((lang) => lang !== undefined) ?? "en";

/** A language picked, or the browser's own. */
export type LangChoice = Lang | "auto";

export const chosenLang = (choice: LangChoice): Lang => (choice === "auto" ? browserLang() : choice);

/** Intl's locale for `lang`: the browser's own tag when it is that language (en-GB keeps its dates and clock). */
export const intlLocale = (lang: Lang): string => browserTags().find((tag) => langOf(tag) === lang) ?? lang;

type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** The form that goes with `n` in `lang`: Polish, Czech or Russian have three or four. */
export const plural = (lang: Lang, n: number, forms: PluralForms): string =>
  forms[new Intl.PluralRules(lang).select(n)] ?? forms.other;
