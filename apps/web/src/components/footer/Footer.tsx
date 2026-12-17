import { useMinute } from "@aw/ui/hooks/useMinute";
import { CoffeeIcon, GitHubIcon, RefreshIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { PRIVACY_PATH, SOURCE_URL, SUPPORT_URL } from "@aw/ui/source";
import { useLang, useUiText } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import { formatDecimal, formatFetchTime, formatGmtOffset, type TimeFormat } from "@aw/weather/format";
import { CITY_SEARCH_SOURCE, FORECAST_SOURCE, PLACE_NAMES_SOURCE } from "@aw/weather/sources";
import { WEATHER_TEXT } from "@aw/weather/text";
import type { WeatherData } from "@aw/weather/types";
import type React from "react";
import { useText } from "../../text";
import "./Footer.scss";

/** On its own minute, so a forecast left from yesterday gets its date after midnight without redrawing the page. */
const FetchTime = ({ at, timeFormat }: { at: number; timeFormat: TimeFormat }): React.ReactElement => {
  const now = useMinute();
  const lang = useLang();
  const t = useText().footer;
  return <Ticker text={t.updated(formatFetchTime(new Date(at), now, timeFormat, lang))} />;
};

const CREDITS = [
  [FORECAST_SOURCE, "weather"],
  [PLACE_NAMES_SOURCE, "places"],
  [CITY_SEARCH_SOURCE, "cities"],
] as const;

/** Where the data comes from, each with its licence: also on the privacy page, whose sky is drawn from it. */
export const Credits = (): React.ReactElement => {
  const lang = useLang();
  return (
    <p className="credits">
      {CREDITS.map(([source, key]) => (
        <span key={key}>
          <a href={source.href} target="_blank" rel="noreferrer">
            {WEATHER_TEXT[lang].credits[key]}
          </a>{" "}
          <a className="licence" dir="ltr" href={source.licenceHref} target="_blank" rel="noreferrer">
            ({source.licence})
          </a>
        </span>
      ))}
    </p>
  );
};

/** The source on GitHub: the privacy page's, where it backs what the page says. */
export const SourceLink = (): React.ReactElement => {
  const t = useText().footer;
  return (
    <a className="pill-link" href={SOURCE_URL} target="_blank" rel="noreferrer" aria-label={t.source}>
      <GitHubIcon />
      <span>SkorczanFFF</span>
    </a>
  );
};

/** The author's Ko-fi. */
const SupportLink = (): React.ReactElement => (
  <a className="pill-link" href={SUPPORT_URL} target="_blank" rel="noreferrer">
    <CoffeeIcon />
    <span className="sr-only">Ko-fi: </span>
    <span>{useUiText().support}</span>
  </a>
);

interface FooterProps {
  weather: WeatherData;
  fetchedAt: number;
  updating: boolean;
  onRefresh: () => void;
  /** The phones' hidden way into the debug menu (5 taps). */
  onStatusTap: () => void;
  timeFormat: TimeFormat;
}

export const Footer = ({
  weather,
  fetchedAt,
  updating,
  onRefresh,
  onStatusTap,
  timeFormat,
}: FooterProps): React.ReactElement => {
  const lang = useLang();
  const t = useText().footer;
  const { privacy } = useUiText();
  const gmtOffset = formatGmtOffset(weather.timezone);
  return (
    <div className="footer" data-backdrop="footer" data-tone={startTone("footer")}>
      <div className="footer-row">
        <div className="footer-status">
          {/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: a hidden gesture for phones; keyboards have F7 */}
          <div className="status" onClick={onStatusTap}>
            <span className="dot" aria-hidden="true" />
            <span>
              <FetchTime at={fetchedAt} timeFormat={timeFormat} />
            </span>
          </div>
          <button type="button" className="refresh-button" aria-label={t.refresh} onClick={onRefresh}>
            <RefreshIcon className={updating ? "is-spinning" : undefined} />
          </button>
        </div>
        <div className="attrib">
          <span>{t.coords(formatDecimal(weather.lat, 2, lang), formatDecimal(weather.lon, 2, lang))}</span>
          {gmtOffset && <span>{gmtOffset}</span>}
        </div>
      </div>
      <Credits />
      <div className="footer-links">
        <SupportLink />
        <a className="footer-link" href={PRIVACY_PATH}>
          {privacy}
        </a>
      </div>
    </div>
  );
};
