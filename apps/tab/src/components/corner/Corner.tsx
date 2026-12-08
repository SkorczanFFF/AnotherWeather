import type React from "react";
import { useState } from "react";
import type { Settings } from "../../hooks/useSettings";
import { ACCOUNT_URL, GMAIL_URL, GOOGLE_APPS, IMAGES_URL } from "../../platform/google";
import { GlassDialog } from "../glass-dialog/GlassDialog";
import { AccountIcon, AppsIcon, SettingsIcon } from "../icons";
import { SettingsPanel } from "../settings/SettingsPanel";
import "./Corner.scss";

/**
 * The top corners: Google's links on the right, as on Chrome's own new tab (Gmail, Images, the
 * apps, the account), and this page's settings on the left.
 */
export const Corner = ({ settings }: { settings: Settings }): React.ReactElement => {
  const [open, setOpen] = useState<"apps" | "settings" | null>(null);
  const close = () => setOpen(null);

  return (
    <>
      {settings.googleLinks && (
        <nav className="corner" aria-label="Google">
          <a className="corner-link" href={GMAIL_URL}>
            Gmail
          </a>
          <a className="corner-link" href={IMAGES_URL}>
            Images
          </a>
          <button
            type="button"
            className="corner-button"
            aria-label="Google apps"
            aria-haspopup="dialog"
            aria-expanded={open === "apps"}
            onClick={() => setOpen("apps")}
          >
            <AppsIcon />
          </button>
          <a className="corner-button" href={ACCOUNT_URL} aria-label="Google Account">
            <AccountIcon />
          </a>
        </nav>
      )}
      <button
        type="button"
        className="corner-button corner-settings"
        aria-label="Settings"
        aria-haspopup="dialog"
        aria-expanded={open === "settings"}
        onClick={() => setOpen("settings")}
      >
        <SettingsIcon />
      </button>

      {open === "apps" && (
        <GlassDialog label="Google apps" onClose={close} className="apps">
          <ul className="apps-grid">
            {GOOGLE_APPS.map((app) => (
              <li key={app.url}>
                <a href={app.url}>
                  <img src={app.icon} alt="" width={40} height={40} />
                  {app.name}
                </a>
              </li>
            ))}
          </ul>
        </GlassDialog>
      )}
      {open === "settings" && <SettingsPanel settings={settings} onClose={close} />}
    </>
  );
};
