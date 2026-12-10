import type { QualityTier } from "@yaw/scene/core/quality";
import { Choice, Select, Swatches, Toggle } from "@yaw/ui/controls";
import { GlassDialog } from "@yaw/ui/glass-dialog";
import { useThumb } from "@yaw/ui/hooks/useThumb";
import { PlacePicker } from "@yaw/ui/place-picker";
import { useLang } from "@yaw/ui/text";
import { formatCountry, tempSymbol } from "@yaw/weather/format";
import { LANG_NAMES } from "@yaw/weather/lang";
import { WEATHER_TEXT } from "@yaw/weather/text";
import type { Place } from "@yaw/weather/types";
import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
import {
  ACCENT_HUES,
  type Accent,
  pageRegion,
  placeName,
  type Settings,
  savePlace,
  saveSettings,
} from "../../hooks/useSettings";
import { extension } from "../../platform/manifest";
import { allowSuggest, canSuggest, enginesFor, isSuggestEngine } from "../../platform/suggest";
import { SUGGEST_ENGINES, type SuggestEngine } from "../../platform/suggestEngines";
import { SOURCES } from "../../sources";
import { useText } from "../../text";
import "./SettingsPanel.scss";

/** Each accent as the panel shows it: every accent's lightness and chroma, with the choice's hue. */
const ACCENT_COLORS = {
  none: "linear-gradient(135deg, white 50%, black 50%)",
  ...Object.fromEntries(
    Object.entries(ACCENT_HUES).map(([accent, hue]) => [accent, `oklch(var(--accent-l) var(--accent-c) ${hue})`]),
  ),
} as Record<Accent, string>;

/** How long the suggestion engine's select rests on a choice before the browser asks for it, ms. */
const PICK_MS = 500;

/** Thematic, in this order; every panel stays laid out, so the dialog keeps the tallest one's height. */
const TABS = ["general", "page", "scene", "about"] as const;

type Tab = (typeof TABS)[number];

const SOURCE_CODE = "https://github.com/SkorczanFFF/YetAnotherWeatherApp";

export function SettingsPanel({
  settings,
  autoTier,
  onClose,
}: {
  settings: Settings;
  /** The scene's auto tier now, shown under the quality while it is auto. */
  autoTier: QualityTier | null;
  onClose: () => void;
}): React.ReactElement {
  const lang = useLang();
  const t = useText().settings;
  const id = useId();
  const [tab, setTab] = useState<Tab>("general");
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const tabList = useRef<HTMLDivElement>(null);
  useThumb(tabList, '[aria-selected="true"]', tab);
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
  const unitsLabel = (u: Settings["units"]) => `${tempSymbol(u)}, ${WEATHER_TEXT[lang].speed[u]}`;
  const unitsLabels: Record<Settings["units"], string> = {
    metric: unitsLabel("metric"),
    imperial: unitsLabel("imperial"),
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

  // The country's engines in Chrome's order, and a chosen one from elsewhere (another computer, another place); before
  // the box's offer is answered, neither on nor off.
  const chosenEngine = isSuggestEngine(shown.suggest) ? shown.suggest : null;
  const suggestLabels = {
    ...(shown.suggest === null && { unset: "—" }),
    ...Object.fromEntries(
      [...new Set([...enginesFor(pageRegion(settings.location)), ...(chosenEngine ? [chosenEngine] : [])])].map(
        (engine) => [engine, SUGGEST_ENGINES[engine].name],
      ),
    ),
    off: t.suggestOff,
  } as Record<SuggestEngine | "off" | "unset", string>;
  // A closed select commits every arrow key: the browser is asked once the choice rests (the key's activation lasts),
  // and the engine saved once it may be reached (SearchBox gives the old one's permission back).
  const [pickedEngine, setPickedEngine] = useState<SuggestEngine | "off" | null>(null);
  const pickTimer = useRef(0);
  const chooseSuggest = (next: SuggestEngine | "off" | "unset") => {
    if (next === "unset") return;
    setPickedEngine(next);
    window.clearTimeout(pickTimer.current);
    pickTimer.current = window.setTimeout(() => {
      if (next === "off") {
        save({ suggest: next });
        setPickedEngine(null);
        return;
      }
      allowSuggest(next)
        .then(
          (granted) => granted && save({ suggest: next }),
          (err) => console.error("Suggestions not allowed:", err),
        )
        .finally(() => setPickedEngine(null));
    }, PICK_MS);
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
    <GlassDialog label={t.title} heading side="left" onClose={onClose} className="settings-panel">
      <div ref={tabList} className="settings-tabs" role="tablist" aria-label={t.title} onKeyDown={onTabKey}>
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
          <hr className="settings-rule" />
          <Swatches
            label={t.accent}
            value={shown.accent}
            colors={ACCENT_COLORS}
            labels={t.accents}
            onChange={(accent) => save({ accent })}
          />
          <Choice
            label={t.glass}
            hint={t.glassHint}
            value={shown.glass}
            labels={t.glasses}
            onChange={(glass) => save({ glass })}
            wide
          />
        </section>

        <section {...panel("page")}>
          <Choice
            label={t.layout}
            value={shown.layout}
            labels={t.layouts}
            onChange={(layout) => save({ layout })}
            wide
          />
          <Toggle label={t.strip} checked={shown.strip} onChange={(strip) => save({ strip })} />
          <Toggle
            label={t.clock}
            checked={shown.clock || shown.layout === "clock"}
            disabled={shown.layout !== "center"}
            onChange={(clock) => save({ clock })}
          />
          <Toggle
            label={t.details}
            hint={t.detailsHint}
            checked={shown.details}
            disabled={shown.layout === "minimum"}
            onChange={(details) => save({ details })}
          />
          <Toggle
            label={t.googleLinks}
            hint={t.googleLinksHint}
            checked={shown.googleLinks}
            onChange={(googleLinks) => save({ googleLinks })}
          />
          {canSuggest && (
            <Select
              label={t.suggest}
              hint={t.suggestHint}
              value={pickedEngine ?? (shown.suggest === null ? "unset" : (chosenEngine ?? "off"))}
              labels={suggestLabels}
              onChange={chooseSuggest}
            />
          )}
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
          {extension && (
            <p className="settings-version">
              {extension.name} {extension.version}
            </p>
          )}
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
