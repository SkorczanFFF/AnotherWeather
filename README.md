# Another Weather

A live 3D sky computed from the weather forecast, and the two things built on it:

- **[Not Another Weather App](apps/web)**: the weather web app, with the sky behind liquid-glass cards, city search and a map. [Live demo](https://not-another-weather-app.vercel.app).
- **[Not Another Weather Tab](apps/tab)**: a new tab page for Chrome, Edge and other browsers built on Chromium, with the same sky, the weather now and a search box that comes first. [In the Chrome Web Store](https://chromewebstore.google.com/detail/not-another-weather-tab/befmkaboakdbkgakmjlanpahconigdal).

Don't get wet — check the weather first!

## How the Weather Scene Works

- **Clouds**: a raymarched volumetric layer whose base, top, cover, type (stratus → cumulus → cumulonimbus) and density come from the forecast: temperature and dew point, boundary layer height, CAPE and lifted index, cloud cover and height per pressure level, and measured sunlight. A mid-level layer shows as a thin sheet above a low deck, cirrus as a separate high layer; no layer is drawn above the measured total cover. Low and mid clouds drift with the 850 hPa wind, cirrus with the 300 hPa wind (sped up, as a time-lapse).
- **Sun and moon**: real positions (suncalc), squeezed into the frame so they stay visible: on wide screens they travel in the margins beside the content (morning on the left, afternoon on the right). The moon shows its real phase, its lit side tilted as in the sky. Cloud undersides glow red at sunset; stars come out at night.
- **Light**: god rays through gaps in the cloud when the sun is near the frame, a glow round the sun, and a lens flare (from a bright moon too) that cloud in front puts out.
- **Precipitation**: rain, drizzle, freezing rain, snow, sleet (rain with wet snow), snow grains and hail, with rates from the forecast; gusty wind slants rain and pushes snow, showers come in pulses.
- **Thunderstorms**: lightning bolts that light up the cloud they strike from.
- **Fog and haze**: from the reported visibility: horizon haze, and fog under 1 km.
- **Frost**: the window frosts from the edges from −1 °C (nothing at 0 °C or 32 °F), gradually from a thin rim to full at −18 °C (more in humid air), and glazes under freezing rain or rime fog.
- **Diamond dust**: sparkling ice crystals in very cold (≤ −10 °C), mostly clear, humid air with nothing falling.
- **Quality tiers**: the scene steps down (high → medium → low → lite → potato) when the frame rate can't keep up. Every tier draws the same sky; the two lowest render it below the screen's pixel size, and over the three lowest the glass drops its backdrop blur. A still scene draws a short burst after each change and once a minute, then nothing.

How each of these is computed, from the forecast's fields to the frame on screen: [packages/scene](packages/scene/README.md).

## The Repository

A pnpm workspace: two apps on three packages, the packages TypeScript source imported by path (no build of their own).

```
apps/
├── web/        # Not Another Weather App (Vercel)
└── tab/        # Not Another Weather Tab (Manifest V3 extension)
packages/
├── weather/    # @aw/weather: the weather data, Open-Meteo and Nominatim, 33 languages, display formatting; no 3D
├── scene/      # @aw/scene: weather → scene parameters, the 3D sky and its textures
└── ui/         # @aw/ui: the design system (liquid glass, tokens, dialogs, controls, the debug menu), the apps' icon
```

Each app and each package has its own README, and each app its CHANGELOG. Both apps' privacy policy is [PRIVACY.md](PRIVACY.md) (in Polish: [PRIVACY.pl.md](PRIVACY.pl.md)), shown on the web app at [`/privacy/`](https://not-another-weather-app.vercel.app/privacy/).

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 + TypeScript 7 |
| Build | Vite 8, pnpm workspace |
| Styling | Sass (SCSS); Chakra Petch, Geist Mono and Exo 2, bundled from @fontsource |
| 3D Scene | Three.js, React Three Fiber, @react-three/drei, three.quarks (particles), suncalc; own GLSL shaders (volumetric clouds, sky, frost) |
| Weather | [Open-Meteo](https://open-meteo.com/) forecast and geocoding (free, no API key), Nominatim (place names) |
| Date/Time | Luxon |
| Lint and format | [Biome](https://biomejs.dev/) |

## Getting Started

You need **pnpm** (any recent one: the repo pins pnpm 12 and Node.js 24 in `devEngines`, and pnpm downloads both for it; npm and yarn refuse to install it) and a WebGL-capable browser.

```bash
git clone https://github.com/SkorczanFFF/AnotherWeather.git
cd AnotherWeather
pnpm install
pnpm dev        # the web app
pnpm dev:tab    # the new tab page
```

No environment variables: Open-Meteo and Nominatim are called from the browser.

| Script | Description |
|---|---|
| `pnpm dev` / `pnpm start` | The web app's development server |
| `pnpm preview` | Serve the web app's production build |
| `pnpm dev:tab` | The new tab page's development server |
| `pnpm build` | Type-check and build both apps |
| `pnpm build:tab` | Build the extension into `apps/tab/build/chrome/` and `apps/tab/build/firefox/` |
| `pnpm zip:tab` | Pack the extension for the Chrome Web Store, Edge Add-ons and Firefox Add-ons, from the last commit |
| `pnpm check` / `pnpm fix` | Lint and format check with Biome / apply its safe fixes |

## Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Place names © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) and [GeoNames](https://www.geonames.org/) (CC BY 4.0). The moon's map is [NASA's Scientific Visualization Studio](https://svs.gsfc.nasa.gov/4720)'s CGI Moon Kit (public domain). Each build lists the packages and fonts it bundles, with their licences, in `third-party-licences.md`.

## Licence

Copyright © 2022–2026 Maciej Skorus. All rights reserved: see [LICENSE](LICENSE).
