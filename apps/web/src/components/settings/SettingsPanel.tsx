import { GlassDialog } from "@aw/ui/glass-dialog";
import { LocaleRows, LookRows, SceneRows, TimeFormatRow } from "@aw/ui/settings/rows";
import { SettingsTabs } from "@aw/ui/settings/tabs";
import { useUiText } from "@aw/ui/text";
import type React from "react";
import { useState } from "react";
import type { WebSettings } from "../../hooks/useSettings";
import { useText } from "../../text";
import "./SettingsPanel.scss";

export function SettingsPanel({
  settings,
  fps,
  onChange,
  onClose,
}: {
  settings: WebSettings;
  /** The scene's frame rate now, shown under the smoothness while it is auto. */
  fps: number | null;
  onChange: (patch: Partial<WebSettings>) => void;
  onClose: () => void;
}): React.ReactElement {
  const ui = useUiText().settings;
  const t = useText().settings;
  const [tab, setTab] = useState<"general" | "scene">("general");
  return (
    <GlassDialog label={ui.title} heading onClose={onClose} className="settings-panel">
      <SettingsTabs
        label={ui.title}
        value={tab}
        onChange={setTab}
        tabs={{
          general: {
            label: ui.general,
            panel: (
              <>
                <LocaleRows value={settings} onChange={onChange} />
                <TimeFormatRow value={settings.timeFormat} onChange={(timeFormat) => onChange({ timeFormat })} />
                <hr className="settings-rule" />
                <LookRows value={settings} onChange={onChange} glassHint={t.glassHint} />
              </>
            ),
          },
          scene: {
            label: ui.scene,
            panel: <SceneRows value={settings} onChange={onChange} qualityHint={t.qualityHint} fps={fps} />,
          },
        }}
      />
    </GlassDialog>
  );
}
