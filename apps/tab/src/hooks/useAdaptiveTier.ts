import { initialTier, QUALITY_TIERS, type QualityTier } from "@yaw/scene/core/quality";
import { useCallback, useEffect, useRef, useState } from "react";
import { read, write } from "../platform/storage";

const KEY = "sceneTier";
const DAY_MS = 24 * 60 * 60_000;
/** A tier that failed its try isn't tried again for a week. */
const PAUSE_MS = 7 * DAY_MS;
/** Seconds a tab shows the scene at the tier tried, visible and without stepping down, for that tier to hold. */
const TRY_S = 10;
/** Auto never goes past the tier a desktop starts at (a new tab is a desktop page). */
const TOP = QUALITY_TIERS.indexOf(initialTier(false));

/** The auto tier this computer's tabs start at, in storage.local. */
interface TierRecord {
  tier: QualityTier;
  /** When a tab last tried the tier above, ms. */
  triedAt: number;
  /** When each tier last failed its try, ms. */
  failedAt: Partial<Record<QualityTier, number>>;
}

const asRecord = (v: unknown): TierRecord | null => {
  const r = v as TierRecord | undefined;
  return r &&
    QUALITY_TIERS.includes(r.tier) &&
    typeof r.triedAt === "number" &&
    typeof r.failedAt === "object" &&
    r.failedAt !== null
    ? r
    : null;
};

/** At least `span` ago, or in the future (written before the clock went back): as old as any. */
const past = (at: number | undefined, span: number, now: number): boolean =>
  at === undefined || now - at >= span || now < at;

const load = (): Promise<TierRecord | null> =>
  read("local", [KEY]).then(
    (items) => asRecord(items[KEY]),
    (err) => {
      console.warn("Scene tier unreadable:", err);
      return null;
    },
  );

/**
 * The scene's auto tier, remembered per computer: every tab starts at the one measured last, the scene steps it down
 * when frames drop (`onDecline`), and once a day a tab tries the tier above (not while `fixed`): it holds after
 * TRY_S seconds shown at it, or is paused for a week. A try that ends unfinished (the tab closed) leaves the day's try
 * to the next tab. `fixed`: no try (a pinned quality, or a frame rate chosen: a try passed at 30 fps says nothing of auto's 60); null until the
 * settings are read. `tier` is null until the record is. `remembered` is the tier the next tab starts at.
 */
export function useAdaptiveTier(fixed: boolean | null): {
  tier: QualityTier | null;
  onDecline: (tier: QualityTier) => void;
  remembered: () => QualityTier | null;
} {
  const [tier, setTier] = useState<QualityTier | null>(null);
  const record = useRef<TierRecord | null>(null);
  const [trying, setTrying] = useState<QualityTier | null>(null);
  const writes = useRef(Promise.resolve());

  // Read again before each write and merged into it: another tab may have saved since this one read.
  const update = useCallback((change: (r: TierRecord) => TierRecord) => {
    writes.current = writes.current.then(async () => {
      const mine = record.current;
      if (!mine) return;
      const stored = await load();
      const base = stored
        ? {
            ...mine,
            triedAt: Math.max(mine.triedAt, stored.triedAt),
            failedAt: { ...mine.failedAt, ...stored.failedAt },
          }
        : mine;
      record.current = change(base);
      await write("local", { [KEY]: record.current }).catch((err) => console.warn("Scene tier not saved:", err));
    });
  }, []);

  useEffect(() => {
    if (fixed === null || record.current) return;
    let live = true;
    load().then((saved) => {
      if (!live) return;
      const now = Date.now();
      // The first tab starts at the device's tier and tries nothing for a day.
      const base = saved ?? { tier: QUALITY_TIERS[TOP], triedAt: now, failedAt: {} };
      const index = QUALITY_TIERS.indexOf(base.tier);
      const above = index < TOP ? QUALITY_TIERS[index + 1] : null;
      const due =
        !fixed && above !== null && past(base.triedAt, DAY_MS, now) && past(base.failedAt[above], PAUSE_MS, now);
      record.current = base;
      if (due) setTrying(above);
      setTier(due ? above : base.tier);
    });
    return () => {
      live = false;
    };
  }, [fixed]);

  // A quality pinned or a frame rate chosen meanwhile ends the try unfinished.
  useEffect(() => {
    if (fixed) setTrying(null);
  }, [fixed]);

  const onDecline = useCallback(
    (lower: QualityTier) => {
      setTier(lower);
      const failed = trying;
      setTrying(null);
      const now = Date.now();
      update((r) =>
        failed ? { tier: lower, triedAt: now, failedAt: { ...r.failedAt, [failed]: now } } : { ...r, tier: lower },
      );
    },
    [trying, update],
  );

  // The scene writes the tier it draws at on <html>: a debug pin doesn't count as the tier tried.
  useEffect(() => {
    if (!trying) return;
    let shown = 0;
    const timer = window.setInterval(() => {
      const root = document.documentElement;
      if (document.hidden || root.dataset.sceneTier !== trying || !document.querySelector("[data-drawn]")) return;
      if (++shown < TRY_S) return;
      window.clearInterval(timer);
      const now = Date.now();
      update((r) => {
        const { [trying]: _, ...failedAt } = r.failedAt;
        return { tier: trying, triedAt: now, failedAt };
      });
      setTrying(null);
    }, 1_000);
    return () => window.clearInterval(timer);
  }, [trying, update]);

  const remembered = useCallback(() => record.current?.tier ?? null, []);
  return { tier, onDecline, remembered };
}
