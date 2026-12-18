import { PlacePicker } from "@aw/ui/place-picker";
import type { Place } from "@aw/weather/types";
import type React from "react";
import { useId } from "react";
import { useText } from "../../text";
import "./LocationPrompt.scss";

interface LocationPromptProps {
  /** Saves the place; the prompt goes once settings hold it. */
  onPick: (place: Place) => Promise<void>;
}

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
