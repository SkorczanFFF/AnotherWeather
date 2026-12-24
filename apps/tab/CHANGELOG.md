# Changelog

Notable changes to the extension, newest first. Versions follow the stores, the Chrome Web Store and Edge Add-ons (`public/manifest.json`); the scene's own changes are in [the web app's changelog](../web/CHANGELOG.md), as both draw it from `@aw/scene`.

## Unreleased

- The sun's rays go out as the clouds close, and a closed sky draws none; the dark line they left along the horizon is gone. A clear sky costs a weak graphics card about a third less, its glare drawn with the sky ([the web app's changelog](../web/CHANGELOG.md)).
- With the sky still, the clock's separator stands too: it alone kept the browser drawing.
- The package is smaller, 2.5 MB unpacked for 3.0: without the fonts' WOFF copies, which no supported browser loads.

## 1.0.7 — 2026-12-24

- Smoothness offers 60 fps and still: auto and 30 fps are gone, and every quality draws 60 (Medium, Low, Lite and Potato drew 30). A stored auto or 30 starts at 60, or still where the system reduces motion ([the web app's changelog](../web/CHANGELOG.md)).
- A better quality isn't tried while the browser holds pages at 30 fps (Energy Saver): any would pass, and be remembered.
- On Low too the glass goes without its backdrop blur, as on Lite and Potato.
- The page's ink costs a slow computer much less as the sky changes; on Low, Lite and Potato it changes at once, without its transition ([the web app's changelog](../web/CHANGELOG.md)).

## 1.0.6 — 2026-12-21

