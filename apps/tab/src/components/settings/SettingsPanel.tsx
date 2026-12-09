import type { QualityTier } from "@yaw/scene/core/quality";
import { Choice, Select, Swatches, Toggle } from "@yaw/ui/controls";
import { GlassDialog } from "@yaw/ui/glass-dialog";
import { PlacePicker } from "@yaw/ui/place-picker";
import { useLang } from "@yaw/ui/text";
import { formatCountry } from "@yaw/weather/format";
import { LANG_NAMES } from "@yaw/weather/lang";
import { WEATHER_TEXT } from "@yaw/weather/text";
import type { Place } from "@yaw/weather/types";
import { UNITS } from "@yaw/weather/units";
import type React from "react";
import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { ACCENT_HUES, type Accent, placeName, type Settings, savePlace, saveSettings } from "../../hooks/useSettings";
import { extensionVersion } from "../../platform/version";
import { useText } from "../../text";
import "./SettingsPanel.scss";

/** Each accent as the panel shows it: every accent's lightness and chroma, with the choice's hue. */
const ACCENT_COLORS = {
  none: "linear-gradient(135deg, white 50%, black 50%)",
  ...Object.fromEntries(
    Object.entries(ACCENT_HUES).map(([accent, hue]) => [accent, `oklch(var(--warm-l) var(--accent-c) ${hue})`]),
  ),
} as Record<Accent, string>;

/** Thematic, in this order; every panel stays laid out, so the dialog keeps the tallest one's height. */
const TABS = ["general", "page", "scene", "about"] as const;

type Tab = (typeof TABS)[number];

const SOURCE_CODE = "https://github.com/SkorczanFFF/YetAnotherWeatherApp";
const CC_BY = "https://creativecommons.org/licenses/by/4.0/";
/** Where the page's data comes from, with each licence in full: the page's own credits are the short form. */
const SOURCES = [
  { label: "forecast", name: "Open-Meteo", href: "https://open-meteo.com/", licence: "CC BY 4.0", licenceHref: CC_BY },
  {
    label: "placeNames",
    name: "© OpenStreetMap contributors",
    href: "https://www.openstreetmap.org/copyright",
    licence: "ODbL",
    licenceHref: "https://opendatacommons.org/licenses/odbl/",
  },
  {
    label: "citySearch",
    name: "GeoNames",
    href: "https://www.geonames.org/",
    licence: "CC BY 4.0",
    licenceHref: CC_BY,
  },
] as const;

