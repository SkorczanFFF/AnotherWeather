import type { Tone } from "@aw/scene/core/backdrop";
import type { QualityTier } from "@aw/scene/core/quality";

/**
 * The sky the page last drew, kept for sky.js (skyScript.ts), which paints it behind the next page before anything else
 * loads (it reads the same key and shape). localStorage, as that script must read it before the first paint.
 */
const KEY = "lastSky";

/** `tier`: the one the next tab's scene starts at (pinned or remembered), so its glass starts as the scene will have it. */
export const rememberSky = (colors: string[], tier?: QualityTier): void => {
  // Also behind this page's scene, for when it starts again (parked while the tab was hidden).
  document.documentElement.style.setProperty("--last-sky", `linear-gradient(${colors.join(", ")})`);
  const light = Number.parseFloat(document.documentElement.style.getPropertyValue("--scene-light"));
  const tones: Record<string, Tone> = {};
  for (const el of document.querySelectorAll<HTMLElement>("[data-backdrop][data-tone]"))
    tones[el.dataset.backdrop as string] = el.dataset.tone as Tone;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        at: Date.now(),
        colors,
        light: Number.isFinite(light) ? light : undefined,
        tones,
        tier,
      }),
    );
  } catch {
    // Storage full or blocked: the next tab starts from the plain background.
  }
};

/**
 * The accent (its hue, or none: black and white), the glass and the text's direction, so sky.js starts the page in them
 * before the settings are read. Kept by this computer's tabs: after a change on another computer the first tab here starts in the
 * one before.
 */
export const rememberLook = (key: "accent" | "glass" | "dir", value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the page starts in the defaults.
  }
};

/** A region's latest tone, on <html>: the remembered sky's (sky.js), then the scene's as it measures. */
export const startTone = (region: string): Tone | undefined =>
  (document.documentElement.getAttribute(`data-tone-${region}`) as Tone | null) ?? undefined;
