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
  onChange,
  onClose,
}: {
  settings: WebSettings;
  onChange: (patch: Partial<WebSettings>) => void;
  onClose: () => void;
}): React.ReactElement {
  const ui = useUiText().settings;
  const t = useText().settings;
  const [tab, setTab] = useState<"general" | "scene">("general");
  return (
    <GlassDialog label={ui.title} heading side="right" onClose={onClose} className="settings-panel">
      <SettingsTabs
        label={ui.title}
        value={tab}
        onChange={setTab}
        tabs={{
          general: {
            label: ui.general,
            panel: (
              <>
                <LocaleRows value={settings} onChange={onChange} autoLabel={t.languageAuto} />
                <TimeFormatRow value={settings.timeFormat} onChange={(timeFormat) => onChange({ timeFormat })} />
                <hr className="settings-rule" />
                <LookRows value={settings} onChange={onChange} glassHint={t.glassHint} />
              </>
            ),
          },
          scene: {
            label: ui.scene,
            panel: <SceneRows value={settings} onChange={onChange} qualityHint={t.qualityHint} />,
          },
        }}
      />
    </GlassDialog>
  );
}
