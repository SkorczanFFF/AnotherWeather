import type { Layout } from "../hooks/useSettings";

/** The source: every other language has the same keys, or the build fails. */
export const en = {
  /** As Chrome titles its own new tab. */
  title: "New Tab",
  now: {
    label: "Weather now",
    /** Where "in {place}" would need the place's name inflected, the two are joined without it. */
    condition: (condition: string, place: string): string => `${condition} in ${place}`,
    /** Until the first forecast is in. */
    loading: "Loading the weather…",
    /** No forecast yet, and the browser is offline. */
    offline: "The weather will show once you're online.",
    /** No forecast yet: the fetch failed while online. */
    failed: "The weather couldn't be loaded. Trying again soon.",
  },
  strip: {
    label: "Forecast",
    hours: "Hours",
    days: "Days",
    now: "Now",
    today: "Today",
    sunrise: "Sunrise",
    sunset: "Sunset",
    updated: (time: string): string => `Updated ${time}`,
    refresh: "Refresh the forecast",
  },
  search: {
    placeholder: "Search the web",
    listening: "Listening…",
    voice: "Search by voice",
    image: "Search by image",
    /** Google's own name for it in the language. */
    aiMode: "AI Mode",
    micBlocked: "Microphone access is blocked",
    noSpeech: "Didn't catch that. Try again",
    noMic: "No microphone found",
    voiceUnavailable: "Voice search is unavailable",
    suggestions: "Suggestions",
    /** Over the engines offered once, under what was typed first (each under its own name). */
    suggestAsk: "Suggestions as you type, from the search engine you use in Chrome:",
    engineSettings: "Change search engine in Chrome",
    suggestDecline: "No thanks",
  },
  lens: {
    title: "Search any image with Google Lens",
    /** Around the upload link, in the language's order. */
    drop: { before: "Drag an image here or ", link: "upload a file", after: "" },
    paste: "Paste image link",
    linkLabel: "Image link",
    search: "Search",
    notImage: "That isn't an image. Try a JPG, PNG or WebP file.",
    notLink: "Paste a link that starts with https://",
  },
  corner: {
    images: "Images",
    apps: "Google apps",
    account: "Google Account",
    settings: "Settings",
  },
  /** Google's own names for its apps in the language. */
  apps: {
    gmail: "Gmail",
    drive: "Drive",
    calendar: "Calendar",
    maps: "Maps",
    youtube: "YouTube",
    photos: "Photos",
    meet: "Meet",
    docs: "Docs",
    translate: "Translate",
    news: "News",
    keep: "Keep",
    gemini: "Gemini",
  },
  settings: {
    tabs: { page: "Page", about: "About" },
    place: "Place",
    change: "Change",
    cancel: "Cancel",
    languageAuto: "Same as Chrome",
    layout: "Layout",
    layouts: { center: "Weather", clock: "Clock", minimum: "Search only" } satisfies Record<Layout, string>,
    strip: "Forecast strip",
    clock: "Clock",
    details: "Weather details",
    detailsHint: "Feels like, wind and humidity under the weather.",
    googleLinks: "Google links",
    googleLinksHint: "Gmail, Images, apps and your account, as on Chrome's new tab.",
    engine: "Chrome's search engine",
    suggest: "Search suggestions",
    suggestHint: "As you type, from this engine, which gets what you type.",
    suggestOff: "Off",
    glassHint: "How much of the sky shows through the search box and the panels.",
    qualityHint: "Auto steps down when frames drop and tries a step up once a day.",
    source: "Source code",
    forecast: "Forecast",
    placeNames: "Place names",
    citySearch: "City search",
    moon: "Moon map",
    publicDomain: "Public domain",
    failed: "That change couldn't be saved. Try again.",
    note: "Scene quality, smoothness and parallax stay on this computer. Everything else follows your Chrome profile.",
  },
  prompt: {
    title: "Where's your weather?",
    lead: "The scene shows the live sky over the place you choose.",
    privacy:
      "Searches go only to Open-Meteo and OpenStreetMap. Your place is saved in your browser and syncs with your profile.",
  },
  credits: {
    weather: "Weather data by Open-Meteo",
    places: "Place names © OpenStreetMap",
  },
};

export type TabText = typeof en;
