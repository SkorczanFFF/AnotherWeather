# Yet Another Weather App

Yet another weather app — but the background is a live 3D sky computed from the forecast: volumetric clouds from the model's cloud layers and atmosphere, real sun and moon positions, rain, snow, hail, lightning and frost on the glass. Liquid-glass UI that adapts to how bright the sky is.

Don't get wet — check the weather first!

## Live Demo

[https://www.yet-another-weather-app.skoftware.pl](https://www.yet-another-weather-app.skoftware.pl) (mirror: [yet-another-weather-app.vercel.app](https://yet-another-weather-app.vercel.app))

## Features

- **City search** — worldwide geocoding (Open-Meteo), listing what it finds as you type with region and country, so of two places with one name the right one is a click away; matches are ranked capitals first, then regional capitals, then by population. The search runs in the page's language and the browser's, and in English when neither finds anything, so local names like "Warszawa" or "Waszyngton" resolve too. The app opens on the last place it showed; the first time, without asking for your location, on the city your computer's time zone is named after (Katowice for a zone named after none)
- **Geolocation** — weather for your current location via the browser Geolocation API; the place name comes from Nominatim reverse geocoding
- **Map picker** — resizable drawer with a Leaflet/OpenStreetMap map (a full-width sheet on narrow phones); click to drop a pin, confirm to load it
- **Current conditions** — condition and icon, temperature, feels like, today's high/low, wind (speed and direction), humidity, pressure, UV index, visibility, cloud cover, precipitation and dew point; a live clock and the sun's arc from sunrise to sunset (the moon's from sunset to sunrise at night), all in the location's time zone
- **Hours** — the next 24 hours, or a day picked from the week: each hour's icon, temperature on a line over the sky (night, the low sun's glow, day) with sunrise and sunset, what falls (a bar by the amount, the chance from 30 %) and the wind with its direction
- **The week** — today and the next six days as tiles to pick from: icon, high and low on one scale for the week (today's temperature now marked on its bar), precipitation and max UV
- **Units** — Metric (°C, mm) or Imperial (°F, in), and the wind in km/h, m/s or mph, in the settings; pressure (hPa) and visibility (km) stay metric. The first visit takes the units of where the computer is, by its time zone (°F in the US, its territories and the few countries reporting in it), and a searched place never changes them: New York looked up from Poland stays in °C. The wind's comes the same way: m/s in the Nordic and Baltic countries, the former Soviet Union, Mongolia, Japan and Korea, mph with °F and in the UK, km/h elsewhere.
- **Weather-driven 3D scene** — see [how the weather scene works](../../README.md#how-the-weather-scene-works)
- **Parallax** — the camera shifts slightly with device tilt on phones (iOS asks for permission on the first tap) and with the mouse elsewhere
- **Adaptive liquid glass** — each card, the navbar and the footer take their ink from the sky behind them: dark text on light glass over a bright day, light text at night, a halo where neither reads well; the next visit starts in the last one's ink. Edges light up near the cursor
- **Silent refresh** — data reloads every 15 minutes without a loader; a failed refresh keeps the data on screen
- **Quality tiers** — phones start on `low`, desktops on `high`; the scene steps down (high → medium → low → lite → potato) when the frame rate can't keep up. Every tier draws the same sky; the two lowest render it below the screen's pixel size
- **Settings** — behind the gear in the navbar, as the new-tab extension's: the units, the wind's unit, the language (the browser's, or one of 33; Arabic and Hebrew mirror the page), the time format (24 or 12 hours), the accent colour and the glass (clear, default or frosted), the sky (live, or held at noon, sunset or night), the scene's quality, smoothness (auto, 30, 60 fps, the display's rate, or still: the default when the system reduces motion) and parallax. Kept in this browser; every open tab follows
- **Privacy policy** — [`/privacy/`](https://yet-another-weather-app.vercel.app/privacy/), linked from the footer: both apps' policy in English and Polish on glass over the live sky of the place last shown here (or of your time zone's city), asking for no location
- **Debug menu** — F7 (or 5 quick taps on the footer status on phones): weather presets, time and date, every scene input, cloud physics pins and readout, quality tier and parallax pins, perf readout, forced lightning

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 + TypeScript 7 |
| Build | Vite 8 |
| Styling | Sass (SCSS); Chakra Petch, Geist Mono and Exo 2 (Cyrillic), bundled from @fontsource |
| Weather API | [Open-Meteo](https://open-meteo.com/) (free, no API key required) |
| Geocoding | [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api), Nominatim (reverse) |
| 3D Scene | Three.js, React Three Fiber, @react-three/drei, three.quarks (particles), suncalc; own GLSL shaders (volumetric clouds, sky, frost) |
| Maps | React Leaflet + OpenStreetMap |
| Date/Time | Luxon |
| Icons | Own line-art SVG (`@aw/ui/icons`) |
| Notifications | react-toastify (invalid city name, geolocation errors) |
| Analytics | Vercel Analytics |
| Deployment | Vercel |

## Getting Started

From the repository's root (see [its README](../../README.md#getting-started) for pnpm and the other app):

```bash
pnpm install
pnpm dev
```

The dev server opens [http://localhost:3000](http://localhost:3000) in the browser. `pnpm build` type-checks and builds it into `apps/web/build/`, `pnpm preview` serves that build.

## Project Structure

```
apps/web/
├── index.html, public/     # The page, favicon and manifest
├── privacy/index.html      # The privacy policy's page, a second entry of the same build
└── src/
    ├── App.tsx             # Top-level state and layout
    ├── hooks/              # useWeather (fetch + refresh), useSettings (kept in this browser)
    ├── services/place.ts   # A searched name, a picked match or a map point → a named place
    ├── components/         # UI: navbar, current/hourly/weekly cards, footer, map picker, settings
    ├── privacy/            # The privacy page: the repository's PRIVACY.md and PRIVACY.pl.md over the scene
    ├── locales/            # The app's words in 33 languages
    └── styles/             # The app's own tokens
```

The weather data, the scene and the design system are the workspace's packages (`@aw/weather`, `@aw/scene`, `@aw/ui`). The history is in [CHANGELOG.md](CHANGELOG.md).

## Privacy

No account, ads or cookies. Settings and the last forecast stay in your browser; places go to Open-Meteo and Nominatim, and Vercel Web Analytics counts visits without cookies. The full policy: [`/privacy/`](https://yet-another-weather-app.vercel.app/privacy/), from the repository's [PRIVACY.md](../../PRIVACY.md) (in Polish: [PRIVACY.pl.md](../../PRIVACY.pl.md)).

## API

This app uses the [Open-Meteo API](https://open-meteo.com/) — a free, open-source weather API that requires no API key or registration. No environment variables are needed.

## Credits and licence

The data, the moon's map and the bundled packages are credited in the [root README](../../README.md#credits). Copyright © 2022–2026 Maciej Skorus. All rights reserved: see [LICENSE](../../LICENSE).
