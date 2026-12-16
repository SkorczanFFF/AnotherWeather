# Not Another Weather Tab

A new tab page for Chrome, Edge and other browsers built on Chromium, with the sky outside on it: a live 3D scene drawn from the forecast for your place (volumetric clouds, the real sun and moon, rain, snow, lightning and frost on the glass) under a search box that always comes first.

## Install

- **[Chrome Web Store](https://chromewebstore.google.com/detail/not-another-weather-tab/befmkaboakdbkgakmjlanpahconigdal)**. Brave and Vivaldi install from there too.
- **Microsoft Edge Add-ons:** the listing is on its way.
- **From source:** `pnpm install` and `pnpm build:tab` in the repository's root, then the browser's extensions page (`chrome://extensions`, `edge://extensions`) → Developer mode → Load unpacked → `apps/tab/build/chrome`. In Firefox (140 or later), until it closes: `about:debugging` → This Firefox → Load Temporary Add-on → `apps/tab/build/firefox/manifest.json`.

## Features

- **Search first.** The box is ready before anything else and keeps working whatever fails (the weather, the scene, the whole page). It searches with the browser's own search engine, with suggestions as you type from one of the engines Chrome offers in your country, once you pick the one you use in the browser; voice search, Google Lens and AI Mode sit beside it. Typing anywhere on the page goes into it.
- **The weather now.** The temperature, the sky in your place (with its country's code: "Overcast in Katowice, PL") and what comes next ("Rain in 25 minutes", from Open-Meteo's quarter hours), with the clock.
- **The forecast strip.** The next 12 hours (a temperature line over the coming sky, from night through the low sun's glow to day, with sunrise and sunset marked, fading out at both ends) or today and the next 6 days (low–high bars on one scale, the day's precipitation, today's temperature now on its bar). "Updated" says when the forecast was fetched, beside a button that fetches it again.
- **The sky.** The scene of the web app (see the [root README](../../README.md#how-the-weather-scene-works)): clouds built from the forecast's layers, the real sun and moon, precipitation, lightning, fog and frost. The Sky setting holds it at today's noon, sunset or night with the live weather.
- **Readable over any sky.** Each part of the page measures the sky drawn behind it and turns its text dark and its glass light over a bright sky, with a halo where neither ink reads well. A new tab opens in the colours the last one drew, so a daytime tab doesn't open black.
- **The corners.** Gmail, Images, the Google apps and the account on the right, as on Google's home page and Chrome's own new tab (a setting turns them off); the settings under the gear on the left, and a link to buy the author a coffee (Ko-fi) below it; the source on GitHub is in the settings' About.
- **Settings.** The place (the device's location or a city search; until one is chosen, the sky of the city your computer's time zone is named after), units, the wind's unit (km/h, m/s or mph), 33 languages (Arabic and Hebrew right to left, the page mirrored), 24- or 12-hour time, the layout (the weather over the search, a large clock, or the search alone), the forecast strip, the clock, the weather's details, Google's links, the search suggestions' engine (and a way to the browser's own), an accent colour, the glass (clear, default or frosted, tinted by the accent), the sky, the scene's quality, smoothness and parallax. Everything but the last three follows your browser profile to your other computers.
- **Light on the computer.** The scene measures which quality tier the graphics card keeps up with and starts every tab at it, trying a step up once a day. Smoothness can cap the frame rate or keep the sky still (redrawn once a minute; the default when the system reduces motion). A tab left in the background lets its scene go after 5 minutes; three.js loads in its own chunk after the search.

## Permissions

| Permission | Why |
|---|---|
| `storage` | The settings (synced, but the scene's quality, smoothness and parallax only on this computer) and, on this computer, the last forecast and the scene's measured quality |
| `search` | The search box sends the query to the browser's default search engine (`chrome.search`), as the Web Store asks of new tab pages |
| Optional: one engine's suggestion address | Asked only when you turn suggestions on, for the engine you pick, which then gets what you type (without cookies); given back when you pick another or turn them off |

No other host permissions: Open-Meteo and Nominatim answer the page directly.

## Privacy

No account, analytics, ads or servers of its own. Your place stays in the browser and goes only to Open-Meteo (the forecast, the city search) and Nominatim (its name). With suggestions on, what you type in the search box goes to the engine you picked for them. The full policy, linked from the settings' About tab: [on the web app](https://not-another-weather-app.vercel.app/privacy/), from the repository's [PRIVACY.md](../../PRIVACY.md) (in Polish: [PRIVACY.pl.md](../../PRIVACY.pl.md)).

## Development

| Command (from the root) | What it does |
|---|---|
| `pnpm dev:tab` | The page at [localhost:5174](http://localhost:5174): `localStorage` instead of `chrome.storage`, a Google link instead of `chrome.search`, no suggestions |
| `pnpm build:tab` | The unpacked extension: `apps/tab/build/chrome/` and `apps/tab/build/firefox/` (the same files, with Firefox's manifest) |
| `pnpm zip:tab` | The stores' uploads from the last commit (uncommitted changes stop it), built in a checkout of their own: `apps/tab/not-another-weather-tab-<version>-chrome.zip` (the Chrome Web Store, Edge Add-ons) and `-firefox.zip` (Firefox Add-ons), without source maps, and `-source.zip`, the sources Firefox Add-ons reviews |
| `pnpm --filter @aw/tab suggest-engines` | Reads Chromium's search engine data again: each country's engines with suggestions and their addresses (`src/platform/suggestEngines.ts`, the manifest's optional host permissions); then `pnpm fix` |

F7 opens the scene's debug menu (after a click on the page: a new tab starts with focus in the address bar). The version lives only in `public/manifest.json`.

### The packages from their sources

As Firefox Add-ons' review builds `-source.zip`, on any system:

1. Node.js 24 with npm. The repository installs only with pnpm, which brings the Node it builds with (`devEngines` in the root `package.json`).
2. In the sources' root: `npx pnpm@12.11.2 install --frozen-lockfile`, then `npx pnpm@12.11.2 build:tab`.
3. `apps/tab/build/firefox/` holds the files of `not-another-weather-tab-<version>-firefox.zip`, and beside them the `.map` files the package leaves out.

```
apps/tab/
├── public/             # manifest.json, _locales/ (the store description), icons/
├── scripts/            # The stores' packages, the suggestion engines from Chromium's data
└── src/
    ├── App.tsx         # The page: the scene, the weather and the search, the strip, the corners
    ├── components/     # weather-now, search (+ Lens), forecast-strip, corner, settings, location-prompt
    ├── hooks/          # Settings, the shared forecast cache, the remembered tier, the place's name, when the scene starts and when a hidden tab lets it go
    ├── platform/       # chrome.storage, chrome.search, suggestions, speech, Google's links, the version
    └── locales/        # The page's words in 33 languages
```

The data, the scene and the design system are the workspace's packages (`@aw/weather`, `@aw/scene`, `@aw/ui`). The history is in [CHANGELOG.md](CHANGELOG.md).

## Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Place names © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) and [GeoNames](https://www.geonames.org/) (CC BY 4.0). Fonts: Chakra Petch, Geist Mono and Exo 2 (SIL Open Font License). The moon's map: [NASA's Scientific Visualization Studio](https://svs.gsfc.nasa.gov/4720) (public domain). The coffee cup is [Tabler Icons](https://tabler.io/icons)' (MIT). The licences of the code, fonts and icon bundled in the extension are in it as `third-party-licences.md`.

## Licence

Copyright © 2022–2026 Maciej Skorus. All rights reserved: see [LICENSE](../../LICENSE).
