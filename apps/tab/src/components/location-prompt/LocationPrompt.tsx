import type { Place } from "@yaw/scene/weather/types";
import { useDialogFocus } from "@yaw/ui/hooks/useDialogFocus";
import type React from "react";
import { useId, useRef } from "react";
import { PlacePicker } from "../place-picker/PlacePicker";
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
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const titleId = useId();

  useDialogFocus(true, panel, () => {}, input);

  return (
    <div className="location-prompt">
      <div ref={panel} className="location-prompt-panel" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header>
          <h1 id={titleId} className="location-prompt-title">
            Where's your weather?
          </h1>
          <p className="location-prompt-lead">The scene shows the live sky over the place you choose.</p>
        </header>

        <PlacePicker onPick={onPick} locateOnOpen inputRef={input} />

        <p className="location-prompt-privacy">
          Searches go only to Open-Meteo and OpenStreetMap. Your place is saved in your browser and syncs with your
          profile.
        </p>
      </div>
    </div>
  );
};
