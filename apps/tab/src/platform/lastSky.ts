import type { QualityTier } from "@yaw/scene/core/quality";

/**
 * The sky the page last drew, kept for public/sky.js, which paints it behind the next tab before anything else
 * loads (it reads the same key and shape). localStorage, as that script must read it before the first paint.
 */
const KEY = "lastSky";

/** `pinnedTier`: the scene's quality when the settings pin it, so the next tab's glass starts as the scene will have it. */
export const rememberSky = (colors: string[], pinnedTier?: QualityTier): void => {
  // As the scene's UiBacklight wrote it on <html>.
  const light = Number.parseFloat(document.documentElement.style.getPropertyValue("--scene-light"));
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ at: Date.now(), colors, light: Number.isFinite(light) ? light : undefined, tier: pinnedTier }),
    );
  } catch {
    // Storage full or blocked: the next tab starts from the plain background.
  }
};
