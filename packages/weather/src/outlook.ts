import { type CodeInfo, type CodeKind, codeInfo } from "./codes";
import { QUARTER_S } from "./now";
import { FORECAST_HOURS } from "./services/weatherService";
import type { HourlyForecast, QuarterForecast } from "./types";

export type WetKind = Exclude<CodeKind, "clear" | "fog">;

export type Outlook =
  /** Dry now, or another kind falling now; `kind` expected from `at` (Unix seconds). */
  | { change: "start"; kind: WetKind; at: number }
  /** As "start", under an hour away by the quarter hours: told in `minutes`, a multiple of 5. */
  | { change: "soon"; kind: WetKind; minutes: number }
  /** Falling now; stops at `at`. */
  | { change: "stop"; kind: WetKind; at: number }
  /** No change over the next `hours`: falling all along (`kind`), or dry (null). */
  | { change: "none"; kind: WetKind | null; hours: number };

/** A coming hour counts as wet from this chance of precipitation, %; hours without a chance count as wet. */
const LIKELY = 50;

const wetKind = (info: CodeInfo): WetKind | null => (info.kind === "clear" || info.kind === "fog" ? null : info.kind);

/** A code at an hour: wet from its hour's chance (`hour` absent: no chance given). */
const hourWet = (hour: HourlyForecast | undefined, code: number): WetKind | null =>
  (hour?.precip_prob ?? 100) >= LIKELY ? wetKind(codeInfo(code)) : null;

const startIn = (kind: WetKind, at: number, nowSeconds: number): Outlook => {
  const minutes = Math.round((at - nowSeconds) / 300) * 5;
  return minutes < 60 ? { change: "soon", kind, minutes: Math.max(5, minutes) } : { change: "start", kind, at };
};

/**
 * From the current weather code (the quarter hour just past) and the forecast: the quarter hours first (`quarters`,
 * as long as they reach), then the hours after them; null without coming hours. Hours are told by their time, as the
 * strip shows them.
 */
export function outlook(
  nowCode: number,
  hourly: HourlyForecast[],
  quarters: QuarterForecast[],
  nowSeconds: number,
): Outlook | null {
  const ahead = hourly.filter((h) => h.time > nowSeconds).slice(0, FORECAST_HOURS);
  if (ahead.length === 0) return null;
  const coming = quarters.filter((q) => q.time > nowSeconds);
  const later = ahead.filter((h) => h.time > (coming.at(-1)?.time ?? nowSeconds));
  // A change from its quarter hour's start; one in the quarter under way is due, told by its end.
  const changeAt = (q: QuarterForecast) => (q.time - QUARTER_S > nowSeconds ? q.time - QUARTER_S : q.time);
  const now = wetKind(codeInfo(nowCode));
  if (now) {
    // While it falls, the code alone keeps an hour or a quarter wet: a dip isn't a stop.
    const quarter = coming.find((q) => wetKind(codeInfo(q.code)) !== now);
    if (quarter) {
      const next = wetKind(codeInfo(quarter.code));
      return next ? startIn(next, changeAt(quarter), nowSeconds) : { change: "stop", kind: now, at: changeAt(quarter) };
    }
    const change = later.find((h) => wetKind(codeInfo(h.code)) !== now);
    if (!change) return { change: "none", kind: now, hours: ahead.length };
    const next = wetKind(codeInfo(change.code));
    return next ? { change: "start", kind: next, at: change.time } : { change: "stop", kind: now, at: change.time };
  }
  // As an hour, by its code and its hour's chance: outside the 15-minute models the quarters are the hours interpolated.
  for (const quarter of coming) {
    const kind = hourWet(
      ahead.find((h) => h.time >= quarter.time),
      quarter.code,
    );
    if (kind) return startIn(kind, changeAt(quarter), nowSeconds);
  }
  for (const hour of later) {
    const kind = hourWet(hour, hour.code);
    if (kind) return { change: "start", kind, at: hour.time };
  }
  return { change: "none", kind: null, hours: ahead.length };
}
