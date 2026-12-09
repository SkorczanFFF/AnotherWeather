// Before anything else loads: the sky the last tab drew (src/platform/lastSky.ts), so a new tab comes up in the colours
// it is about to show (index.scss fades them in) and its glass in that light. The sky moves with the hours, so an old one
// is left out. A file, not inline: the CSP.
try {
  // The accent, its hue or none (src/platform/lastSky.ts), so the glass is tinted with it from the first paint.
  const accent = localStorage.getItem("accent");
  if (accent === "none") document.documentElement.dataset.accent = "none";
  else if (accent) document.documentElement.style.setProperty("--accent-h", accent);
  const sky = JSON.parse(localStorage.getItem("lastSky") ?? "null");
  // The tier the scene starts at, pinned or remembered, for the glass (flat on the lowest ones): as good after hours.
  if (typeof sky?.tier === "string") document.documentElement.dataset.sceneTier = sky.tier;
  const age = sky ? Date.now() - sky.at : -1;
  // A sample "from the future" was written before the clock went back: as old as any.
  if (age >= 0 && age < 2 * 60 * 60 * 1000 && Array.isArray(sky.colors)) {
    const root = document.documentElement.style;
    root.setProperty("--last-sky", `linear-gradient(${sky.colors.join(", ")})`);
    if (typeof sky.light === "number") root.setProperty("--scene-light", String(sky.light));
    // Each region's ink (light text or dark), for the page to start with (src/platform/lastSky.ts, startTone).
    for (const [region, tone] of Object.entries(sky.tones ?? {}))
      if (tone === "light" || tone === "dark") document.documentElement.setAttribute(`data-tone-${region}`, tone);
  }
} catch {
  // The background from index.scss.
}
