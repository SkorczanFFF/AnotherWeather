import { CITY_SEARCH_SOURCE, FORECAST_SOURCE, PLACE_NAMES_SOURCE } from "@aw/weather/sources";

/** Where the page's data and the moon's map come from, with each licence in full (settings); the page's own credits are the short form. */
export const SOURCES = [
  FORECAST_SOURCE,
  PLACE_NAMES_SOURCE,
  CITY_SEARCH_SOURCE,
  {
    label: "moon",
    name: "NASA's Scientific Visualization Studio",
    href: "https://svs.gsfc.nasa.gov/4720",
    // Public domain, which is no licence's name: the page says it in its own words.
    licence: null,
    licenceHref: "https://svs.gsfc.nasa.gov/help/",
  },
] as const;
