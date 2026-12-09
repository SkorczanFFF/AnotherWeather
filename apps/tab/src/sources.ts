const CC_BY = "https://creativecommons.org/licenses/by/4.0/";

export const FORECAST_SOURCE = {
  label: "forecast",
  name: "Open-Meteo",
  href: "https://open-meteo.com/",
  licence: "CC BY 4.0",
  licenceHref: CC_BY,
} as const;
export const PLACE_NAMES_SOURCE = {
  label: "placeNames",
  name: "© OpenStreetMap contributors",
  href: "https://www.openstreetmap.org/copyright",
  licence: "ODbL",
  licenceHref: "https://opendatacommons.org/licenses/odbl/",
} as const;

/** Where the page's data comes from, with each licence in full (settings); the page's own credits are the short form. */
export const SOURCES = [
  FORECAST_SOURCE,
  PLACE_NAMES_SOURCE,
  {
    label: "citySearch",
    name: "GeoNames",
    href: "https://www.geonames.org/",
    licence: "CC BY 4.0",
    licenceHref: CC_BY,
  },
] as const;
