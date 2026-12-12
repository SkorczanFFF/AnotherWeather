import { useMinute } from "@aw/ui/hooks/useMinute";
import { RefreshIcon } from "@aw/ui/icons";
import { startTone } from "@aw/ui/last-sky";
import { SOURCE_URL } from "@aw/ui/source";
import { useLang } from "@aw/ui/text";
import { Ticker } from "@aw/ui/ticker";
import { formatDecimal, formatFetchTime, formatGmtOffset, type TimeFormat } from "@aw/weather/format";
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
      <a className="git-link" href={SOURCE_URL} target="_blank" rel="noreferrer" aria-label={t.source}>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.27-.01-1-.02-1.97-3.2.69-3.87-1.54-3.87-1.54-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.9-.39.99 0 1.98.13 2.9.39 2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.08 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.81-.01 3.19 0 .31.21.67.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5Z" />
        </svg>
        <span>SkorczanFFF</span>
      </a>
    </div>
  );
};
