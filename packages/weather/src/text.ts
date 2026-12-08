/** The weather's own words in every language: the WMO labels, the outlook, compass points, speed units. */

import type { WmoCode } from "./codes";
import type { Lang } from "./lang";
import { cs } from "./locales/cs";
import { de } from "./locales/de";
import { en, type WeatherText } from "./locales/en";
import { es } from "./locales/es";
import { esMX } from "./locales/es-MX";
import { fi } from "./locales/fi";
import { fr } from "./locales/fr";
import { hu } from "./locales/hu";
import { it } from "./locales/it";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { nb } from "./locales/nb";
import { pl } from "./locales/pl";
import { ptBR } from "./locales/pt-BR";
import { ru } from "./locales/ru";
import { sk } from "./locales/sk";
import { sv } from "./locales/sv";
import { tr } from "./locales/tr";
import { uk } from "./locales/uk";
import { zhCN } from "./locales/zh-CN";

export const WEATHER_TEXT: Record<Lang, WeatherText> = {
  en,
  pl,
  fr,
  it,
  de,
  es,
  "es-MX": esMX,
  "pt-BR": ptBR,
  ru,
  uk,
  ja,
  ko,
  "zh-CN": zhCN,
  tr,
  cs,
  sk,
  hu,
  sv,
  nb,
  fi,
};

/** A WMO code's label, e.g. "Partly cloudy". */
export const codeLabel = (code: number, lang: Lang): string => {
  const text = WEATHER_TEXT[lang];
  return text.codes[Math.floor(code) as WmoCode] ?? text.unknown;
};
