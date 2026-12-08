/** What changes next: precipitation starting or stopping in the coming hours. */

import { type CodeInfo, codeInfo } from "./codes";
import type { HourlyForecast } from "./types";

export type WetKind = "drizzle" | "rain" | "snow" | "thunder";

export type Outlook =
  /** Dry now, or another kind falling now; `kind` expected from `at` (Unix seconds). */
  | { change: "start"; kind: WetKind; at: number }
  /** Falling now; stops at `at`. */
  | { change: "stop"; kind: WetKind; at: number }
  /** No change over the next `hours`: falling all along (`kind`), or dry (null). */
  | { change: "none"; kind: WetKind | null; hours: number };

/** Hours ahead the outlook looks at. */
export const OUTLOOK_HOURS = 12;
/** A coming hour counts as wet from this chance of precipitation, %; hours without a chance count as wet. */
const LIKELY = 50;

const wetKind = (info: CodeInfo): WetKind | null => (info.kind === "clear" || info.kind === "fog" ? null : info.kind);

const hourWet = (hour: HourlyForecast): WetKind | null =>
  (hour.precip_prob ?? 100) >= LIKELY ? wetKind(codeInfo(hour.code)) : null;

/** From the current weather code and the hourly forecast; null without coming hours. */
export function outlook(nowCode: number, hourly: HourlyForecast[], nowSeconds: number): Outlook | null {
  const ahead = hourly.filter((h) => h.time > nowSeconds).slice(0, OUTLOOK_HOURS);
  if (ahead.length === 0) return null;
  const now = wetKind(codeInfo(nowCode));
  if (now) {
    // While it falls, the code alone keeps an hour wet: a dip in the chance isn't a stop.
    const change = ahead.find((h) => wetKind(codeInfo(h.code)) !== now);
    if (!change) return { change: "none", kind: now, hours: ahead.length };
    const next = wetKind(codeInfo(change.code));
    return next ? { change: "start", kind: next, at: change.time } : { change: "stop", kind: now, at: change.time };
  }
  for (const hour of ahead) {
    const kind = hourWet(hour);
    if (kind) return { change: "start", kind, at: hour.time };
  }
  return { change: "none", kind: null, hours: ahead.length };
}
