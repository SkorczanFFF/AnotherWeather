// Before anything else loads, what src/last-sky.ts keeps: the accent, the glass and the text's direction, and the last
// page's sky (left out once hours old), its light and each region's ink, so a new page comes up as it is about to look.
// A file, not inline: the CSP.
try {
  // A remembered accent takes the place of the page's own (the tab's black and white, index.html; the web app's amber).
  const accent = localStorage.getItem("accent");
  if (accent === "none") document.documentElement.dataset.accent = "none";
  else if (accent) {
    delete document.documentElement.dataset.accent;
    document.documentElement.style.setProperty("--accent-h", accent);
  }
  if (localStorage.getItem("dir") === "rtl") document.documentElement.dir = "rtl";
  const glass = localStorage.getItem("glass");
  if (glass === "clear" || glass === "frosted") document.documentElement.dataset.glass = glass;
  const sky = JSON.parse(localStorage.getItem("lastSky") ?? "null");
  // The tier the scene starts at, pinned or remembered, for the glass (flat on the lowest ones): as good after hours.
  if (typeof sky?.tier === "string") document.documentElement.dataset.sceneTier = sky.tier;
  const age = sky ? Date.now() - sky.at : -1;
  // A sample "from the future" was written before the clock went back: as old as any.
  if (age >= 0 && age < 2 * 60 * 60 * 1000 && Array.isArray(sky.colors)) {
    const root = document.documentElement.style;
    root.setProperty("--last-sky", `linear-gradient(${sky.colors.join(", ")})`);
    if (typeof sky.light === "number") root.setProperty("--scene-light", String(sky.light));
    for (const [region, tone] of Object.entries(sky.tones ?? {}))
      if (tone === "light" || tone === "dark") document.documentElement.setAttribute(`data-tone-${region}`, tone);
  }
} catch {
  // The background from index.scss.
}
