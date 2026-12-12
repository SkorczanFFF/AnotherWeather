/** The app's own words in every language. */

import { useLang } from "@aw/ui/text";
import type { Lang } from "@aw/weather/lang";
import { ar } from "./locales/ar";
import { cs } from "./locales/cs";
import { da } from "./locales/da";
import { de } from "./locales/de";
import { el } from "./locales/el";
import { en, type WebText } from "./locales/en";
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

export const WEB_TEXT: Record<Lang, WebText> = {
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

export const useText = (): WebText => WEB_TEXT[useLang()];
