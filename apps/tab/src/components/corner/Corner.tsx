import type { QualityTier } from "@aw/scene/core/quality";
import { GlassDialog } from "@aw/ui/glass-dialog";
import { startTone } from "@aw/ui/last-sky";
import { Presence } from "@aw/ui/presence";
import type React from "react";
import { useState } from "react";
import type { Settings } from "../../hooks/useSettings";
import { ACCOUNT_URL, GMAIL_URL, GOOGLE_APPS, IMAGES_URL } from "../../platform/google";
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
  sceneFps,
}: {
  settings: Settings;
  /** The scene's auto tier now, for the settings. */
  autoTier: QualityTier | null;
  /** The scene's frame rate now, for the settings. */
  sceneFps: number | null;
}): React.ReactElement => {
  const text = useText();
  const t = text.corner;
  const [open, setOpen] = useState<"apps" | "settings" | null>(null);
  const close = () => setOpen(null);

  return (
    <>
      {settings.googleLinks && (
        <nav className="corner" aria-label="Google" data-backdrop="corner" data-tone={startTone("corner")}>
          <a className="corner-link" href={GMAIL_URL}>
            {text.apps.gmail}
          </a>
          <a className="corner-link" href={IMAGES_URL}>
            {t.images}
          </a>
          <button
            type="button"
            className="corner-button"
            aria-label={t.apps}
            aria-haspopup="dialog"
            aria-expanded={open === "apps"}
            onClick={() => setOpen("apps")}
          >
            <AppsIcon />
          </button>
          <a className="corner-button" href={ACCOUNT_URL} aria-label={t.account}>
            <AccountIcon />
          </a>
        </nav>
      )}
      <button
        type="button"
        className="corner-button corner-settings"
        data-backdrop="settings"
        data-tone={startTone("settings")}
        aria-label={t.settings}
        aria-haspopup="dialog"
        aria-expanded={open === "settings"}
        onClick={() => setOpen("settings")}
      >
        <SettingsIcon />
      </button>

      <Presence>
        {/* Another tab can turn the links off while it is open: then it goes with its button. */}
        {open === "apps" && settings.googleLinks && (
          <GlassDialog label={t.apps} onClose={close} className="apps">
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
          <SettingsPanel settings={settings} autoTier={autoTier} sceneFps={sceneFps} onClose={close} />
        )}
      </Presence>
    </>
  );
};
