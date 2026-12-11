# Changelog

Notable changes to the extension, newest first. Versions follow the Chrome Web Store (`public/manifest.json`); the scene's own changes are in [the web app's changelog](../web/CHANGELOG.md), as both draw it from `@yaw/scene`.

## Unreleased

- One pill for every button and field of that shape (the place picker, Lens, the suggestion offer, the settings): 46 px tall with 14 px text, where Lens was 44 and the place picker's text 15; Lens, the offer and the AI Mode chip now light up round the cursor and give under a press like the page's other controls.
- Percentages are written as the page's language writes them ("45 %" in French, "%45" in Turkish).
- Sunrise and sunset times in the ink, as the strip's other labels, only their arrow in the sun's amber (darker under dark ink): amber with its dark halo read 1.1–1.5:1 against a bright sky (the 6.7:1 was the letters against their own halo); in the ink 5.7–7.4:1 over a clear noon, an overcast noon, sunset and night.

## 1.0.0 — 2026-12-09

The first release for the Chrome Web Store, as Not Another Weather Tab: Yet Another Weather Tab while it was made, but weather apps are many and new tabs like this one few.

### The page
- The search comes first: rendered before the settings are read, the first thing to come in, and kept whatever else fails. The weather and the strip each fail on their own, and a failing page falls back to the search alone in its usual place (tried with a broken forecast, a failing page and no WebGL). It searches through `chrome.search` (the browser's own engine, as the Web Store asks of new tab pages), with voice search (typing while it listens takes the box back; its failures show in the box; nothing heard leaves the box as it was), Google Lens (only the first checked image is posted) and AI Mode beside it; typing anywhere outside a field goes into it.
- The weather now: temperature, the sky and what comes next. From a forecast over an hour old (a laptop waking offline) it shows the forecast's hour now, the strip starting there too, and nothing once the forecast has run out, instead of the fetch's reading as if current. The what's-next line reads Open-Meteo's quarter hours first, tells a start under an hour away in minutes ("Rain in 25 minutes", in every language) and places starts and stops to the quarter hour.
- The forecast strip: 12 hours as a temperature line over a band of the coming sky (night, the low sun's glow, day, from the sun's altitude at the place), with sunrise and sunset where suncalc's horizon is crossed and a repeated hour's icon dimmed; or 8 days as low–high bars on one scale of at least 8°, with the day's precipitation and today's temperature now on its bar. Both views are one height, so a switch never moves the page. A missing hourly series drops the hours instead of inventing a clear sky. "Updated" with the time (and the date when not today) beside a refresh button.
- Suggestions as you type, as on Chrome's new tab, from one of the engines Chrome offers in the place's country (30 engines, from Chromium's own data). Offered once, under the first words typed; Chrome then asks for that engine's address alone, and the engine, or none, is in the settings. ↑ and ↓ put a suggestion in the box, Escape brings back what was typed. Words from a voice search never reach the engine, a key more or less, an undo included, until the box is emptied or its text typed over. The search itself still goes to the browser's engine.
- Chrome's corners: Gmail, Images, the Google apps launcher and the account on the right, the settings gear alone on the top-left, the data credits in the bottom-right corner. Plain at rest, glass only while hovered, focused or open, so the search box is the one glass box on the page.
- No bookmarks bar of its own: one was built and then removed with the `bookmarks` and `favicon` permissions. Chrome shows its own bar on this page with "Always show bookmarks bar" (Ctrl+Shift+B), and no API can turn it on.
- Chrome's monochrome new tab logo as the tab's icon; the extension's own icon is a sun behind a glass tile with a lit cumulus.

### Readable over any sky
- Each region of the page (the weather and search, the strip, the credits, Google's corner, the gear) reads the sky drawn behind it and turns its text dark and its glass light over a bright sky, with a halo where neither ink reads well. The frame is copied small right after a render and read in a worker, once a second, so the page never waits for the GPU. Over 25 scenes, 14 of 425 text checks fall under 4.5:1, down from 238.
- A sunrise or sunset at either end of the strip keeps inside it, with its halo (the list clipped it: "↓12:34 PM" read ":34 PM").
- Sunrise and sunset keep the sun's amber over any sky, with a dark halo of their own: darkened with the ink, the colour fell out of gamut into maroon. Their times read at least 6.7:1 over six skies (clear and overcast, at noon, sunset and night) (4.2:1 over an overcast sunset before).
- A new tab opens in the sky the last one drew (sampled every few seconds, painted by `sky.js` before anything loads, if under 2 hours old), in the tone each region last had, and in the scene tier and accent it will have. Else it opens in the browser's light or dark. The scene fades in over it once it has drawn.

### Settings
- In four tabs under a sliding mark (General, Page, Scene, About), each as wide as its word, the dialog as tall as the tallest so a switch never moves it. The accent and the glass had a Style tab of their own; two rows didn't need one, and General with them stays lower than Scene. Every tab follows a change at once; quality, smoothness and parallax stay on this computer, the rest follows the browser profile.
- The place: the device's location (asked once on opening, rounded to 0.01° and named once via Nominatim) or a city search with region and country, shared with the first-run card. The first pick wins in every tab, and the units follow the place's country until changed.
- 20 languages for every text, date and place name (the browser's unless chosen), with the store description in each. The list opens in the page's glass, as do the other lists in the settings (Chrome 135+). A saved place is named again in a new language by its GeoNames id.
- The layout: the weather over the search, a large clock over both, or the search alone; the forecast strip on or off, whatever the layout. A switch the layout leaves nothing to do stays in its place, greyed.
- On request, off by default: the weather's details (feels like, wind and humidity, while the reading is fresh). Seconds in the clock were tried and taken out: they didn't fit the page.
- The glass: clear, default or frosted (less blur and a thinner tint, or more of both, never thinner than the text needs), from the first paint.
- An accent colour: black and white (the default), or one of six hues, each as legible as amber and none red. A hue tints the glass lightly, as Aero did, from the first paint.
- The sky: live, or held at today's noon, sunset or night at the place, with the live weather. It moves to the new day by itself; a debug hour or date pin wins.
- About: the source code, each data source with its licence in full, and the version.

### Speed
- three.js and the scene load in their own chunk: 467 kB of the page first instead of 1.67 MB, and the search arrives 25 ms sooner. The scene starts once the page has come in (its WebGL and shaders hold the main thread for up to a second on a cold GPU cache) and only when there is weather, never over a sky made up.
- Every tab starts at the quality tier this computer measured, instead of stuttering down from high. Once a day it tries the tier above (a week's pause after a failed try), and the quality setting says which tier auto is at.
- Smoothness: auto, 30 fps, 60 fps, max, or still. Still settles the sky in a short burst after each change and once a minute, then draws nothing; it is the default when the system reduces motion, and it still steps the tier down when a burst runs slow.
- On the two lowest tiers the glass goes without its backdrop blur (a denser tint and a still grain): 19 → 22 fps at rest on a weak GPU, 13 → 21 with the settings open.
- A tab hidden for 5 minutes lets its scene go (its WebGL context and GPU memory) and starts it again when shown, over the latest sky sample.
- One forecast in local storage serves every tab. Only a visible tab refetches it, after 15 minutes, and retries on `online` and on coming back. A changed data shape drops it, and a clock set back can't freeze it.

### Motion
- Airy, and all off when the system reduces motion. The search fades up first, the rest a beat later. The strip's columns come in one after another while its line draws on. Dialogs unfold from where they open and leave quicker than they came, turning back if reopened. The search's suggestions unfold under the box on a spring, their rows rising one after another, and fold away quicker; a new list while typing changes the words in place. The settings' panels slide in from their tab's side, rows and launcher icons come in one after another, presses give and spring back, the gear turns, and the clock and temperature tick.

### History
- 2026-12-08: started as its own repository from the web app at `4bb7e3d` (an MV3 new tab page with the scene and the F7 debug menu), then joined the web app's repository as `apps/tab`, with its history rewritten under that path and the same build byte for byte. The scene, the weather data and the design system it shared with the web app became the workspace's packages.
