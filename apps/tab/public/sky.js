// Before anything else loads: the sky the last tab drew (src/platform/lastSky.ts), so a new tab opens in the colours
// it is about to show. The sky moves with the hours, so an old one is left out. A file, not inline: the CSP.
try {
  const sky = JSON.parse(localStorage.getItem("lastSky") ?? "null");
  const age = sky ? Date.now() - sky.at : -1;
  // A sample "from the future" was written before the clock went back: as old as any.
  if (age >= 0 && age < 2 * 60 * 60 * 1000 && Array.isArray(sky.colors)) {
    document.documentElement.style.background = `linear-gradient(${sky.colors.join(", ")}) fixed`;
  }
} catch {
  // The background from index.scss.
}
