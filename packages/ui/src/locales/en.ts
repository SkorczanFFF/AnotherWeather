/** The source: every other language has the same keys, or the build fails. */
export const en = {
  close: "Close",
  /** Between two ways to do one thing. */
  or: "or",
  place: {
    useLocation: "Use my location",
    locating: "Locating…",
    search: "Search for a city",
    noMatches: "No matching places.",
    searchFailed: "Search is unavailable. Check your connection.",
    notSaved: "Your place couldn't be saved. Try again.",
    blocked: "Location access is blocked. Search for your city instead.",
    timedOut: "Finding your location took too long. Try again, or search for your city.",
    notFound: "Your location couldn't be found. Search for your city instead.",
  },
};

export type UiText = typeof en;
