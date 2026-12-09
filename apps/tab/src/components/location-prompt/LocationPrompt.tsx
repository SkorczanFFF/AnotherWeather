import { useDialogFocus } from "@yaw/ui/hooks/useDialogFocus";
import { PlacePicker } from "@yaw/ui/place-picker";
import { useLeaving } from "@yaw/ui/presence";
import type { Place } from "@yaw/weather/types";
import type React from "react";
import { useId, useRef } from "react";
import { useText } from "../../text";
import "./LocationPrompt.scss";

interface LocationPromptProps {
  /** Saves the place; the prompt closes once settings hold it. */
  onPick: (place: Place) => Promise<void>;
}

/**
 * Shown while no place is chosen: asks for the device's location once on opening, and
 * offers a city search that works without it. Can't be dismissed: the page needs a place.
 */
export const LocationPrompt = ({ onPick }: LocationPromptProps): React.ReactElement => {
  const t = useText().prompt;
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const leaving = useLeaving(panel);
  useDialogFocus(!leaving, panel, () => {}, input);

  return (
    <div className="location-prompt" data-leaving={leaving || undefined} inert={leaving}>
      <div ref={panel} className="location-prompt-panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header>
          <h1 id={titleId} className="location-prompt-title">
            {t.title}
          </h1>
          <p className="location-prompt-lead">{t.lead}</p>
        </header>

        <PlacePicker onPick={onPick} locateOnOpen inputRef={input} />

        <p className="location-prompt-privacy">{t.privacy}</p>
      </div>
    </div>
  );
};
