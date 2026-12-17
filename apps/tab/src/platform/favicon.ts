import { isBrand } from "./brand";

/**
 * The tab's icon as on Chrome's own new tab, Chrome's logo (`favicon.svg`), in Chrome only: Edge, Brave, Vivaldi and
 * Firefox keep the extension's own icon from index.html.
 */
export function chromeTabIcon(): void {
  if (!isBrand("Google Chrome")) return;
  for (const link of document.querySelectorAll('link[rel="icon"]')) link.remove();
  document.head.append(Object.assign(document.createElement("link"), { rel: "icon", href: "favicon.svg" }));
}