- 30 fps no longer slows down every second on a 60 Hz display beside a faster one: while the clock's separator lit up, Chrome gave the page that display's own frames, and the sky drew about 24 fps for a third of each second, its frames 50 ms apart. Now they come 30 to 40 ms apart ([the web app's changelog](../web/CHANGELOG.md)).

## 1.0.5 — 2026-12-19

The sky no longer stutters ([the web app's changelog](../web/CHANGELOG.md)).

- Its frames come evenly on any display: 1.0.4 spaced them 30 and 35 ms in turns at 200 Hz, and 5 to 60 ms on a 60 Hz display beside it.
- The skip about once a second on a 60 Hz display is gone: the page read the sky for its text's colours every second, and each read cost a frame. Now it reads five times in the ten seconds after a change, then once a minute.
- Auto smoothness draws at the quality's rate again, 60 fps at High, under a calm sky too.
- A tab nobody touches for 30 s no longer stops its sky, nor jumps as it starts again.

## 1.0.4 — 2026-12-18

- A tab left in view without focus or the pointer over it for 30 s keeps its sky still until either comes back ([the web app's changelog](../web/CHANGELOG.md)).
- Auto smoothness draws 30 fps under a calm sky and 60 only at High quality while rain or snow falls: half the graphics card's work most of the time ([the web app's changelog](../web/CHANGELOG.md)). Its hint names the rate the sky draws at now ("Now: 30 fps."), as Quality's names the tier.
- Smoothness offers auto, 30 fps, 60 fps and still. Max, every frame the display shows (up to 144 or 240 on a fast screen), is gone: past 60 fps this sky shows nothing more for the graphics card's extra work. A stored Max starts at Auto.

## 1.0.3 — 2026-12-17

- Google Lens and AI Mode, which always search with Google, are left out of the search box beside another search engine: the one chosen for the suggestions (which names the engine the browser searches with) or, with none chosen, the browser's own default, Bing in Microsoft Edge and Brave Search in Brave. Chrome's default is Google, so there both stay until another engine is chosen.

## 1.0.2 — 2026-12-16

- The bottom-left corner links the author's Ko-fi page, "Buy me a coffee" in all 33 languages beside a coffee cup (Tabler Icons, MIT, its notice in `third-party-licences.md`), where the source on GitHub was: few who open a new tab know what GitHub is, and the source stays in About. Turkish's is the widest, 181 px, so where the window is too narrow for the corners beside the strip the credits under it keep 200 px clear of it (they kept 140 for the author's GitHub name; at 640 px Ukrainian, Dutch, Turkish and Vietnamese ran into it). Measured 16.12 in all 33 languages, 480 to 1920 px wide.
- About links the same page under the source code, beside the same cup, as the web app's footer does. The row fits on one line in every language and About stays the shortest panel, so the dialog keeps its height (measured 16.12).
- Snowflakes turn and sway visibly ([the web app's changelog](../web/CHANGELOG.md)): each spins at 2–5 rad/s either way and wobbles up to 75° from facing the eye, so it narrows as it turns but never vanishes edge-on. In 1.0.1 a quarter of them turned too slowly to see and the wobble, within 45°, hardly showed. Nothing costs more: quarks' update and the frame's GPU time as before, and on SwiftShader the snow draws cheaper.
- A Firefox build from the same code, for Firefox Add-ons, where it hasn't gone yet: `pnpm build:tab` makes `build/firefox` beside `build/chrome`, the same files with Firefox's manifest (the add-on's id, Firefox 140 at least and the data it sends, which AMO asks of new add-ons) and without Chrome's logo. `pnpm zip:tab` packs every store's upload from the last commit, never from uncommitted files, in a checkout of its own with LF line endings, as AMO's review rebuilds the add-on from its sources: Chrome's and Edge's, Firefox's and the sources. Two runs give the same bytes, and the sources built from scratch give Firefox's 131 files exactly (measured 16.12 on Windows).

## 1.0.1 — 2026-12-15

For Microsoft Edge Add-ons, and for Brave, Vivaldi and the other browsers built on Chromium that install from the Chrome Web Store: the page names the browser, not Chrome.

- In all 33 languages: the suggestions' question ("from the search engine you use in this browser"), the way to its search engine settings and their row, the language's first choice ("Same as the browser", the web app's words, now one text for both), the corner links' hint ("as on Google's home page") and the settings' note on what follows the browser profile.
- Chrome's logo is the tab's icon only in Chrome (by `navigator.userAgentData`'s brands); other browsers show the extension's own icon there.
- The sky of 14.12 ([the web app's changelog](../web/CHANGELOG.md)): no dots and stripes on the clouds, and a cheaper march for it (the frame's GPU time at `high` 0.49 → 0.33 ms, 17 → 21 fps on SwiftShader at `potato`, measured 15.12 against 1.0.0's build); rims that no longer shimmer at night; clouds that change shape as they drift; bases no longer cut by one plane; snowflakes that turn as they fall.
- Rain and snow start with the frame full ([the web app's changelog](../web/CHANGELOG.md)): a still scene's snow kept 40 % of its flakes for good, and a new tab's filled over 20 s. A still tab's rain no longer slants as in a full gust, but as a moving tab's does on average.
- About: the moon's map fits its row in every language, its studio named NASA SVS (the full name broke the row into two lines in all 33 and cut its label in 6), and the name and version stand above the privacy policy's link, under `pnpm dev` too (read from the manifest at build time).
- The privacy policy's link goes to the web app's new address, not-another-weather-app.vercel.app: the web app is Not Another Weather App now. The old address, which 1.0.0 links, stays.

## 1.0.0 — 2026-12-09

The first release for the Chrome Web Store, as Not Another Weather Tab: Yet Another Weather Tab while it was made, but weather apps are many and new tabs like this one few.

### The page
- The search comes first: rendered before the settings are read, the first thing to come in, and kept whatever else fails. The weather and the strip each fail on their own, and a failing page falls back to the search alone in its usual place (tried with a broken forecast, a failing page and no WebGL). It searches through `chrome.search` (the browser's own engine, as the Web Store asks of new tab pages), with voice search (typing while it listens takes the box back; its failures show in the box; nothing heard leaves the box as it was), Google Lens (only the first checked image is posted) and AI Mode beside it; typing anywhere outside a field goes into it.
- The weather now: temperature, the sky and what comes next, in a place named with its country's code ("Overcast in Katowice, PL"), not its name: beside the clock the line has 362 px, and of 22 conditions in 6 places 12 English lines ran past it with the city alone, 25 with the code and 71 with the name (German 18, 46, 95; Japanese 2, 6, 25). From a forecast over an hour old (a laptop waking offline) it shows the forecast's hour now, the strip starting there too, and nothing once the forecast has run out, instead of the fetch's reading as if current. The what's-next line reads Open-Meteo's quarter hours first, tells a start under an hour away in minutes ("Rain in 25 minutes", in every language) and places starts and stops to the quarter hour.
- The forecast strip: 12 hours as a temperature line over a band of the coming sky (night, the low sun's glow, day, from the sun's altitude at the place), with sunrise and sunset where suncalc's horizon is crossed and a repeated hour's icon dimmed. The line and its sky run on into the hour before and the one after, out beside the strip as far as the page has room (a column at most: 90 px on a 1440 px window, 36 px on a 900 px one), and fade out there; or 8 days as low–high bars on one scale of at least 8°, with the day's precipitation and today's temperature now on its bar. Both views are one height, so a switch never moves the page. A missing hourly series drops the hours instead of inventing a clear sky. "Updated" with the time (and the date when not today) beside a refresh button.
- Suggestions as you type, as on Chrome's new tab, from one of the engines Chrome offers in the place's country (31 engines, from Chromium's own data; Qwant's, in 23 European countries, asked in the page's language, as without one it suggests in English). Offered once, under the first words typed, as a question with each of the country's engines in Chrome's order, "No thanks" and a way to Chrome's search engine settings: Chrome doesn't tell an extension which engine it searches with, so the one picked is the one used there, and suggestions and search agree. Chrome then asks for that engine's address alone, and the engine, or none, is in the settings. ↑ and ↓ put a suggestion in the box, Escape brings back what was typed. Words from a voice search never reach the engine, a key more or less, an undo included, until the box is emptied or its text typed over. The search itself still goes to the browser's engine.
- Chrome's corners: Gmail, Images, the Google apps launcher and the account on the right, the settings gear alone on the top-left, the data credits in the bottom-right corner and the source on GitHub in the bottom-left. Plain at rest, glass only while hovered, focused or open, so the search box is the one glass box on the page.
- No bookmarks bar of its own: one was built and then removed with the `bookmarks` and `favicon` permissions. Chrome shows its own bar on this page with "Always show bookmarks bar" (Ctrl+Shift+B), and no API can turn it on.
- One pill for every button and field of that shape (the place picker, Lens, the suggestion offer, the settings): 46 px tall with 14 px text, lit round the cursor and giving under a press like the page's other controls.
- Chrome's monochrome new tab logo as the tab's icon; the extension's own icon is the page's partly cloudy weather icon, its sun amber, on a dark glass tile (a 3D cumulus behind a blue tile until 12.12 stood apart from the page's line icons).
- The strip's temperatures and precipitation and the line of details tick into place when they change (a change of units, a refresh), as the temperature and the clock do.
- Nothing on the page selects but the search box: a double-click, a drag or a long press over the weather or the strip no longer lights it in the system's blue.

### Readable over any sky
- Each region of the page (the weather and search, the strip, the credits, Google's corner, the gear) reads the sky drawn behind it and turns its text dark and its glass light over a bright sky, with a halo where neither ink reads well. The frame is copied small right after a render and read in a worker, once a second, so the page never waits for the GPU. Over 25 scenes, 14 of 425 text checks fall under 4.5:1, down from 238.
- A sunrise or sunset at either end of the strip keeps inside it, with its halo (the list clipped it: "↓12:34 PM" read ":34 PM").
- Sunrise and sunset times in the ink, as the strip's other labels, only their arrow in the sun's amber (darker under dark ink, with less chroma there, or it turns maroon): 5.7–7.4:1 over a clear noon, an overcast noon, sunset and night, where amber with its own dark halo read 1.1–1.5:1 against a bright sky.
- A new tab opens in the sky the last one drew (sampled every few seconds, painted by `sky.js` before anything loads, if under 2 hours old), in the tone each region last had, and in the scene tier and accent it will have. Else it opens in the browser's light or dark. The scene fades in over it once it has drawn.

### Settings
- In four tabs under a sliding mark (General, Page, Scene, About), each as wide as its word, the dialog as tall as the tallest so a switch never moves it. The accent and the glass had a Style tab of their own; two rows didn't need one, and General with them stays lower than Scene. Every tab follows a change at once; quality, smoothness and parallax stay on this computer, the rest follows the browser profile.
- The place: the device's location (asked once on opening, rounded to 0.01° and named once via Nominatim) or a city search with region and country, shared with the first-run card and, as `@aw/ui`'s search and list, with the web app's navbar; ↓ goes into its matches, ↑ from the first back to the field. The first pick wins in every tab, and the units follow the place's country until changed. Until then the sky behind the first-run card is the city the computer's time zone is named after (Europe/Warsaw: Warsaw; Chrome's old names too, Asia/Calcutta as Kolkata), found by Open-Meteo's geocoding among places in that zone, and Katowice for a zone named after none (UTC) or while the lookup fails: it asks nothing, as the browser tells every page its time zone. The city found is kept on the computer with its zone, so a new tab starts from it and its cached forecast without asking again. It was Katowice for everyone.
- 33 languages for every text, date, percentage ("45 %" in French, "%45" in Turkish) and place name (the browser's unless chosen), with the store description in each; 13 of them (Spanish for Latin America and Portuguese for Portugal, traditional Chinese, Danish, Dutch, Romanian, Greek, Indonesian, Malay, Vietnamese, Thai, Hindi, Arabic and Hebrew) written by a model, waiting for native readers. The list opens in the page's glass, as do the other lists in the settings (Chrome 135+), each language named in itself, Latin script first and then each other script, the browser's languages above when it has more than one. A saved place is named again in a new language by its GeoNames id.
- Arabic and Hebrew mirror the page, from the first paint (`sky.js` remembers the direction): the gear and the source link on the right, Google's links and the credits on the left, the strip's hours from right to left with "Now" on the right. A temperature stays "−3°", a clock's digits in their order.
- The wind in a unit of its own (km/h, m/s or mph), following the place's country until changed: m/s in the Nordic and Baltic countries, the former Soviet Union, Mongolia, Japan and Korea, mph with °F and in the UK.
- The layout: the weather over the search, a large clock over both, or the search alone; the forecast strip on or off, whatever the layout. A switch the layout leaves nothing to do stays in its place, greyed.
- On request, off by default: the weather's details (feels like, wind and humidity, while the reading is fresh). Seconds in the clock were tried and taken out: they didn't fit the page.
- The glass: clear, default or frosted (less blur and a thinner tint, or more of both, never thinner than the text needs), from the first paint.
- An accent colour: black and white (the default), or one of six hues, each as legible as amber and none red. A hue tints the glass lightly, as Aero did, from the first paint; on the dark glass of a night sky, which takes the sky's colour whatever its tint (every hue measured alike), the hue is in the glass's edge.
- The sky: live, or held at today's noon, sunset or night at the place, with the live weather. It moves to the new day by itself; a debug hour or date pin wins.
- About: the source code, each data source with its licence in full, the moon's map (NASA's Scientific Visualization Studio, public domain, in the page's language), and the version beside a link to the privacy policy, both apps' page on the web app (English, or Polish for a Polish page), at the dialog's foot, where the other tabs have their note.
- Chrome's search engine, which the box searches with, a button away in Page (`chrome://settings/search`, in the same tab: a link can't open it). With it Page is the tallest tab in 10 languages, by 4–25 px (measured 12.12), and scrolls there: the dialog keeps the height the other tabs give it.

### Speed
- three.js and the scene load in their own chunk: 467 kB of the page first instead of 1.67 MB, and the search arrives 25 ms sooner. The scene starts once the page has come in (its WebGL and shaders hold the main thread for up to a second on a cold GPU cache) and only when there is weather, never over a sky made up.
- Every tab starts at the quality tier this computer measured, instead of stuttering down from high. Once a day it tries the tier above (a week's pause after a failed try), and the quality setting says which tier auto is at.
- Smoothness: auto, 30 fps, 60 fps, max, or still. Still settles the sky in a short burst after each change and once a minute, then draws nothing; it is the default when the system reduces motion, and it still steps the tier down when a burst runs slow.
- On the two lowest tiers the glass goes without its backdrop blur (a denser tint and a still grain): 19 → 22 fps at rest on a weak GPU, 13 → 21 with the settings open.
- A tab hidden for 5 minutes lets its scene go (its WebGL context and GPU memory) and starts it again when shown, over the latest sky sample.
- One forecast in local storage serves every tab. Only a visible tab refetches it, after 15 minutes, and retries on `online` and on coming back. A changed data shape drops it, and a clock set back can't freeze it.

### Motion
- Airy, and all off when the system reduces motion. The search fades up first, the rest a beat later. The strip's columns come in one after another while its line draws on. Dialogs unfold from where they open and leave quicker than they came, turning back if reopened. The search's suggestions unfold under the box on a spring, their rows rising one after another, and fold away quicker; a new list while typing changes the words in place. The settings' panels slide in from their tab's side, rows and launcher icons come in one after another, presses give and spring back, the gear turns, and the clock and temperature tick.

### Licences
- The extension carries `third-party-licences.md`: the licence of each package bundled in it (React, three.js, R3F, drei, three.quarks, suncalc, luxon and the rest) and the fonts' OFL. MIT and BSD ask for their notice in every copy, and minifying drops it from the code. The file is built with the page, so a new dependency adds itself.
- The extension's own code: © 2022–2026 Maciej Skorus, all rights reserved (`LICENSE` in the repository).

### History
- 2026-12-08: started as its own repository from the web app at `4bb7e3d` (an MV3 new tab page with the scene and the F7 debug menu), then joined the web app's repository as `apps/tab`, with its history rewritten under that path and the same build byte for byte. The scene, the weather data and the design system it shared with the web app became the workspace's packages.
