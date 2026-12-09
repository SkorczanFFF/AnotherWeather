import type { QualityTier } from "@yaw/scene/core/quality";
import { GlassDialog } from "@yaw/ui/glass-dialog";
import { Presence } from "@yaw/ui/presence";
import type React from "react";
import { useRef, useState } from "react";
import type { Settings } from "../../hooks/useSettings";
import { ACCOUNT_URL, GMAIL_URL, GOOGLE_APPS, IMAGES_URL } from "../../platform/google";
import { startTone } from "../../platform/lastSky";
import { useText } from "../../text";
import { AccountIcon, AppsIcon, SettingsIcon } from "../icons";
import { SettingsPanel } from "../settings/SettingsPanel";
import "./Corner.scss";

/**
 * The top corners: Google's links on the right, as on Chrome's own new tab (Gmail, Images, the
 * apps, the account), and this page's settings on the left.
 */
export const Corner = ({
  settings,
  autoTier,
}: {
  settings: Settings;
  /** The scene's auto tier now, for the settings. */
  autoTier: QualityTier | null;
}): React.ReactElement => {
  const text = useText();
  const t = text.corner;
  const [open, setOpen] = useState<"apps" | "settings" | null>(null);
  const close = () => setOpen(null);
  // Each dialog grows out of its button, which stays over it and closes it.
  const toggle = (dialog: "apps" | "settings") => setOpen(open === dialog ? null : dialog);
  const appsButton = useRef<HTMLButtonElement>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);

  return (
    // Out of `main`, but still in a landmark.
    <header>
      {settings.googleLinks && (
        <nav className="corner" aria-label="Google" data-backdrop="corner" data-tone={startTone("corner")}>
          <a className="corner-link" href={GMAIL_URL}>
            {text.apps.gmail}
          </a>
          <a className="corner-link" href={IMAGES_URL}>
            {t.images}
          </a>
          <button
            ref={appsButton}
            type="button"
            className="corner-button"
            aria-label={t.apps}
            aria-haspopup="dialog"
            aria-expanded={open === "apps"}
            onClick={() => toggle("apps")}
          >
            <AppsIcon />
          </button>
          <a className="corner-button" href={ACCOUNT_URL} aria-label={t.account}>
            <AccountIcon />
          </a>
        </nav>
      )}
      <button
        ref={settingsButton}
        type="button"
        className="corner-button corner-settings"
        data-backdrop="settings"
        data-tone={startTone("settings")}
        aria-label={t.settings}
        aria-haspopup="dialog"
        aria-expanded={open === "settings"}
        onClick={() => toggle("settings")}
      >
        <SettingsIcon />
      </button>

      <Presence>
        {open === "apps" && settings.googleLinks && (
          <GlassDialog label={t.apps} opener={appsButton} onClose={close} className="apps">
            <ul className="apps-grid">
              {GOOGLE_APPS.map((app) => (
                <li key={app.url}>
                  <a href={app.url}>
                    <img src={app.icon} alt="" width={40} height={40} />
                    {text.apps[app.id]}
                  </a>
                </li>
              ))}
            </ul>
          </GlassDialog>
        )}
      </Presence>
      <Presence>
        {open === "settings" && (
          <SettingsPanel settings={settings} autoTier={autoTier} opener={settingsButton} onClose={close} />
        )}
      </Presence>
    </header>
  );
};
