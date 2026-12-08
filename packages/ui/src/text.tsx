/** The page's language for everything under it, and this package's own words in it. */

import type { Lang } from "@yaw/weather/lang";
import { createContext, useContext } from "react";
import { cs } from "./locales/cs";
import { de } from "./locales/de";
import { en, type UiText } from "./locales/en";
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

const LangContext = createContext<Lang>("en");

/** Each app wraps its page in one, with the language it chose. */
export const LangProvider = LangContext.Provider;

export const useLang = (): Lang => useContext(LangContext);

const UI_TEXT: Record<Lang, UiText> = {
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

export const useUiText = (): UiText => UI_TEXT[useLang()];
