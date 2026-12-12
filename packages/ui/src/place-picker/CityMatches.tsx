import { formatPlaceDetail } from "@aw/weather/format";
import type { CityMatch } from "@aw/weather/services/geocoder";
import type React from "react";
import type { RefObject } from "react";
import { useUiText } from "../text";
import type { CitySearch } from "./useCitySearch";
import "./CityMatches.scss";

/** ↓ in the search field goes to the first match, if there is one. */
export const enterMatches = (event: React.KeyboardEvent, matches: RefObject<HTMLElement | null>): void => {
  if (event.key !== "ArrowDown") return;
  const first = matches.current?.querySelector("button");
  if (!first) return;
  event.preventDefault();
  first.focus();
};

/**
 * What a city search found, each with what tells same-named places apart, or why there is nothing. ↑ and ↓ move
 * between the matches, ↑ from the first back to `field`.
 */
export const CityMatches = ({
  search,
  onPick,
  field,
  ref,
}: {
  search: CitySearch;
  /** `byKey`: picked with a key, not a press. */
  onPick: (match: CityMatch, byKey: boolean) => void;
  field?: RefObject<HTMLInputElement | null>;
  ref?: RefObject<HTMLDivElement | null>;
}): React.ReactElement => {
  const t = useUiText().place;
  const { matches, searching, failed } = search;

  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    event.preventDefault();
    const next = buttons[at + (event.key === "ArrowDown" ? 1 : -1)];
    if (next) next.focus();
    else if (event.key === "ArrowUp") field?.current?.focus();
  };

  return (
    <div ref={ref} className="city-matches" aria-live="polite">
      {failed && <p className="place-notice">{t.searchFailed}</p>}
      {!failed && !searching && matches?.length === 0 && <p className="place-notice">{t.noMatches}</p>}
      {!!matches?.length && (
        <ul onKeyDown={onKeyDown}>
          {matches.map((match, i) => (
            // A match that stays as the search goes on stays put; a new one comes in.
            <li key={match.id ?? i}>
              <button
                type="button"
                onClick={(e) => {
                  search.dropFirst();
                  onPick(match, e.detail === 0);
                }}
              >
                <span className="city-matches-name">{match.name}</span>
                <span className="city-matches-detail">{formatPlaceDetail(match)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