export function SettingsPanel({
  settings,
  autoTier,
  opener,
  onClose,
}: {
  settings: Settings;
  /** The scene's auto tier now, shown under the quality while it is auto. */
  autoTier: QualityTier | null;
  /** The gear it grows out of. */
  opener: RefObject<HTMLElement | null>;
  onClose: () => void;
}): React.ReactElement {
  const lang = useLang();
  const t = useText().settings;
  const id = useId();
  const [tab, setTab] = useState<Tab>("general");
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  // Arrows, Home and End move between the tabs and open each (the WAI-ARIA tabs pattern).
  const onTabKey = (e: React.KeyboardEvent) => {
    const at = TABS.indexOf(tab);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + TABS.length) % TABS.length;
    setTab(TABS[next]);
    tabButtons.current[next]?.focus();
  };
  const panel = (name: Tab) => ({
    id: `${id}-${name}-panel`,
    role: "tabpanel",
    "aria-labelledby": `${id}-${name}`,
    className: "settings-group",
    inert: tab !== name,
    style: { "--i": TABS.indexOf(name) } as React.CSSProperties,
  });
  // A unit symbol, then the speed unit as the language writes it.
  const unitsLabels: Record<Settings["units"], string> = {
    metric: `${UNITS.metric.tempSymbol}, ${WEATHER_TEXT[lang].speed.metric}`,
    imperial: `${UNITS.imperial.tempSymbol}, ${WEATHER_TEXT[lang].speed.imperial}`,
  };
  // Shown at once; storage confirms each value a moment later, in every tab.
  const [pending, setPending] = useState<Partial<Settings>>({});
  const [failed, setFailed] = useState(false);
  const dropPending = (done: (key: keyof Settings, value: unknown) => boolean) =>
    setPending((prev) =>
      Object.fromEntries(Object.entries(prev).filter(([key, value]) => !done(key as keyof Settings, value))),
    );
  useEffect(() => dropPending((key, value) => settings[key] === value), [settings]);
  const shown = { ...settings, ...pending };
  const save = (patch: Partial<Settings>) => {
    setFailed(false);
    setPending((prev) => ({ ...prev, ...patch }));
    saveSettings(patch).catch((err) => {
      console.error("Settings not saved:", err);
      dropPending((key, value) => patch[key] === value);
      setFailed(true);
    });
  };

  const [changingPlace, setChangingPlace] = useState(false);
  const placeInput = useRef<HTMLInputElement>(null);
  const changeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (changingPlace) placeInput.current?.focus();
  }, [changingPlace]);
  const closePicker = () => {
    setChangingPlace(false);
    changeButton.current?.focus();
  };
  const pickPlace = async (place: Place) => {
    await savePlace(place, lang);
    closePicker();
  };

  const place = settings.location;
  return (
    <GlassDialog label={t.title} heading side="left" opener={opener} onClose={onClose} className="settings-panel">
      <div
        className="settings-tabs"
        role="tablist"
        aria-label={t.title}
        style={{ "--tab": TABS.indexOf(tab), "--tabs": TABS.length } as React.CSSProperties}
        onKeyDown={onTabKey}
      >
        {TABS.map((name, i) => (
          <button
            key={name}
            ref={(el) => {
              tabButtons.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-${name}`}
            aria-selected={tab === name}
            aria-controls={`${id}-${name}-panel`}
            tabIndex={tab === name ? 0 : -1}
            onClick={() => setTab(name)}
          >
            {t.tabs[name]}
          </button>
        ))}
      </div>

      <div className="settings-panels" style={{ "--tab": TABS.indexOf(tab) } as React.CSSProperties}>
        <section {...panel("general")}>
          <div className="control-row">
            <span className="control-label">
              {t.place}
              {place && (
                <span className="settings-place">
                  {placeName(place, lang)}
                  {place.countryCode && <span>, {formatCountry(place.countryCode, lang)}</span>}
                </span>
              )}
            </span>
            <button
              ref={changeButton}
              type="button"
              className="settings-text-button"
              aria-expanded={changingPlace}
              onClick={() => setChangingPlace((open) => !open)}
            >
              {changingPlace ? t.cancel : t.change}
            </button>
          </div>
          {changingPlace && (
            // biome-ignore lint/a11y/noStaticElementInteractions: catches Escape from the picker, so it cancels the place change and useDialogFocus never hears it
            <div
              onKeyDown={(e) => {
                if (e.key !== "Escape") return;
                e.stopPropagation();
                closePicker();
              }}
            >
              <PlacePicker onPick={pickPlace} inputRef={placeInput} />
            </div>
          )}
          <Choice label={t.units} value={shown.units} labels={unitsLabels} onChange={(units) => save({ units })} />
          <Select
            label={t.language}
            value={shown.lang}
            labels={{ auto: t.languageAuto, ...LANG_NAMES }}
            onChange={(next) => save({ lang: next })}
          />
          <Choice
            label={t.time}
            value={shown.timeFormat}
            labels={t.timeFormats}
            onChange={(timeFormat) => save({ timeFormat })}
          />
        </section>

        <section {...panel("page")}>
          <Toggle label={t.clock} checked={shown.clock} onChange={(clock) => save({ clock })} />
          <Toggle
            label={t.googleLinks}
            hint={t.googleLinksHint}
            checked={shown.googleLinks}
            onChange={(googleLinks) => save({ googleLinks })}
          />
          <Swatches
            label={t.accent}
            value={shown.accent}
            colors={ACCENT_COLORS}
            labels={t.accents}
            onChange={(accent) => save({ accent })}
          />
        </section>

        <section {...panel("scene")}>
          <Choice
            label={t.sky}
            hint={t.skyHint}
            value={shown.sky}
            labels={t.skies}
            onChange={(sky) => save({ sky })}
            wide
          />
          <Choice
            label={t.quality}
            hint={
              shown.quality === "auto" && autoTier
                ? `${t.qualityHint} ${t.qualityNow(t.qualities[autoTier])}`
                : t.qualityHint
            }
            value={shown.quality}
            labels={t.qualities}
            onChange={(quality) => save({ quality })}
            wide
          />
          <Choice
            label={t.frameRate}
            hint={t.frameRateHint}
            value={shown.frameRate}
            labels={t.frameRates}
            onChange={(frameRate) => save({ frameRate })}
            wide
          />
          <Toggle
            label={t.parallax}
            hint={t.parallaxHint}
            checked={shown.parallax}
            onChange={(parallax) => save({ parallax })}
          />
        </section>

        <section {...panel("about")}>
          <div className="control-row">
            <span className="control-label">{t.source}</span>
            <span className="settings-links">
              <a href={SOURCE_CODE}>GitHub</a>
            </span>
          </div>
          {SOURCES.map((source) => (
            <div key={source.label} className="control-row">
              <span className="control-label">{t[source.label]}</span>
              <span className="settings-links">
                <a href={source.href}>{source.name}</a>
                <a href={source.licenceHref} className="settings-licence">
                  {source.licence}
                </a>
              </span>
            </div>
          ))}
          {extensionVersion && <p className="settings-version">Yet Another Weather Tab {extensionVersion}</p>}
        </section>
      </div>

      {failed && (
        <p className="settings-error" role="status">
          {t.failed}
        </p>
      )}
      {/* Hidden, not gone, on About (nothing there syncs): the dialog keeps its height. */}
      <p className="settings-note" style={tab === "about" ? { visibility: "hidden" } : undefined}>
        {t.note}
      </p>
    </GlassDialog>
  );
}
