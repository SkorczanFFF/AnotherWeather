/** Chromium's client hints, which TypeScript's DOM types don't have. */
type WithBrands = Navigator & { userAgentData?: { brands: { brand: string }[] } };

/**
 * The tab's icon as on Chrome's own new tab, Chrome's logo (`favicon.svg`), in Chrome only: Edge, Brave, Vivaldi and
 * Firefox keep the extension's own icon from index.html.
 */
export function chromeTabIcon(): void {
  const brands = (navigator as WithBrands).userAgentData?.brands;
  if (!brands?.some(({ brand }) => brand === "Google Chrome")) return;
  for (const link of document.querySelectorAll('link[rel="icon"]')) link.remove();
  document.head.append(Object.assign(document.createElement("link"), { rel: "icon", href: "favicon.svg" }));
}
