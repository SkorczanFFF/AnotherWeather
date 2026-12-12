import type { WmoCode } from "./codes";
import type { Lang } from "./lang";
import { ar } from "./locales/ar";
import { cs } from "./locales/cs";
import { da } from "./locales/da";
import { de } from "./locales/de";
import { el } from "./locales/el";
import { en, type WeatherText } from "./locales/en";
import { es } from "./locales/es";
import { es419 } from "./locales/es-419";
import { fi } from "./locales/fi";
import { fr } from "./locales/fr";
import { he } from "./locales/he";
import { hi } from "./locales/hi";
import { hu } from "./locales/hu";
import { id } from "./locales/id";
import { it } from "./locales/it";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { ms } from "./locales/ms";
import { nb } from "./locales/nb";
import { nl } from "./locales/nl";
import { pl } from "./locales/pl";
import { ptBR } from "./locales/pt-BR";
import { ptPT } from "./locales/pt-PT";
import { ro } from "./locales/ro";
import { ru } from "./locales/ru";
import { sk } from "./locales/sk";
import { sv } from "./locales/sv";
import { th } from "./locales/th";
import { tr } from "./locales/tr";
import { uk } from "./locales/uk";
import { vi } from "./locales/vi";
import { zhCN } from "./locales/zh-CN";
import { zhTW } from "./locales/zh-TW";

export const WEATHER_TEXT: Record<Lang, WeatherText> = {
  en,
  pl,
  fr,
  it,
  de,
  es,
  "es-419": es419,
  "pt-BR": ptBR,
  "pt-PT": ptPT,
  ru,
  uk,
  ja,
  ko,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  tr,
  cs,
  sk,
  hu,
  sv,
  nb,
  da,
  fi,
  nl,
  ro,
  el,
  id,
  ms,
  vi,
  th,
  hi,
  ar,
  he,
};

/** A WMO code's label, e.g. "Partly cloudy". */
export const codeLabel = (code: number, lang: Lang): string => {
  const text = WEATHER_TEXT[lang];
  return text.codes[Math.floor(code) as WmoCode] ?? text.unknown;
};
