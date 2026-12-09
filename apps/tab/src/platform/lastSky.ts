import type { QualityTier } from "@yaw/scene/core/quality";

/**
 * The sky the page last drew, kept for public/sky.js, which paints it behind the next tab before anything else
 * loads (it reads the same key and shape). localStorage, as that script must read it before the first paint.
 */
const KEY = "lastSky";

type Tone = "light" | "dark";

/** `pinnedTier`: the scene's quality when the settings pin it, so the next tab's glass starts as the scene will have it. */
export const rememberSky = (colors: string[], pinnedTier?: QualityTier): void => {
  // Also behind this page's scene, for when it starts again (parked while the tab was hidden).
  document.documentElement.style.setProperty("--last-sky", `linear-gradient(${colors.join(", ")})`);
  // As the scene's UiBacklight wrote it on <html>.
  const light = Number.parseFloat(document.documentElement.style.getPropertyValue("--scene-light"));
  // As it measured each region of the page, by its name.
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
        tier: pinnedTier,
      }),
    );
  } catch {
    // Storage full or blocked: the next tab starts from the plain background.
  }
};

/**
 * The accent (its hue, or none: black and white), so public/sky.js starts the page in it before the settings are read.
 * Kept by this computer's tabs: after a change on another computer the first tab here starts in the one before.
 */
export const rememberAccent = (accent: string): void => {
  try {
    localStorage.setItem("accent", accent);
  } catch {
    // Storage blocked: the page starts in the default accent.
  }
};

/** A region's latest tone, on <html>: the remembered sky's (public/sky.js), then the scene's as it measures. */
export const startTone = (region: string): Tone | undefined =>
  (document.documentElement.getAttribute(`data-tone-${region}`) as Tone | null) ?? undefined;
