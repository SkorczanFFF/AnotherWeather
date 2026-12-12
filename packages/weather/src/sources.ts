/** Where both apps' data comes from, and its licence; `text.ts`'s `credits` are their short credits. */
export const CC_BY = "https://creativecommons.org/licenses/by/4.0/";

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
export const CITY_SEARCH_SOURCE = {
  label: "citySearch",
  name: "GeoNames",
  href: "https://www.geonames.org/",
  licence: "CC BY 4.0",
  licenceHref: CC_BY,
} as const;
