# @aw/weather — the weather data

The weather both apps show and the scene draws, with no React and no 3D. It does four things:

- fetches the forecast from [Open-Meteo](https://open-meteo.com/);
- finds and names places through Open-Meteo's geocoding and [Nominatim](https://nominatim.org/);
- describes the weather in 20 languages;
- formats every number the apps display.

[`@aw/scene`](../scene) turns its data into a sky, and [`@aw/ui`](../ui) and both apps use it to show it. It is TypeScript source with no build of its own, imported by path: `@aw/weather/services/weatherService`, `@aw/weather/format`, and so on.

## The forecast

`fetchWeather(place, units)` (`services/weatherService.ts`) makes one request to Open-Meteo's `/forecast` for a `Place` (`{ name, lat, lon, countryCode?, id? }`), in the place's own time zone. It needs no API key, gives up after 30 s and returns `WeatherData`:

| Part | What it holds |
|---|---|
| `current` fields | the reading now: temperature and feels-like, humidity, dew point, pressure, wind with gusts and direction, visibility, UV, the WMO weather code, precipitation split into rain, showers and snowfall, total cloud cover and its low, mid and high layers, day or night; today's high, low, sunrise and sunset, and tomorrow's sunrise |
| `atmosphere` | what the scene's cloud physics reads: boundary-layer height, CAPE, lifted index, freezing level, shortwave, direct and top-of-atmosphere radiation, the 850 and 300 hPa winds, and cloud cover with geopotential height at nine pressure levels from 1000 to 250 hPa |
| `hourly` | the hour before and the next 15 hours: temperature, code, chance of precipitation, day or night |
| `quarters` | the next 10 quarter hours' codes (Open-Meteo's `minutely_15`): a 15-minute model over central Europe and North America, the hours interpolated elsewhere |
| `daily` | the next 6 days: high, low, code, precipitation sum and chance, the strongest wind and the day's prevailing direction, the highest UV |
| `today` | today as a whole, in the same fields (its code the day's worst) |

- **Units.** `units` is `metric` (°C, km/h) or `imperial` (°F, mph). Open-Meteo converts temperatures and speeds itself. Pressure, visibility and precipitation stay metric (`units.ts`).
- **Times.** Open-Meteo gives local times without an offset; they are read in the place's zone, never the browser's.
- **Refreshing.** Each app keeps the last forecast for `REFRESH_MS` (15 minutes) and refreshes on that interval. A cached forecast carries `__WEATHER_SHAPE__`, a hash of `types.ts` (`shape.ts`, set by each app's Vite config), so a forecast stored before the data's shape changed is dropped instead of misread.
- **Errors.** A `WeatherError` carries `GEOCODE_FAILED` or `API_ERROR`; anything else thrown is a network failure.

## The weather now and next

- **`now.ts`** reads the weather now from a forecast that may be hours old:
  - the fetch's reading while it is under an hour old;
  - after that, the forecast's hour now, with the quarter hour under way where the quarters reach;
  - nothing once the hours have run out.
- **`outlook.ts`** gives "what's next": the next change in the coming hours (rain starting, snow stopping, dry for the next 12 hours), from the quarter hours first.
  - While something falls, a dip in one quarter isn't a stop.
  - A change under an hour away is told in minutes ("Rain in 25 minutes").
- **`codes.ts`** is the WMO weather-code table: each code's kind (clear, cloud, fog, drizzle, rain, snow, thunder), intensity, flags (freezing, showers, hail, snow grains, rime) and a typical cloud cover. It carries no words.
  - The hour's code and the interpolated cover can disagree, so `codeForCover` re-derives the plain cloud codes 0–3 from the cover shown: under 20 %, 50 %, 80 %.

## Places

- **City search: `searchCities(query, lang)`** (`services/geocoder.ts`). Open-Meteo's geocoding searches in the page's language and the browser's, so "Warszawa" and "Varsovie" both find Warsaw.
  - A match found only in the browser's language is renamed in the page's, by its GeoNames id.
  - Matches rank capitals first, then regional capitals, then by population.
- **Naming a point: `reverseGeocode(lat, lon, lang)`**, through Nominatim.
- **Renaming a place: `placeNameIn(place, lang)`** names a saved place again in another language: by its id, or by its coordinates for a GPS place.
- **Device location: `locate(lang)` and `locateCoords(maximumAge?)`** (`services/locate.ts`) take the device's position, rounded to 0.01° (about a kilometre) before it leaves the browser. Finer is more than a forecast grid needs, and less of it is shared. A fix the browser already has will do if it is under an hour old (the tab, on a desk); the web app asks for one under 5 minutes, as a phone may have moved.
- **Defaults.** Every geocoder call gives up after 8 s. `DEFAULT_LOCATION` (`place.ts`) is Katowice, the place both apps open on.

## Languages

Twenty languages (`LANGS` in `lang.ts`): English, Polish, French, Italian, German, Spanish (Spain and Mexico), Portuguese (Brazil), Russian, Ukrainian, Japanese, Korean, Chinese (simplified), Turkish, Czech, Slovak, Hungarian, Swedish, Norwegian Bokmål and Finnish.

- **`text.ts`** and `locales/<lang>.ts` hold this package's words:
  - the WMO labels (`codeLabel(code, lang)`);
  - the outlook's sentences;
  - the compass points;
  - the unit names;
  - the readings' labels (feels like, wind, humidity).
- **`en.ts`** is the source and the type. A missing key fails the build.
- **`langOf`, `browserLang` and `intlLocale`** map browser tags to ours and back. en-GB keeps its own dates and 24-hour clock.
- **`plural(lang, n, forms)`** picks a plural form through `Intl.PluralRules`.
- No i18n library.

## Formatting

`format.ts` is the only place a number becomes text, always in the page's language:

- **Times:** `formatClockTime(date, "24h" | "12h", lang, timeZone?)`, `formatClockHour`, `formatFetchTime`, `formatLocalDate`, `formatGmtOffset`.
- **Weather:** `formatTemperature`, `formatDegrees`, `formatSpeed`, `formatWind` (speed and compass point), `formatPrecip`, `formatUv`, `formatVisibility`, `formatPercent` ("89 %" in French, "%89" in Turkish).
- **Everything else:** `formatDecimal`, `formatCountry`, `formatCoords`, `formatOutlook`.
- `localeTimeFormat(lang)` gives the language's usual hour cycle.

## Files

```
src/
├── services/     weatherService (fetchWeather, REFRESH_MS), weatherApi (the request and its fields), openMeteoMapper
│                 (the API's JSON → WeatherData), geocoder, locate, errors
├── types.ts      Place, WeatherData and their parts
├── units.ts      metric and imperial: the API's unit names, labels, conversions to SI
├── codes.ts      the WMO table
├── now.ts        the weather now from an older forecast
├── outlook.ts    what comes next
├── place.ts      DEFAULT_LOCATION, browserTimezone
├── lang.ts       the languages
├── text.ts, locales/   the words
├── format.ts     display formatting
└── math.ts       clamp, smoothstep, lerp
shape.ts          __WEATHER_SHAPE__ for the apps' Vite configs (Node)
```

Weather data by [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Place names © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) and [GeoNames](https://www.geonames.org/) (CC BY 4.0).
