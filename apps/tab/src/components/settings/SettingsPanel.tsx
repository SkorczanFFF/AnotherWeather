import type { QualityTier } from "@aw/scene/core/quality";
import { Choice, Select, Toggle } from "@aw/ui/controls";
import { GlassDialog } from "@aw/ui/glass-dialog";
import { CoffeeIcon } from "@aw/ui/icons";
import { PlacePicker } from "@aw/ui/place-picker";
import { LocaleRows, LookRows, SceneRows, TimeFormatRow } from "@aw/ui/settings/rows";
import { SettingsTabs } from "@aw/ui/settings/tabs";
import { PRIVACY_URL, SOURCE_URL, SUPPORT_URL } from "@aw/ui/source";
import { useLang, useUiText } from "@aw/ui/text";
import { formatCountry } from "@aw/weather/format";
import type { Place } from "@aw/weather/types";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { pageRegion, placeName, type Settings, savePlace, saveSettings } from "../../hooks/useSettings";
import { extension } from "../../platform/manifest";
import { canOpenEngineSettings, openEngineSettings } from "../../platform/search";
import { allowSuggest, canSuggest, enginesFor, isSuggestEngine } from "../../platform/suggest";
import { SUGGEST_ENGINES, type SuggestEngine } from "../../platform/suggestEngines";
import { SOURCES } from "../../sources";
import { useText } from "../../text";
import "./SettingsPanel.scss";

/** How long the suggestion engine's select rests on a choice before the browser asks for it, ms. */
const PICK_MS = 500;

type Tab = "general" | "page" | "scene" | "about";

export function SettingsPanel({
  settings,
  autoTier,
  sceneFps,
  onClose,
}: {
  settings: Settings;
  /** The scene's auto tier now, shown under the quality while it is auto. */
  autoTier: QualityTier | null;
  /** The scene's frame rate now, shown under the smoothness while it is auto. */
  sceneFps: number | null;
  onClose: () => void;
}): React.ReactElement {
  const lang = useLang();
  const t = useText().settings;
  const { settings: ui, privacy, support } = useUiText();
  const [tab, setTab] = useState<Tab>("general");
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
    <GlassDialog label={ui.title} heading side="start" onClose={onClose} className="settings-panel">
      <SettingsTabs
        label={ui.title}
        value={tab}
        onChange={setTab}
        tabs={{
          general: {
            label: ui.general,
            panel: (
              <>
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
                <LocaleRows value={shown} onChange={save} />
                <TimeFormatRow value={shown.timeFormat} onChange={(timeFormat) => save({ timeFormat })} />
                <hr className="settings-rule" />
                <LookRows value={shown} onChange={save} glassHint={t.glassHint} />
              </>
            ),
          },
          page: {
            label: t.tabs.page,
            // Chrome's search engine and the suggestions make it the tallest in some languages: it scrolls there.
            scrolls: true,
            panel: (
              <>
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
                {canOpenEngineSettings && (
                  <div className="control-row">
                    <span className="control-label">{t.engine}</span>
                    <button type="button" className="settings-text-button" onClick={openEngineSettings}>
                      {t.change}
                    </button>
                  </div>
                )}
                {canSuggest && (
                  <Select
                    label={t.suggest}
                    hint={t.suggestHint}
                    value={pickedEngine ?? (shown.suggest === null ? "unset" : (chosenEngine ?? "off"))}
                    labels={suggestLabels}
                    onChange={chooseSuggest}
                  />
                )}
              </>
            ),
          },
          scene: {
            label: ui.scene,
            panel: (
              <SceneRows value={shown} onChange={save} qualityHint={t.qualityHint} tier={autoTier} fps={sceneFps} />
            ),
          },
          about: {
            label: t.tabs.about,
            panel: (
              <>
                <div className="control-row">
                  <span className="control-label">{t.source}</span>
                  <span className="settings-links">
                    <a href={SOURCE_URL}>GitHub</a>
                  </span>
                </div>
                <div className="control-row">
                  <span className="control-label">{support}</span>
                  <span className="settings-links">
                    <a href={SUPPORT_URL}>
                      <CoffeeIcon />
                      Ko-fi
                    </a>
                  </span>
                </div>
                {SOURCES.map((source) => (
                  <div key={source.label} className="control-row">
                    <span className="control-label">{t[source.label]}</span>
                    <span className="settings-links">
                      <a href={source.href}>{source.name}</a>
                      <a href={source.licenceHref} className="settings-licence">
                        {source.licence ?? t.publicDomain}
                      </a>
                    </span>
                  </div>
                ))}
              </>
            ),
          },
        }}
      />

      {failed && (
        <p className="settings-error" role="status">
          {t.failed}
        </p>
      )}
      {/* One cell shows the note (nothing on About syncs) or About's foot: the dialog keeps its height. */}
      <div className="settings-foot">
        <p className="settings-note" style={tab === "about" ? { visibility: "hidden" } : undefined}>
          {t.note}
        </p>
        <div className="settings-version" style={tab === "about" ? undefined : { visibility: "hidden" }}>
          <p>{`${extension.name} ${extension.version}`}</p>
          {/* The policy is in English and Polish: Polish for a Polish page, English for any other. */}
          <a href={`${PRIVACY_URL}?lang=${lang === "pl" ? "pl" : "en"}`}>{privacy}</a>
        </div>
      </div>
    </GlassDialog>
  );
}
