import { PlacePicker } from "@yaw/ui/place-picker";
import type { Place } from "@yaw/weather/types";
import type React from "react";
import { useId } from "react";
import { useText } from "../../text";
import "./LocationPrompt.scss";

interface LocationPromptProps {
  /** Saves the place; the prompt goes once settings hold it. */
  onPick: (place: Place) => Promise<void>;
}

/**
 * In the weather's place while no place is chosen: asks for the device's location once on opening, and offers a
 * city search that works without it. The search under it works meanwhile.
 */
export const LocationPrompt = ({ onPick }: LocationPromptProps): React.ReactElement => {
  const t = useText().prompt;
  const titleId = useId();

  return (
    <section className="location-prompt" aria-labelledby={titleId}>
      <header>
        <h1 id={titleId} className="location-prompt-title">
          {t.title}
        </h1>
        <p className="location-prompt-lead">{t.lead}</p>
      </header>

      <PlacePicker onPick={onPick} locateOnOpen />

      <p className="location-prompt-privacy">{t.privacy}</p>
    </section>
  );
};
