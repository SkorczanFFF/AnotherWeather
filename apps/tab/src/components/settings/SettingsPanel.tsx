import { formatCountry } from "@yaw/scene/utils/format";
import type { Sky } from "@yaw/scene/weather/sky";
import type { Place } from "@yaw/scene/weather/types";
import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
import { type Settings, saveSettings } from "../../hooks/useSettings";
import { GlassDialog } from "../glass-dialog/GlassDialog";
import { PlacePicker } from "../place-picker/PlacePicker";
import "./SettingsPanel.scss";

// One label per value, in order; a value added to a setting's type fails the build here until labelled.
const UNITS_LABELS: Record<Settings["units"], string> = { metric: "°C, km/h", imperial: "°F, mph" };
const TIME_LABELS: Record<Settings["timeFormat"], string> = { "24h": "24-hour", "12h": "12-hour" };
const SKY_LABELS: Record<Sky, string> = { live: "Live", day: "Day", sunset: "Sunset", night: "Night" };
const QUALITY_LABELS: Record<Settings["quality"], string> = {
  auto: "Auto",
  potato: "Potato",
  lite: "Lite",
  low: "Low",
  medium: "Medium",
  high: "High",
};

/** One of a few, as native radios: the arrow keys move between them. */
function Choice<T extends string>({
  label,
  hint,
  value,
  labels,
  onChange,
  wide = false,
}: {
  label: string;
  hint?: string;
  value: T;
  labels: Record<T, string>;
  onChange: (value: T) => void;
  /** Label above, options across the panel. */
  wide?: boolean;
}): React.ReactElement {
  const name = useId();
  return (
    <div className={`settings-row${wide ? " settings-row--wide" : ""}`}>
      <span className="settings-label" id={`${name}-label`}>
        {label}
        {hint && <span className="settings-hint">{hint}</span>}
      </span>
      <div className="settings-segments" role="radiogroup" aria-labelledby={`${name}-label`}>
        {(Object.keys(labels) as T[]).map((option) => (
          <label key={option}>
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <span>{labels[option]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): React.ReactElement {
  return (
    <label className="settings-row">
      <span className="settings-label">
        {label}
        {hint && <span className="settings-hint">{hint}</span>}
      </span>
      <input
        className="settings-switch"
        type="checkbox"
        // biome-ignore lint/a11y/useAriaPropsForRole: a native checkbox carries its own checked state
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}

export function SettingsPanel({ settings, onClose }: { settings: Settings; onClose: () => void }): React.ReactElement {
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
  const pickPlace = async (location: Place) => {
    await saveSettings({ location });
    closePicker();
  };

  const place = settings.location;
  return (
    <GlassDialog label="Settings" heading side="left" onClose={onClose} className="settings-panel">
      <section className="settings-group">
        <div className="settings-row">
          <span className="settings-label">
            Place
            {place && (
              <span className="settings-place">
                {place.name}
                {place.countryCode && <span>, {formatCountry(place.countryCode)}</span>}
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
            {changingPlace ? "Cancel" : "Change"}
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
        <Choice label="Units" value={shown.units} labels={UNITS_LABELS} onChange={(units) => save({ units })} />
      </section>

      <section className="settings-group">
        <Choice
          label="Time"
          value={shown.timeFormat}
          labels={TIME_LABELS}
          onChange={(timeFormat) => save({ timeFormat })}
        />
        <Toggle label="Clock" checked={shown.clock} onChange={(clock) => save({ clock })} />
        <Toggle
          label="Google links"
          hint="Gmail, Images, apps and your account, as on Chrome's new tab."
          checked={shown.googleLinks}
          onChange={(googleLinks) => save({ googleLinks })}
        />
        <Toggle
          label="Bookmarks bar"
          hint="Your bookmarks along the top, as on Chrome's new tab. Off if Chrome always shows its own."
          checked={shown.bookmarksBar}
          onChange={(bookmarksBar) => save({ bookmarksBar })}
        />
      </section>

      <section className="settings-group">
        <Choice
          label="Sky"
          hint="Live follows the clock. The others hold today's sky at that moment, with the live weather."
          value={shown.sky}
          labels={SKY_LABELS}
          onChange={(sky) => save({ sky })}
          wide
        />
        <Choice
          label="Scene quality"
          hint="Auto steps down when frames drop."
          value={shown.quality}
          labels={QUALITY_LABELS}
          onChange={(quality) => save({ quality })}
          wide
        />
        <Toggle
          label="Parallax"
          hint="The sky shifts a little with the cursor."
          checked={shown.parallax}
          onChange={(parallax) => save({ parallax })}
        />
      </section>

      {failed && (
        <p className="settings-error" role="status">
          That change couldn't be saved. Try again.
        </p>
      )}
      <p className="settings-note">
        Scene quality and parallax stay on this computer. Everything else follows your Chrome profile.
      </p>
    </GlassDialog>
  );
}
