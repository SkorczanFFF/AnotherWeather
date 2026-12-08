import { Choice, Select, Toggle } from "@yaw/ui/controls";
import { GlassDialog } from "@yaw/ui/glass-dialog";
import { PlacePicker } from "@yaw/ui/place-picker";
import { useLang } from "@yaw/ui/text";
import { formatCountry } from "@yaw/weather/format";
import { LANG_NAMES } from "@yaw/weather/lang";
import { WEATHER_TEXT } from "@yaw/weather/text";
import type { Place } from "@yaw/weather/types";
import { UNITS } from "@yaw/weather/units";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { placeName, type Settings, savePlace, saveSettings } from "../../hooks/useSettings";
import { useText } from "../../text";
import "./SettingsPanel.scss";

export function SettingsPanel({ settings, onClose }: { settings: Settings; onClose: () => void }): React.ReactElement {
  const lang = useLang();
  const t = useText().settings;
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
    <GlassDialog label={t.title} heading side="left" onClose={onClose} className="settings-panel">
      <section className="settings-group">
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
      </section>

      <section className="settings-group">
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
        <Toggle label={t.clock} checked={shown.clock} onChange={(clock) => save({ clock })} />
        <Toggle
          label={t.googleLinks}
          hint={t.googleLinksHint}
          checked={shown.googleLinks}
          onChange={(googleLinks) => save({ googleLinks })}
        />
        <Toggle
          label={t.bookmarksBar}
          hint={t.bookmarksBarHint}
          checked={shown.bookmarksBar}
          onChange={(bookmarksBar) => save({ bookmarksBar })}
        />
      </section>

      <section className="settings-group">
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
          hint={t.qualityHint}
          value={shown.quality}
          labels={t.qualities}
          onChange={(quality) => save({ quality })}
          wide
        />
        <Toggle
          label={t.parallax}
          hint={t.parallaxHint}
          checked={shown.parallax}
          onChange={(parallax) => save({ parallax })}
        />
      </section>

      {failed && (
        <p className="settings-error" role="status">
          {t.failed}
        </p>
      )}
      <p className="settings-note">{t.note}</p>
    </GlassDialog>
  );
}
