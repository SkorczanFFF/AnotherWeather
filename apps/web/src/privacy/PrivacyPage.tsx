/**
 * Both apps' privacy policy (PRIVACY.md and PRIVACY.pl.md at the repository's root, read at build time) over the scene:
 * the weather of the place last shown in the app in this browser, else of the city of the browser's time zone. It asks
 * for no location.
 */

import { DEFAULT_PARALLAX } from "@aw/scene/core/quality";
import { mapToSceneParams } from "@aw/scene/params/sceneParams";
import { WeatherSceneContainer } from "@aw/scene/WeatherSceneContainer";
import { useGlassSpotlight } from "@aw/ui/hooks/useGlassSpotlight";
import { useSkyTime } from "@aw/ui/hooks/useSkyTime";
import { startTone } from "@aw/ui/last-sky";
import { applyLook, FRAME_RATES } from "@aw/ui/settings/model";
import { LangProvider } from "@aw/ui/text";
import { chosenLang, LANG_NAMES } from "@aw/weather/lang";
import { browserTimezone, DEFAULT_LOCATION } from "@aw/weather/place";
import { Analytics } from "@vercel/analytics/react";
import type React from "react";
import { useEffect, useMemo, useState } from "react";
import policyEn from "../../../../PRIVACY.md?raw";
import policyPl from "../../../../PRIVACY.pl.md?raw";
import { Brand } from "../components/brand/Brand";
import { Credits, SourceLink } from "../components/footer/Footer";
import { useSettings } from "../hooks/useSettings";
import { lastQuery, useWeather } from "../hooks/useWeather";
import type { WeatherQuery } from "../services/place";
import { type Block, isLanguageLink, MarkdownBlock, parseMarkdown } from "./markdown";
import "./PrivacyPage.scss";

type PolicyLang = "en" | "pl";
const LANGS: PolicyLang[] = ["en", "pl"];

/** The policy's head (its title, date and introduction) and its numbered parts, each a card. */
const cards = (md: string): Block[][] => {
  const parts: Block[][] = [[]];
  for (const block of parseMarkdown(md).filter((b) => !isLanguageLink(b))) {
    if (block.kind === "h2") parts.push([]);
    parts[parts.length - 1].push(block);
  }
  return parts;
};
const POLICY: Record<PolicyLang, Block[][]> = { en: cards(policyEn), pl: cards(policyPl) };

/** Why the sky behind is where it is. */
type SkyFrom = "last" | "zone" | "other";

const PAGE_TEXT: Record<PolicyLang, { languages: string; sky: Record<SkyFrom, string>; noLocation: string }> = {
  en: {
    languages: "Language",
    sky: {
      last: "Behind this page: the weather now in {place}, the place last shown in the app in this browser.",
      zone: "Behind this page: the weather now in {place}, the city your browser’s time zone is named after.",
      other: "Behind this page: the weather now in {place}.",
    },
    noLocation: "This page never asks for your location.",
  },
  pl: {
    languages: "Język",
    sky: {
      last: "W tle: aktualna pogoda, {place}. To miejsce ostatnio pokazane w aplikacji w tej przeglądarce.",
      zone: "W tle: aktualna pogoda, {place}. Od tego miasta nazwę ma strefa czasowa przeglądarki.",
      other: "W tle: aktualna pogoda, {place}.",
    },
    noLocation: "Ta strona nigdy nie pyta o lokalizację.",
  },
};

/** `?lang=` (the extension's link), else Polish for a Polish app, English for any other. */
const startLang = (appLang: string): PolicyLang => {
  const asked = new URLSearchParams(window.location.search).get("lang");
  if (asked === "en" || asked === "pl") return asked;
  return appLang === "pl" ? "pl" : "en";
};

/** A zone as this browser names it (Chrome: Asia/Calcutta for Asia/Kolkata). */
const sameZone = (zone: string): boolean => {
  try {
    return new Intl.DateTimeFormat("en", { timeZone: zone }).resolvedOptions().timeZone === browserTimezone();
  } catch {
    return false;
  }
};

export const PrivacyPage = (): React.ReactElement => {
  useGlassSpotlight();
  const { settings } = useSettings();
  const [lang, setLang] = useState<PolicyLang>(() => startLang(chosenLang(settings.lang)));
  const [query] = useState<WeatherQuery>(() => lastQuery() ?? { zone: browserTimezone() });
  const { weather, place, weatherUnits } = useWeather(query, settings.units, lang);
  const heldTime = useSkyTime(
    settings.sky,
    weather?.lat ?? DEFAULT_LOCATION.lat,
    weather?.lon ?? DEFAULT_LOCATION.lon,
    weather?.timezone || browserTimezone(),
  );
  const params = useMemo(
    () => mapToSceneParams(weather, weatherUnits, null, heldTime),
    [weather, weatherUnits, heldTime],
  );
  const { accent, glass } = settings;
  useEffect(() => applyLook({ accent, glass }), [accent, glass]);
  const [head, ...parts] = POLICY[lang];
  useEffect(() => {
    // Not applyLang: it would remember this page's direction for the app's next start.
    document.documentElement.lang = lang;
    document.documentElement.dir = "ltr";
    const title = head.find((block) => block.kind === "h1");
    if (title?.kind === "h1") document.title = title.text;
  }, [lang, head]);

  const pick = (next: PolicyLang) => (event: React.MouseEvent) => {
    event.preventDefault();
    setLang(next);
    window.history.replaceState(null, "", `?lang=${next}`);
  };

  const t = PAGE_TEXT[lang];
  const from: SkyFrom = !query.zone ? "last" : weather && sameZone(weather.timezone) ? "zone" : "other";
  const [before, after] = t.sky[from].split("{place}");

  return (
    <LangProvider value={lang}>
      <div className="App">
        {weather && (
          <WeatherSceneContainer
            params={params}
            quality={settings.quality === "auto" ? null : settings.quality}
            parallax={settings.parallax ? DEFAULT_PARALLAX : 0}
            frameRate={FRAME_RATES[settings.frameRate]}
            showPerf={false}
            lightningNonce={0}
          />
        )}
        <div className="shell">
          <header className="privacy-top" data-backdrop="top" data-tone={startTone("top")}>
            <Brand />
            <nav className="privacy-langs" aria-label={t.languages}>
              {LANGS.map((code) => (
                <a
                  key={code}
                  href={`?lang=${code}`}
                  lang={code}
                  aria-current={code === lang ? "true" : undefined}
                  onClick={pick(code)}
                >
                  {LANG_NAMES[code]}
                </a>
              ))}
            </nav>
          </header>
          <main className="privacy-main" data-scene-cover>
            {[head, ...parts].map((card, i) => (
              <section
                // Every part is a region of its own: the sky behind the page's top and its foot differ.
                key={`${lang}-${i}`}
                className={`policy-card${i === 0 ? " policy-head" : ""}`}
                data-backdrop={`policy-${i}`}
                data-tone={startTone(`policy-${i}`)}
              >
                {card.map((block, j) => (
                  <MarkdownBlock key={j} block={block} />
                ))}
              </section>
            ))}
            {place && (
              <p className="sky-note" data-backdrop="note" data-tone={startTone("note")}>
                {before}
                <strong>
                  {place.name}
                  {place.countryCode && `, ${place.countryCode}`}
                </strong>
                {after} {t.noLocation}
              </p>
            )}
            <footer className="footer" data-backdrop="footer" data-tone={startTone("footer")}>
              <Credits />
              <SourceLink />
            </footer>
          </main>
        </div>
        <Analytics />
      </div>
    </LangProvider>
  );
};
