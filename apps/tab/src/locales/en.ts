import type { QualityTier } from "@aw/scene/core/quality";
import type { Sky } from "@aw/scene/params/sky";
import type { Accent, FrameRateChoice, Glass } from "@aw/ui/settings/model";
import type { TimeFormat } from "@aw/weather/format";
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
    /** Offered once, under what was typed first; the name is the engine's. */
    suggestOffer: (engine: string): string => `Turn on suggestions from ${engine}`,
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
    title: "Settings",
    tabs: { general: "General", page: "Page", scene: "Scene", about: "About" },
    place: "Place",
    change: "Change",
    cancel: "Cancel",
    units: "Units",
    language: "Language",
    languageAuto: "Same as Chrome",
    time: "Time",
    timeFormats: { "24h": "24-hour", "12h": "12-hour" } satisfies Record<TimeFormat, string>,
    layout: "Layout",
    layouts: { center: "Weather", clock: "Clock", minimum: "Search only" } satisfies Record<Layout, string>,
    strip: "Forecast strip",
    clock: "Clock",
    details: "Weather details",
    detailsHint: "Feels like, wind and humidity under the weather.",
    googleLinks: "Google links",
    googleLinksHint: "Gmail, Images, apps and your account, as on Chrome's new tab.",
    suggest: "Search suggestions",
    suggestHint: "As you type, from this engine, which gets what you type. Searches still go to Chrome's engine.",
    suggestOff: "Off",
    accent: "Accent color",
    accents: {
      none: "Black and white",
      amber: "Amber",
      green: "Green",
      teal: "Teal",
      blue: "Blue",
      violet: "Violet",
      pink: "Pink",
    } satisfies Record<Accent, string>,
    glass: "Glass",
    glassHint: "How much of the sky shows through the search box and the panels.",
    glasses: { clear: "Clear", default: "Default", frosted: "Frosted" } satisfies Record<Glass, string>,
    sky: "Sky",
    skyHint: "Live follows the clock. The others hold today's sky at that moment, with the live weather.",
    skies: { live: "Live", day: "Day", sunset: "Sunset", night: "Night" } satisfies Record<Sky, string>,
    quality: "Scene quality",
    qualityHint: "Auto steps down when frames drop and tries a step up once a day.",
    /** The auto tier now, after qualityHint. */
    qualityNow: (tier: string): string => `Now: ${tier}.`,
    qualities: {
      auto: "Auto",
      potato: "Potato",
      lite: "Lite",
      low: "Low",
      medium: "Medium",
      high: "High",
    } satisfies Record<QualityTier | "auto", string>,
    frameRate: "Smoothness",
    frameRateHint: "Auto goes by the quality. Still keeps the sky motionless and updates it every minute.",
    frameRates: {
      auto: "Auto",
      "30fps": "30 fps",
      "60fps": "60 fps",
      max: "Max",
      still: "Still",
    } satisfies Record<FrameRateChoice, string>,
    parallax: "Parallax",
    parallaxHint: "The sky shifts a little with the cursor.",
    source: "Source code",
    forecast: "Forecast",
    placeNames: "Place names",
    citySearch: "City search",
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
