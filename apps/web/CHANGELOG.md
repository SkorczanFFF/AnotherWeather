# Changelog

Notable changes, newest first. Dates are commit dates; history before 2026-10 is condensed from `git log`.

## Unreleased

### Changed (scene)
- Snowflakes turn as they fall, as most real ones spiral, rotate or flutter (Kajikawa 1982: about 80 % of early snowflakes): each spins in its own plane at its own rate, up to 2 rad/s (115°/s) either way, so a few hardly turn, and wobbles away from facing the eye every 3–8 s, never past 45°: turned freely in 3D, a flake seen edge-on read as a raindrop's streak, and so did one tilted from the screen's plane near the frame's sides, where that plane is already up to 40° from the eye. Before, each kept the angle it was born with. A still scene holds them: no pixel changed over 3 s. Cost: quarks' update +0.3 ms a frame at ~1000 flakes (`high`), +1.3 ms with the CPU slowed 4×.
- The clouds change shape as they drift, as gusts and updrafts reshape them. Their noise moves slowly through its third axis, each cell turning over in about its size ÷ a speed, the small ones first, and the billows rise: 0.3 m/s for a stratus deck to 2 m/s for a storm, 1 m/s for cirrus, time-lapsed 4× as the drift. Before, only the cover's largest cells changed, over hours, and the billows sank at 0.8 m/s, so the clouds crossed the sky rigid. No cost seen: 40 ms a frame either way on SwiftShader at `potato`.
- The clouds' rims no longer shimmer, most of all at night, where a moonlit rim is bright against a dark sky. A thin rim catches none, one or two of the march's samples, differently in every frame; the resolve took 30 % of each new sample and let that through. A moving scene now takes 10 % (2 % where a pixel is only upsampled): under a full moon 0.8 % of the sky's pixels move by more than 2 levels from frame to frame, from 8.7 %, with no smear behind clouds in a 25 m/s wind at 30 fps. A still scene keeps 30 %, as its short settle must converge: at 10 % one settle left the rims of the sky before a change.
- No more dots and stripes on the clouds. The march stepped through empty air three times as far as through cloud, and its starting offset spread over a third of that step, so it stepped over thin cloud: in some pixels and not their neighbours on a near cloud's thin rim (dark dots), and in the same rows frame after frame along a far deck (horizontal stripes), whole far cloud tops missing in places. Every step is now the fine one, about 2 % of the distance, which is also cheaper: the march took 0.40 → 0.33 ms a frame on a desktop GPU and 22.5 → 19.9 ms on SwiftShader at the lowest tier (a broken deck at dusk; 16.3 → 13.7 ms at night).
- Snowflakes are drawn in code (`layers/precip/textures.ts`): three stellar dendrites, a dense feathery one, one with leaf-shaped arms and one in between, with soft edges, in place of three 32 px PNGs from a Photoshop brush pack whose licence couldn't be traced. They cover as much as the PNGs did (mean alpha 0.29, 0.16, 0.22 against 0.30, 0.16, 0.23), and the atlas is whole from the first frame instead of starting as dots and filling in as the PNGs loaded.
- A thin daytime crescent is as faint as in the sky. The moon's fade was applied before sRGB encoding, whose toe lifted faint values, so a crescent 10 % lit was drawn nearly as bright as a half moon. It is now applied after, as for the sun's glow. A moon at least 35 % lit looks as before, at a higher opacity (0.45 → 0.7). Measured in Massawa on 12.12 at 17:00, desktop Chrome, the crescent (11 % lit, 42° up) lifts the sky by 19 at its brightest, down from 53 on 0–255. The half moon of 17.12 is unchanged (57–71), and so is the night (221).
- The moon's lit side is tilted as in the sky, as seen facing the moon (suncalc's position angle of the bright limb less the parallactic angle), instead of aimed at the sun on screen, which sits where the squeeze puts it. In Massawa on 12.12 the crescent's lit side pointed 107°, 111° and 114° from straight up at 16:00, 17:00 and 18:00 (clockwise), against 121°, 139° and 152° outside: towards sunset it now lies like a boat, as an evening crescent does in the tropics.
- The moon stays on its own side of the sky. With the sun up on the same side and the moon nearer the middle, the moon was mirrored to the other side from its transit until well into the dusk. On 12.12 in Massawa the waxing crescent was really just west of south, above the sun. On screen it showed on the left from 15:00, drifted further left for three hours, then crossed the screen (about 1200 px) between 18:10 and 18:35. Now the moon only moves away from the sun where the squeeze would bring them within 8° on screen, and never nearer than 4° (the sun's rim ends about 4° out). Without the mirror they come that near a few hours a year on a desktop screen and up to ~230 h on a phone, whose frame is narrow. Even then the two discs never touch.
- The sun and the moon stay in the frame in the tropics. Where they pass on the far side of the zenith, behind the camera (the sun in Eritrea from April to August, Eritrea's full moon of 24.12 at midnight), they went over the frame's top edge and then jumped from one side edge to the other. A body behind the camera is now folded over the zenith to its mirror image in front as it climbs from 35° to 55°, and none comes nearer than 5° to the top edge where it is on screen, which is lower towards the sides (36° at the side edges of a 16:9 frame against 47° in the middle). Over 2026 on a 1920×1080 screen with the content column, the sun was off the frame 376 h in Massawa, 553 h in Singapore and 199 h in Rio, and it jumped from one edge to the other 31–182 times; now 0 h, with 4–18 quick crossings behind the cards. On a phone it jumped 14–178 times, now none. Warsaw is unchanged; at Cairo and Sydney a summer sun high in the morning, still behind the camera, moves up to 130 px further in.
- Sunset and sunrise keep to the given hour, as the sky outside does: no sunset colours until the sun is 2° up (in Poland's December, a quarter of an hour before sunset), all of them just after the given time; the day's light lasts until sunset and fades through civil twilight, sooner under a deck, and night comes a few minutes after civil dusk, at ~2 lx (in Poland's December 35–39 minutes after sunset under a clear sky, 20–25 under an overcast; 21 at the equator, 53 in Helsinki), with sunset's colours gone by then, and the stars come out after it, the first past civil dusk, all by nautical dusk; dawn mirrors all of it. Night used to come only with the sun 12° down and the horizon stayed warm to 8° down: an orange band at the horizon until ~16:30 after a 15:38 sunset, when it had been night outside since ~16:15. The colours used to come in with the sun at 18–22°, so the December afternoon was a sunset from 14:00: at 14:46 (sunset 15:38) clouds pink and three quarters of the way there, a clear sky down to 60 % of its light by sunset. The sun's light now takes its colour from the air it crosses (the air mass towards the sun, through clear air's optical depths fitted to Rayleigh, aerosol and ozone spectra): white from 25° up, golden at 6°, orange within a degree of the horizon, never pink (a straight blend from white to red-orange passed through salmon). The clear sky keeps the light of a sun 6° up until sunset, as an adapted eye sees it (the Preetham sky dimmed with its sun all afternoon). Measured in Katowice with the sun 3° up: no pink under a broken or a 90 % deck (the frame's pinkness 7–10 → 0–2), no orange band over a clear horizon (its red over blue 39 → 8); the page's measured light 1.0 until sunset (was 0.42 clear, 0.66 under the 90 % deck), 0.06–0.32 25 minutes after, night (≤ 0.09) from 30–40 minutes after.
- Rain and snow fall in layers when the wind blows across the view: each particle takes the wind at its distance, turned a little its own way by slow eddies (about 6 m deep, turning over a minute; ±30 % of the wind in the open, up to ±50 % for the nearest drops), so the near drops may slant one way and the far ones another. A particle keeps its velocity for life, so the eddies change only with depth and slowly, read where it crosses the eye's height: read anywhere along its path they gave neighbours different winds, noise rather than layers; with the wind along the view, drops of different fall speeds cross the layers at different slants, so there the eddies fade. Every edge of the frame now follows a particle's drift in depth: with the wind towards or away from the viewer, rain and snow no longer appear or vanish mid-frame (rain blowing at the viewer: over half the drops appeared up to a fifth of the frame below its top), only at the volume's far end, a few pixels across, and as many flakes fall near the window as in a crosswind (snow blowing at the viewer: 175 within 30 m, now 583). A still scene redraws its rain and snow when the wind changes.
- Diamond dust glints instead of hanging in place as steady points: each crystal shows only in a brief flash, now and then, as a turning face sends the sun to the eye (the real glint lasts milliseconds; drawn as a tenth of a second, as the eye takes it in). The crystals fill the frame's depth, from beside the eye to 40 m away, instead of a box beside the camera, where every glint was large and quick: far ones are small, faint points that cross the frame slowly, a near one now and then a large flash. Its own points instead of drei's `<Sparkles>`, several times the crystals, each lit a few % of the time. It drifts with the wind (as snow) and sinks a few centimetres a second, each crystal at its own speed; a still scene holds it.
- Dusk as an adapted eye sees it: an overcast stays light until sunset and darkens through the twilight after it, sooner under a thick deck — in Poland in December half 20 minutes after sunset, dark at 30, night at 45; at the equator 13, 20 and 24 minutes. It is the sky's illuminance by the sun's altitude (USNO Circular 171) through the deck, as an eye adapted to the day takes it. The deck used to darken from a 10° sun: in Poland's December from 14:00, all day at 64° N, and Tromsø's polar noon was night (now a dim day).
- Under a closed deck no red before the sun is within 2° of the horizon (its far gap), the red going once Earth's shadow reaches the deck; the light through a deck in that shadow is the twilight sky's blue, so dusk under an overcast turns blue-grey, not mauve.
- The blue hour stays blue while the daylight lasts (at 50°, to civil dusk), then turns to night's; a white night is blue all night.
- A thick deck is lit from above whatever the sun: a winter noon is as light as a summer one (overcast 191 → 204, a storm 123 → 159 in sRGB).
- Diamond dust glitters only in sunlight (in twilight and at night it read as moving stars), and frost keeps to the screen's edges at any amount (heavy frost alone at first), 40 % less along a corner's diagonal, so a corner goes no deeper than the edges beside it.
- The frost comes in 2 °C sooner: below 0 °C the glass frosts as it did 2 °C colder, so −1 °C shows the thin rim at the edges that −3 °C showed (0.05 of full frost, was 0.008: nothing to see) and the frost is full at −18 °C, no longer −20 °C. It still starts only below 0 °C.
- Nothing frosts the glass while the page reads 0 °C or 32 °F: the frost starts below −0.5 °C, where the page reads −1 °C, at the same thin rim, and so does the glaze of freezing rain or drizzle and rime fog. A reading of 0 °C showed a rim of up to 0.036 of full frost (32 °F up to 0.031; the pane shows from 0.003), rain just under 0 °C glazed a third of the glass, and a code for freezing rain or rime fog did so at any temperature.
- Rain with snow in it just under 0 °C (sleet, wet snow) no longer glazes the glass as freezing rain does: at −0.7 °C, 0.23 mm of rain and 0.12 cm of snow frosted the corners as −11 °C would (0.35 of full frost); now they frost as dry air at −0.7 °C does. Its drops are no longer drawn in freezing rain's icy tint either; a code for freezing rain or drizzle glazes whatever falls with it.
- Sunrise and sunset follow the air and the cloud height: mist mutes the glow under any deck (a broken deck in 3 km mist is grey, no longer orange), and low clouds go dark once Earth's shadow reaches them (~2° after sunset for a deck 1 km up, ~4° for cirrus) instead of glowing red until −6°.
- Overcast at dusk in poor visibility (a winter stratus deck in mist or snow) stays grey: no red cloud base, haze or veil. The low sun gets under a closed deck only through a far gap at the horizon, and hazy air swallows that light; with good visibility a third of the glow is left, and a broken deck keeps its red sunset.
- Twilight: a deep blue sky over a warm horizon glow through the blue hour, instead of a dull grey with a pale band at the bottom.
- The moon no longer spends the middle of the night behind the cards (it crosses the content column in minutes, not hours), stays on the far side from the sun through the whole twilight, and fades out when low over the horizon by day.
- Overcast at dusk: the horizon and the sky veil under the red-lit deck turn dark and warm instead of a pale grey band; the sun's disc no longer shows through the ground haze after sunset.
- Lens flare for the sun (and a bright moon at night): aperture ghosts along the axis through the frame's centre, a faint rainbow ring and diffraction spikes; clouds over the source put it out.
- Sun and moon no longer huddle in one gutter: with both up on the same side, the moon nearer the middle moves to the other side — the evening's waxing crescent rises on the left while the sun sets on the right, and glides back after sunset.
- Rain and hail spawn further from the camera: no more single drops slashing across the frame or blurred hailstones in front of the lens.
- The sun glows: a rim and halo of light round the disc (`SunGlow`), full by a low sun, gentle high up so the disc keeps its edge; off under overcast and fog.
- A low deck under a mid sky gets a thin mid layer (altocumulus/altostratus sheet) above it — both layers show instead of the mid cover folded into the low deck.
- No more floating cotton balls: the fine part of the cover noise only shapes the rims of cells, isolated islands of it are gone.
- Tall towers: the light march covers a near cone plus one long step, jittered — no terraces or stripes along lit flanks.
- Overcast and rain decks are mottled from below: the diffuse light under a closing deck follows the local column thickness (its lumpy-base factor), so thinner patches are brighter — it was one flat grey once nearby clouds rendered at all.
- God rays read: clouds now cut shadow lanes into the bright air round the sun (the composite dims the sky behind them through its alpha), the clear share of each ray is contrast-raised, only thick cloud occludes (cirrus no longer greys the whole sky), and a 4-tap tent hides the jitter. A clear sky keeps the glare round the sun (the whole pass used to be skipped with no clouds).
- Sun disc 0.95° → 1.4° radius.
- Clouds: sun and moon light crossfade at dusk instead of switching (a ~6× jump), and the moon lights them from its real altitude (no more rim-lit outlines under a bright moon); the shell base has a 30 m floor.
- Potato tier: the deck draws its own exp² fog (identical look); `FogLayer` and the fog-density signal are gone.
- Lightning reuses one line geometry instead of rebuilding a drei `<Line>` (and its shader) per strike.
- Precipitation: a fresh particle renderer per rebuild, the old one fully disposed (emptied batches piled up before).
- The 2D noise texture is baked only when frost or the potato deck first shows; the star field no longer reshuffles on resize.

### Changed (UI)
- The navbar stays at the top as the page scrolls. Once the page has scrolled, its controls float over the cards on a deeper shadow (`--glass-drop`, `@aw/ui`'s glass) and the name condenses to the apps' icon, as bare text would lie on the cards' own; a strip of glass across the width behind them, tried first, read as a heavy bar. On a phone only the search row stays, 12 px from the top: the brand and the gear scroll away with the page and come back at its top. Focus scrolled into view keeps clear of it (`scroll-padding-top`: where the navbar ends, measured by `Navbar`).
- A privacy policy page, `/privacy/`, linked from the footer and from the extension's About tab: both apps' policy, the repository's `PRIVACY.md` and `PRIVACY.pl.md` read at build time, on denser glass cards over the live scene, in English or Polish (a switch, `?lang=`; Polish for a Polish app, English for any other), without touching the app's settings. The sky behind it is the place last shown in the app in this browser, else the city of the browser's time zone, and a line under the policy says which and that the page never asks for a location. A second HTML entry of the same Vite build, its own small chunk. Its text reads 5:1 and more at night and 7:1 by day and at sunset (over an overcast Warsaw and a clear Dubai, desktop and phone).
- The first visit opens on the city the computer's time zone is named after (Europe/Warsaw: Warsaw, America/Chicago: Chicago; Chrome's old names too, Asia/Calcutta as Kolkata, Europe/Kiev as Kyiv), found by Open-Meteo's geocoding among places in that zone so Warsaw isn't Warsaw, Indiana, and on Katowice for a zone named after none (UTC); a failed lookup is an error with its retry, as a failed search is, not Katowice. It asks for no location: the browser tells every page its time zone. It was Katowice for everyone.
- The brand (the icon and the two-line name) is a component of its own (`components/brand/`), shared by the navbar and the privacy page.
- The moon in the hours, the week and the condition's icon is in the text's colour, no longer in the sun's amber: only the sun and lightning are warm.
- A day picked from the week draws its hours in, as the tab's strip draws itself in: the columns rise one after another (35 ms apart), the line and its sky draw from the first hour (right to left in Arabic and Hebrew), the bars grow and the sunrise and sunset times show as the line reaches them. Not on the first load, where the card rises in, nor when the system reduces motion. The day shown is kept by its date: at midnight a picked day no longer redraws or scrolls into sight by itself.
- Every reading on the cards ticks into place when it changes (a change of units, a refresh, another place), as the temperature and the clock did: feels like, high and low, the readings under them, the week's and the hours' numbers.
- Nothing on the page selects: a double-click, a drag or a long press over the weather, a label or a control no longer lights it in the system's blue (`@aw/ui`'s base, in both apps). The search field selects what is typed as before.
- The hours and the week work together, as the new-tab extension's strip does but both on the page at once: the week's tiles (today now first) pick the day whose hours the card above shows, the next 24 hours for today. Each hour has its icon (dimmed where it repeats the one before), its temperature on a line over the sky (night, the low sun's glow, day; the tab's tint, now `@aw/ui/sky-tint`) with sunrise and sunset at Open-Meteo's times, the same as the arc's, a bar for what falls by its amount (square root, full at 8 mm in the hour) with the chance from 30 %, and the wind with an arrow. The tiles draw high and low on one scale for the week, today's temperature now marked on its bar, with the day's precipitation and max UV; the condition's words, the chance and the wind left them for the hours. Only the web app fetches a week of hours with precipitation and wind (`fetchWeather`'s `week`): the tab keeps its 16 hours and fields. Under 720 px both scroll sideways under a bar of the app's own (`Scroller`; the system's is hidden, a phone's fades away and a desktop's is grey): a thumb in the accent to drag or tap along, an arrow either side to move a page, dimmed at the end, and the hours fade out at an edge with more beyond; a mouse drags either row as a finger does, and a swipe through the week settles on a day. The week's cards don't fade: a mask over them would cut their glass's blur.
- 33 languages, the 20 and Spanish for Latin America in place of Mexico's (`es-419`, as Chrome names it; a stored `es-MX` reads as it), Portuguese for Portugal, traditional Chinese (Taiwan), Danish, Dutch, Romanian, Greek, Indonesian, Malay, Vietnamese, Thai, Hindi, Arabic and Hebrew, written by a model and waiting for native readers. The list names each language in itself, in one order whatever the page's language: Latin script first, then each other script (Unicode's root collation), with the browser's languages above them when it has more than one, and auto names the one it resolves to.
- The city search keeps the picked city in its field, with × to clear it (a place from the location or the map empties it); on a desktop the field has a width of its own, 240 px, and grows to 360 px while in use: the clear button had widened the navbar's middle column by its own width, and taking it away narrowed it at once.
- Light glass is thinner (a white tint of 20 %, was 48 %; flat, on the lowest tiers, about 35 %, was 60 %), so the bright sky shows through: its dark text keeps 4.9:1 and more over a clear, a snowy and an overcast day on desktop and phone (measured 12.12). The week's shadows are no longer cut off under the days on a phone.
- On a phone the week fades out at an edge with more days beyond, as the hours do: each day that crosses the edge fades with its glass (a fade over the whole row would have cut the days' blur).
- `?debug` in the address opens the debug menu with the page: a phone has no F7.
- The navbar's logo leads to the app's own start instead of skoftware.pl.
- The apps' icon (the navbar's logo, the favicon) is the weather icons' partly cloudy sky, its sun amber, on a dark glass tile, in their line style: the 3D cumulus behind a blue tile stood apart from the rest of the page.
- The footer credits the data, each with its licence: "Weather data by Open-Meteo" (CC BY 4.0), "Place names © OpenStreetMap contributors" (ODbL) and the city search's GeoNames (CC BY 4.0), each a link to its source (the place names were credited only on the open map, GeoNames nowhere).
- The map's tiles come from `tile.openstreetmap.org`, as OpenStreetMap now asks (its `a.`, `b.` and `c.` subdomains are retired), credited "© OpenStreetMap contributors".
- Arabic and Hebrew mirror the page (`dir="rtl"` on `<html>`, `applyLang`): the navbar, the cards, the settings and the map drawer, which opens from the left; the hourly chart and the sun arc run from right to left, now on the right. The styles say start and end instead of left and right, and what slides along a line takes `--dir` (−1 right to left). A temperature and its unit stay one token left to right ("−3°C", not "°C3−"), as do the numbers of a ticking clock; a ticking word changes whole, so Arabic keeps its letters joined. The map stays left to right. Arabic gets Latin digits, as the page writes its temperatures and speeds.
- The wind in a unit of its own, a row under the units (km/h, m/s or mph, whatever the temperature's): m/s in the Nordic and Baltic countries, the former Soviet Union, Mongolia, Japan and Korea, mph with °F and in the UK, km/h elsewhere, by the computer's time zone. The units' row names the temperature and the precipitation (°C, mm; °F, in).
- The units and the language are in the settings (General, first, as the tab's: `@aw/ui`'s `LocaleRows`), and the navbar keeps the logo, the search and the gear, now in glass like the location and map buttons beside the search (it was a bare icon next to two glass pills). The units are a setting of this browser: the first visit takes them from the computer's time zone (°F in America/New_York, °C in Europe/Warsaw, whatever the browser's language: a Polish computer with an English browser stays in °C), and a searched place never changes them (New York from Warsaw's time zone stays in °C, Warsaw from New York's in °F). The page used to start in °C for everyone and keep the units of the last forecast. A language picked before stays (its old `lang` key is read until another is picked), and "Same as the browser" is new.
- The city search lists what it finds as you type, each match with its region and country, in the glass under the field (`@aw/ui/place-picker`'s `useCitySearch` and `CityMatches`, which the tab's place picker is now built from too): ↓ and ↑ move through it, Enter takes the first match, Escape puts it away. A picked match is the place shown, by its id and named again in a new language, and a reload keeps it. "Sławków" found the Czech Slavkov u Brna first (Sławków in Polish, and more people) and loaded it, with no way to the Polish town; that is now the list's second line. A name nothing matches still says so.
- Settings behind a gear in the navbar, built from the new-tab extension's (`@aw/ui`'s settings rows and tabs): under General the time format (24 or 12 hours, for the clock, the arc's times, the chart's hours and "Updated"; the language's own by default), the accent colour (black and white by default, as the tab's; amber, green, teal, blue, violet, pink) and the glass (clear, default, frosted); under Scene the sky (live, or held at today's noon, sunset or night while the weather stays live), the scene's quality (auto steps down as before, or a tier), smoothness (auto, 30, 60 fps, the display's rate, or still, which is the default while the system reduces motion, as before) and parallax. Kept in this browser (`localStorage.settings`, each value checked); a change in one tab shows in every other. The glass keeps its grey: the extension tints it with the accent, the cards here stay neutral.
- The navbar's logo is the apps' icon (`@aw/ui/assets/icon.svg`: the sun behind a glass tile with a lit cumulus, as the tab's and the favicon), in place of a sun drawn in the accent on a glass square.
- The hourly chart starts at the hour now as the clock moves (`hourFrom`, `@aw/weather/now`, as the tab's strip; it kept the hour of the forecast's arrival), percentages read as the language writes them ("89 %" in French, "%89" in Turkish, `formatPercent`), and the map's point reads the same in its popup and its bar (two formats before). The cards rise in on the spring, one after another (`stagger`); the map drawer springs in and leaves quicker (`$ease-in`); its glass blurs as the rest (`glass-blur`, now `@aw/ui`'s), its fills mixed from `--panel`. The weather card loses its second sheen, which repeated the glass's own.
- Controls through `@aw/ui`: every button and link of the navbar, the footer and the map drawer shows the keyboard focus mark (`focus-ring`; six of the navbar's and footer's nine Tab stops had none), and hover lights only under a mouse (`when-lit`), so a tapped day tile no longer stays lifted on a phone. The footer's refresh and the map drawer's close button are the tab's plain controls (`plain-control`, now `@aw/ui`'s: glass only while lit), the map's confirm is a pill button in the accent with a press, and the search icon is the tab's (`SearchIcon`, `@aw/ui/icons`).
- The loaders' glass follows the region's ink (`@aw/ui`'s `loader-glass`): over a bright sky the refresh pill and the first load's panel are light glass with dark text, still set apart from the cards by their accent rim and glow. By day their words read 1.9–3.1:1 on the dark glass, now 7.6:1 and more (16 daytime scenes, desktop and phone); at night as before.
- Colours follow the ink too. The accent stays orange under dark ink (OKLCH lightness 0.50, where the tab's 0.32 is brown), so the navbar's buttons, the logo and the chart read 3:1 and more over the light glass. The sun on the arc and its done part, and the days' icons' warm sun, moon and lightning, are the sun as a mark in the ink (`--sun-ink`); their glows fade under dark ink, where they smudged the glass. The moon on the arc is a crescent (`MOON_PATH`, `@aw/ui/icons`) instead of a light disc under a dark one, which would read as a hole in light glass. The condition's icon is drawn as the days' are, in the text's colour with a warm sun, instead of in the accent, which is for what the page does. Measured over the whole page in Chrome, 16 daytime scenes: no icon or mark under 3:1 on a desktop (were the days' warm marks at 1.1–1.6:1 and the arc's sun at 1.1:1; now 4.4:1 and 4.6:1 at the least, the crescent 5.5:1). On a phone one button reads 2.97:1 in a storm when measured after the other scenes, 3.8–4.4:1 alone. Nights unchanged but for the condition's icon.
- Small labels that carry information (the readings' names, the chart's hours, the days' dates and lows, the date and clock, the country, the search hint, the footer) take `--fg-dim` under light ink (`--fg-info-faint`, `--fg-info-mute`): at night they read 1.9–4.3:1 over the sky. By day, under dark ink, they are as they were. Measured over the whole page in Chrome, 9 night and blue-hour scenes: below the threshold on a desktop 47–51 elements before, 2–6 after (phone 47–65 → 2–8). What is left: the chart's hint and a reading's unit, which only decorate; the moon on the arc; and, under a moonlit cumulus deck, a few labels over its brightest patches (the region's halo stays off, its brightest tenth reads well).
- The cards, the navbar, the footer, the error, the refresh pill and the first load's panel take their ink from the sky behind each (`data-backdrop` regions, as the tab's): dark text on light glass over a bright day, light text at night as before, a halo where neither reads well; the next visit starts in the ink the last one measured (`rememberSky`, `@aw/ui`'s start script). The page-wide dark halo under all text is gone (the regions' own). Measured over the whole page in Chrome, 144 text, icon and mark elements per scene, 16 daytime scenes: below WCAG 4.5:1 (3:1 for large text and icons) on a desktop 80–127 before, 4 after (phone 89–117 → 4): the sun on the arc and the days' warm icon marks, which keep their own colours, at sunset the footer's time and credits instead (3.3–4.4:1), in a storm the logo (3.6:1); nights unchanged (the only computed difference a text shadow at alpha 0.007 → 0). The error message reads 7.7:1 at a clear noon and 6.7:1 under an overcast; the map drawer and the debug menu keep light text on their dark panel.
- The scene measures a page region only while it is on screen, and again from the last frame it read as the page scrolls or its column changes (`UiBacklight`): a card below the fold took its ink from the frame's bottom edge (under a moving clear noon sky, the dark ground: light ink over a bright sky once scrolled to), and a still scene, which reads no new frame, never followed the scroll nor measured a card or message that came in after it settled. Measured on a phone at a clear noon: the week and the footer get their tone within two frames of the scroll, a region added later too, and a still scene draws nothing for it; the tab's regions keep their tones.
- The location button goes through `@aw/weather`'s `locateCoords`, as the tab's: the fix is rounded to 0.01° (~1 km) before it leaves the page (Open-Meteo and Nominatim got it in full), and a refusal or a timeout says what to do instead, in the tab's words (`ui.place`); the app's own five location messages are gone from its 20 languages. Checked in Chrome: a fix at 50.123456, 19.987654 asks for 50.12, 19.99.
- The UI code tidied without a visible change: the footer in `components/footer/`, the sun arc's and the readings' styles beside their components, motion declared only under `prefers-reduced-motion: no-preference` (it was declared, then cancelled under `reduce`), mono labels through `mono-label`, visibility formatted by `@aw/weather` (`formatVisibility`), the week's days keyed by date with today marked `aria-current="date"`, the repository's address in `@aw/ui/source` for both apps. Every element's computed style is the same as before (`measurements/web-harness/styles.mjs`: a clear noon and night, desktop and phone, the map open, the refresh pill).
- Percentages and the weekly wind are written as the page's language writes them, from `@aw/weather` (`formatPercent`, `formatWind`): "45 %" in French, "%45" in Turkish. The hero's humidity and cloud stats still put a bare "%" after the number.
- The language list opens in the glass, with a check by the chosen language and a spring as it opens, where the browser lets a page draw it (Chrome 135+); elsewhere the browser's own list.
- The navbar keeps its `YET ANOTHER` / `WEATHER APP` logo while debug pins are set; it used to turn into `DEBUG` / `MODE`. `isOverridesDirty()` and the override key list, used only for that, are gone.

### Fixed
- **Rain and snow four times too light.** The scene reads rates per hour (its presets and the code's fallbacks: moderate rain 3 mm/h, moderate snow 1.5 cm/h), and `@aw/weather` passed it Open-Meteo's current sums, which cover the current block's 15 minutes (`interval` 900), as if they were the hour's: moderate snow in Helsinki, 0.05 cm in 15 minutes, was drawn at 0.15 of the flakes' budget, where the code alone would have drawn 0.72 (measured 14.12; the hours' sums for the same places were 3–4 times the quarter's). The mapper scales them to an hour, so the hero's precipitation reads per hour too, and the changed `types.ts` drops a stored forecast in the old units.
- **The closed map drawer's shadow.** Closed, the drawer waited just past the window's edge, and its shadow (16 px out, 40 px soft) darkened the last ~40 px of the page on the right: 213 → 152 in a screenshot's sRGB, measured 14.12. It is hidden once it has slid out and shown as it starts to open.
- **Map drawer show-through.** The drawer's see-through panel blurs what's under it at 32 px (`--panel-blur`, was the 6 px `--blur`). At 6 px the hero stats, chart and forecast tiles read through its header and action strip, and through the whole panel while it slid out (the map unmounts on close). Compared in Chrome at 6 / 24 / 32 px over a night overcast and a bright pinned sky: from 24 px no card shape is left. The overlay over the rest of the app blurs only 1 px (was 6 px), so the page stays readable beside the drawer.
- **Cloud cover vs the label.** No cloud layer is drawn above the measured total cover any more, so a "Mainly clear 26 %" sky no longer draws a nearly closed grey deck.
  - **Cause.** In Scandinavia and the Baltics Open-Meteo's `best_match` is MET Nordic. Its total cover is corrected; its layers are raw, and they can contradict the total (Jēkabpils 14:00: total 18 %, low 100 %, 925 hPa 27 %; ECMWF and ICON had no such contradiction). No overlap lets one layer cover more than all of them together, so the scene now trusts the total, which the label and icon already show.
  - **Measured on 4,032 real place-hours** (42 places, 3 days, run through the real mapper and cloud physics):
    - layers above the total: 0.7 % of hours, nearly all in Oslo, Jēkabpils and Helsinki;
    - closed decks under a total below 50 %: 12 → 0;
    - decks more than 0.2 above the total: 30 → 1 (Reykjavik drizzle, held at the 0.25 drizzle floor on purpose);
    - 96 hours changed in all (2.4 %). Outside the Nordics only by 0.01–0.06, where a layer sat a point or two above the total.
  - **Rejected:** capping the low cover by the pressure levels. It would cut 20 % of consistent decks by more than 0.3, because thin decks fall between the levels (overcast at 100 % with the levels below 2.5 km at 16–70 %).
  - **Not compensated:** a broken deck still looks fuller than its percentage towards the horizon, as a real one does: slant lines of sight cross several cells.
  - Checked on screen with live Jēkabpils data and with the screenshot-time values pinned.
- **Debug menu keyboard handling.** It now closes on Escape, moves focus to its close button, keeps Tab inside, and gives focus back on close, like the map drawer. Its dialog role sits on the panel, not the backdrop.
  - With both the menu and the drawer open, Escape closes only the top one. Before, it closed the drawer underneath.
  - The drawer's Escape listener is registered only while it is open.
- **Debug pins.** Two changes in the same tick both land; the second used to overwrite the first.
- Clouds on a page left open for days: the wind drifts grew without bound and went to the GPU as float32 — within about a day the 520 m detail noise moved in visible steps, and the mid layer and cirrus followed after a few days. The drifts stay in JS doubles and are handed over wrapped by the common tile period of every noise lookup that reads them: low cover and shape 2000 km, detail 520 m, mid layer 400 km, the potato deck's low cover 10 tiles. The cirrus, read in the rotated wind frame, gets fractions of its own tiles. The tile sizes are exported from the GLSL modules and checked against the periods in dev. It draws the same: 100 000 drifts up to 1e9 m land on the same noise coordinate to within 1e-10 of a tile.
- Moon lens flare: night and overcast were counted twice (once in the clouds' moonlight `moonIntensity`, once in the flare), so its fade through twilight was squared. Night, altitude, phase and clouds/haze now count once each. A clear full moon is exactly as bright as before (`MOON_GAIN` 0.05 → 0.0225); twilight and thin cloud no longer kill the flare early.
- Cloud aerial haze uses the same visibility as the sky's haze (heat shimmer included); at 30 °C+ distant clouds sank into a clearer haze than the horizon behind them.
- Debug: pinning drizzle, freezing, hail, grains or rime now drops the measured sky (radiation-derived τ, pressure-level evidence for a mid deck) as rain/snow/thunder/showers pins did — each changes the rate or the fog, which the real sky doesn't describe. The preset highlight follows the overrides: editing any weather field after picking a preset unhighlights it (it stayed lit).
- Map picker: with no weather loaded it centres on the default location (Katowice) instead of its own Warsaw fallback. The drawer's cursor glow fades in and out (its own transform transition dropped the glow's).
- Clouds within a few km vanished on Windows (Chrome → ANGLE → D3D11): the raymarch sampled its noise with implicit derivatives inside data-dependent loops, and every ray that turned opaque came back empty — skies showed "clouds only at the horizon". Noise lookups are explicit-LOD now (identical values, the noise has no mips).
- iOS: an orientation permission granted after the scene unmounted no longer leaves a listener behind.
- Scene errors are logged; asset paths respect the deploy base; the °C/°F buttons expose `aria-pressed`.
- Sunrise/sunset, hourly labels and forecast day names were shifted by the difference between the browser's and the location's time zone.
- Clouds slid sideways whenever the low-deck noise scale changed, worse the longer the page was open; the frame counter no longer grows without bound (banding after hours, unmarched pixels after ~77 h).
- Map picker: the picked point and focus no longer reset on every app re-render; the closed drawer is out of the tab order.
- "-0°" for temperatures just below zero.
- A pinned quality tier no longer lowers the automatic one; the lightning bolt core is no longer greyed by the sky.
- Open-Meteo error reasons are kept (logged); a failing geocoder reports a service error, not "City not found"; measured precipitation with null rain/showers/snowfall is no longer dropped.
- Debug: pinning e.g. the hour no longer adds rain to measured thunder or hail; a pinned CAPE keeps the shower/storm convection floor; cirrus no longer lifts the fair-weather cumulus cap to ~9 km.
- Weather refreshes silently every 15 minutes, so current conditions and the hourly chart don't go stale.

### Changed (weather → clouds)
- The drawn deck goes to the mid level also when a low cover outweighed by mid isn't backed by any pressure level below 2.5 km (sub-grid low cloud under a mid sky), decided in `cloudPhysics` (`midDeck`, shown in the debug readout); `trustRadiation` → `measuredSky`.
- Checked the τ → extinction calibration against the shader's own density (`SHELL_FILL` 0.35 holds: 0.31–0.38 per unit cover).

### Changed (tooling)
- npm → **pnpm 12** (`packageManager`, `pnpm-lock.yaml`, settings in `pnpm-workspace.yaml`); `.npmrc` (`legacy-peer-deps`) and `package-lock.json` removed. `quarks.core` is an override instead of a direct dependency.
- Dependencies updated to the latest releases and pinned exact: React 19.3, three 0.186, R3F 9.8, drei 10.7.9, Vite 8 (Rolldown) + plugin-react 6, TypeScript 7, sass-embedded 1.105, @vercel/analytics 2, suncalc 2; `@types/node` follows the Node 24 runtime; `@types/suncalc` dropped (suncalc 2 ships its own types).
- suncalc 2 returns degrees, azimuth clockwise from north and refraction-corrected altitude: converted to the scene's radians-from-south in `SceneDriver` (`azimuthFromCompassDeg`); positions agree with v1 within ~0.7°.
- The build writes `third-party-licences.md` (Vite's `build.license`, through `@aw/ui`'s `thirdPartyLicences()`): each bundled package's licence and the fonts' OFL, whose notices minifying drops from the code. React Three Fiber publishes no licence file, so its text is in `packages/ui/licences/`; a package with neither fails the build. Some packages publish CRLF texts: the file is LF throughout, the same bytes on every checkout.

### Changed (comments)
- **Sky, cloud and physics comments.** The comments added with the sun-in-view, god-ray, mid-layer and lens-flare work are cut to the why. The incident stories are gone:
  - "a grey band at the horizon", "a pale lavender band", "a pair of lamps", "a white blob the size of a fist";
  - "every overcast base went black", "a dot pattern once the lanes got contrast";
  - the Sesvete and autumn-τ anecdotes.

  Each keeps the reason it was protecting against, in one line; the long form is in this changelog. The ANGLE note in the cloud noise is a pointer to the CLAUDE.md gotcha.

  12 files: sky light, celestial, sky layer and grade, sun glow, cloud density, lighting, rays, composite and lighting model, precipitation kinds, cloud physics. Each was proven comment-only: with comments and whitespace stripped, every file is identical to the previous commit.
- Comments cut to the why: no history narration or essays duplicating CLAUDE.md, short file headers; wrong ones fixed (WMO ranges in `PrecipState`, precipitation units, flash range, fall-speed units, `uType` list, fetch cancellation wording).

### Changed (places, disc fades, leftovers)
- **Geocoding once per place.** Resolved places are cached per query (a city name → its coordinates and name, a picked point → its reverse-geocoded name), so the 15-min silent refresh and a °C/°F switch go straight to the forecast. Only named places are kept, so a failed reverse lookup is retried.
  - Measured: the search (120–330 ms) or the Nominatim lookup (120–430 ms) ran before the forecast (~210 ms) every time, in series, on every refresh and toggle.
  - In Chrome a toggle sent search + forecast before and sends only the forecast now. It also eases the load on Nominatim, whose usage policy asks for light use.
- **One disc-visibility ramp per body.** `signals.sunDisc` (−1° → 0.5°) and `signals.moonDisc` (−1° → 2°), written in `skyLight`. The sky's sun disc, `SunGlow` and the sun's flare follow the first; the moon and its flare the second.
  - Measured at the horizon (0°): the disc was 74 % visible, its glow 35 % and its flare 26 %; the moon's flare was 0 % with its disc at 26 %.
  - Visible change: the glow and flare reach full strength together with the disc in the last ~1.5° before sunset, and fade with it after. Checked on screen at a pinned 0.5° sunset.
  - God rays and the clouds' moonlight keep their own ramps: they are light through the air mass, not the disc.
- `DISPLAY_OVERLAY` (`core/constants.ts`): the flags of a light added in display space (additive, no depth, never tone-mapped), used by `SunGlow` and `LensFlare`, which had the same five lines.
- **Not done:** a `useDisposable` hook. Each of the 12 disposals is already one effect line next to its `useMemo`, so the hook would save about a line per site and add one more pattern.
- **Leftovers.**
  - Five exports nobody imported (`SetOverride`, `rayStrength`, `RayPasses`, `KindDef`, `SystemSpec`) are file-local. An audit script over every export in `src/` now finds none.
  - `describeScreenDrift`, a debug-readout string, moved from the scene core (`core/worldFrame.ts`) to the debug menu's helpers; `Facing` is exported for it.
  - The dev-only drift-period checks in `cloudDrift.ts` stay. They tie the TS wrap periods to the GLSL tile sizes; without them a noise change would silently break the wrap.

### Changed (docs)
- **CLAUDE.md as rules.** CLAUDE.md holds the rules and gotchas only (43.5 → 33 KB). Gone from it:
  - how each value was tuned and what it drew before ("a 900 m slab that closed the frame", "autumn mornings read as τ 100–250", "before this, 20 % cover drew nothing");
  - the long sun-in-view, god-ray and cloud-physics paragraphs, rewritten as rule lists with the constants they name.

  The history stays here. The directory map follows the module split (celestial, sky light, cloud passes, lighting, drift, precipitation kinds, debug-menu and hero parts, the dialog and clock hooks). New conventions: pure logic out of frame loops, derived per-frame values published once in `SceneSignals`, shader constants interpolated from one TS export, comments without history.
- The weather catalogue is the presets: each preset in `scenePresets.ts` carries a note of what the scene should show, shown as the button's tooltip in the debug menu. `SCENE_REFACTOR.md` (the finished scene-rewrite plan) is removed.
- `REVIEW.md` (the 2026-10-13 code review) is removed: its findings were worked through in the entries recorded here.

### Changed (file organisation)
- **UI components split.**
  - **Checks:** the rendered DOM was compared before and after in Chrome, normalised (digits, generated ids): identical for the hero, navbar, chart, forecast and map drawer. The debug menu differs only in its dialog role. The compiled CSS moved declaration-identical. Keyboard behaviour was tested in Chrome.
  - **`DebugMenu.tsx` (371 → 105 lines):**
    - `helpers.ts`: formatting and a `DebugContext` carrying the pins, the setter and the current/effective params. The fields no longer take `overrides={o} onSet={set}`, which was passed 23 times.
    - `fields.tsx`: `OptionButton` replaces seven copies of the active-class pattern; plus `NumericField`, `FlagChip` and `PerfReadout`.
    - `sections.tsx`: presets, time, clouds, wind, precipitation, atmosphere, tools.
  - **`CurrentWeather.tsx` (295 → 58 lines):**
    - `HeroStats.tsx`: the eight tiles from one data array instead of eight hand-written blocks;
    - `SunArc.tsx`: the arc, with its day/night window as a pure function;
    - `hooks/useLiveClock.ts`: the ticking location time.
  - **`MapPicker.tsx` (288 → 199 lines):** `useDrawerResize` and `useSlowTileLoading` (`map-picker/hooks.ts`), and the shared `hooks/useDialogFocus`. The `useCallback`s that bought nothing are gone.
  - **Navbar:** the search handler is merged into the submit, and the °C/°F buttons are one map.
  - **Global sheet:** the refetch pill's size is a `loader-pill--lg` modifier (`large` prop) instead of a global override. The perf-stats panels' rules moved to the debug sheet.
- **Weather domain and precipitation (no behaviour change).** Checked bit-identical on 20 000 random weathers and override sets: every SceneParams and shell field. Rain, sleet and hail were checked in Chrome.
  - **`deriveCloudPhysics`:** was one 152-line function. Now it composes named pure steps, each with its own inputs and outputs: `estimateConvection`, `estimateBase`, `estimateTop`, `layerHeights` (mid/cirrus heights, where the drawn deck sits), `estimateOpticalDepth` and `windsAloft`.
  - **`applyOverrides`:** was 120 lines. It hands the precipitation pins (`precipFromOverrides`, including the "pinned on with no rate" defaults) and the cloud pins (`cloudsFromOverrides`, including the deck that pinned precipitation brings) to their own functions.
  - **Precipitation:** the per-kind table (`KINDS`), the weather → system specs mapping and the mean-life estimate moved to `layers/precip/kinds.ts`. `Precipitation.tsx` (284 → 153 lines) keeps the quarks lifecycle and the per-frame updates.
- Pure scene logic out of the frame loops (no visible change). The volumetric cloud shaders (one 624-line module) split into `shaders/clouds/`: `march` (uniforms, adaptive march, entry point) with the `density` (shell geometry, calibrated cover field, density), `lighting` (phase, light march, scattering octaves, two-stream floor) and `layers` (mid sheet and cirrus, now functions composited by the march) chunks, plus `resolve`, `rays`, `composite` and `common`; the interleaved gradient noise is one shared chunk (`IGN`, was defined twice). `VolumetricClouds` (481 → 197 lines) keeps state, easing and the per-frame wiring; its lighting model is a pure `cloudLighting()` writing the march's uniforms in place, the materials and targets come from `cloudPasses`, the god rays (strength + pass) from `godRays`. `SceneDriver` (262 → 96 lines) keeps suncalc, gusts and winds aloft; the sun/moon display directions (squeeze, gutters, pairing) are `core/celestial.ts`, the day/night factors, overcast, haze, horizon and light colours `core/skyLight.ts`. Lens flare and god rays share one `projectToScreen` (the projection was copied in both). Checked bit-identical: 760 000 old/new comparisons on random inputs; the resolve, rays and composite shaders are textually identical, the march differs only by the mid/cirrus blocks becoming functions.
- `services/weatherFormatter.ts` → `services/openMeteoMapper.ts` (API → app data only); `fetchWeather` is a named export.
- `App.tsx` keeps state and layout; fetching, refresh and error text live in `hooks/useWeather`, the F7 / 5-tap toggle in `hooks/useDebugToggle`; `useGlassSpotlight` moved to `hooks/`.
- `weather/sceneParams.ts` split into `sceneParams.ts`, `overrides.ts` and `frost.ts`.
- Volumetric clouds split into `layers/clouds/` (renderer, `shellTargets`, `cloudNoise3D`, `fullscreenPass`); `WeatherSceneContainer` moved into `weather-scene/`.
- Precipitation: one static table per kind; a system is rebuilt only when the set of kinds changes, rate/fall speed/colour/sway update live (a rate change no longer pops the particles).
- The cloud noise cache is keyed by renderer, so a remount with a new WebGL context regenerates it instead of reusing a dead texture.
- Named exports everywhere except `App`; README brought up to date.

### Changed (logic in its own layer)
- **Altocumulus depth (visible).** A deck drawn in the mid band now has its optical depth from the drawn deck: the mid band −350…+450 m (`CloudPhysics.deckBaseM` / `deckTopM`). Before, it came from the unrelated low (LCL) slab under it.
  - The shell used to invent the mid deck's geometry itself. Now it reads it from the physics.
  - The Altocumulus preset goes from τ 6.4 (a 400 m LCL slab) to 12.8: firmer cells, same height.
  - Mid decks over a thick rain slab are no longer τ 50+.
  - Checked over 20 000 random weathers: τ changed in 1 935 mid-deck cases, in no other.
  - The debug readout shows the drawn deck's range next to the LCL.
- **Storm gloom and haze distance** are shell targets: they ease with the weather like the rest of the shell. Before, they were computed in the lighting every frame and jumped when rain or visibility changed.
- **Only the primary shell fields ease.** Density and noise feature scale are re-derived from them (`withDerived`), so they no longer drift off their own formula mid-transition.
- **The cloud shader's lumpy-base factor** is an `out` parameter of `density()` instead of a global that had to be read right after the lit sample's call (textually checked, same draw).
- **Moved to their layers:**
  - **Weather domain:** the diamond-dust rule (`weather/frost.ts`).
  - **Scene core:**
    - the quality tiers (`core/quality.ts`);
    - the default parallax (`core/worldFrame.ts`);
    - the sun disc size (`core/constants.ts`, imported by both the sky and the glow).
  - **Potato-deck file:** the deck's height and fog helper (`CloudDeck.tsx`) and its fade distance (`cloudDeck.glsl.ts`).
  - **UI:** the load source (`Navbar.tsx`).
- **`SceneParams` describes only the weather:** the quality tier and parallax are scene props, resolved from the debug pins in App (`pinned()`).

### Changed (single sources of truth)
- **UI.** Checked with a declaration-by-declaration diff of the compiled CSS and in Chrome.
  - **Transitions:** one `$glass-glow-transition` for the ten transition lists that must carry the reveal glow, and one `$ease-out` for the entrance and drawer curves. The CSS compiles identically.
  - **Tokens:**
    - `--danger` for the error box and `--panel` for the map drawer and its popups, tinted with `color-mix` like the accent;
    - a `$z-*` stacking scale (refresh pill, map drawer, debug menu, perf stats). The drawer's 8001 inside its own 8000 stacking context is a plain 1.
    - The debug panel's own greys (white 10–50 %, `#e0e0e0`, `#0f0f1a`) moved onto the app's fill/stroke/fg tokens, so it now looks like the app. Its active option is accent-tinted (it looked the same as hover). This is the one visible change.
  - **Mono labels:** `mono-label` takes `$upper` and replaces nine hand-written copies of the recipe: footer, section hint, chart hours, forecast dates, map popups and attribution, the key labels of the hero, sunrise/sunset, forecast and map. Sizes are unchanged.
  - **Display formatting through `utils/format.ts`:**
    - the UV index (`formatUv`, written twice);
    - the hero clock and the debug time (`formatToLocalTime` instead of calling luxon directly).
  - **TS ↔ SCSS duplicates:**
    - the hourly chart's gradient id comes from `useId`, with its fill set on the path (an id written in both the TSX and the SCSS would clash with a second chart);
    - "Next N hours" follows `POINTS`;
    - the map pin's ink colour is named once;
    - the cursor-reveal reach is the CSS variable `--glass-reveal`, read by `useGlassSpotlight` instead of copied as 160.
- **Scene.** Every output was checked old vs new on 20 000 random skies, cameras and weathers: bit-identical except the rain/snow ambient below and float rounding (≤ 1e-15). The shaders were compared as normalised text.
  - **SceneDriver publishes once per frame what layers re-derived:**
    - the real altitudes in degrees (`sunAltDeg` / `moonAltDeg`; converted in 10 places);
    - the display-space sun colour (`sunColorDisplay`; encoded separately by the sun glow, the lens flare and the god rays);
    - the clouds' light directions (`sunLightDir` / `moonLightDir`, display azimuth at the real altitude). VolumetricClouds recovered them from the display direction through `atan2`.
  - **One sky-closure ramp.** The sky's `overcast` and `cloudFill` share one `deckRamp` over `skyClosure`. The clouds' daylight adaptation uses `deckClosing` and `TWO_STREAM_K` from cloudPhysics (0.1125 was written in three places).
  - **Every scene colour comes from `palette.ts`:**
    - the deck's lit/shade/storm tones, the town glow under night clouds, lightning inside clouds and in the sky, the ground band, stars, the moon disc and its flare tint, the bolt's glow and core, frost, diamond dust;
    - GLSL takes them through `glslColor()`, at float32 precision (`glslFloat()`);
    - the lens-flare ghost tints stay in their shader, as part of the effect.
  - **Shared GLSL:**
    - `coverMask` / `closeGaps` (the shell and the mid layer wrote the cover mask twice);
    - `aerial()` (the aerial-perspective fade, three times);
    - one `BILLBOARD_VERT`, `CELESTIAL_DISTANCE` and `placeBillboard` for the sun glow and the moon (identical shaders and placement);
    - the layer threshold (`LAYER_MIN`) and the cover fade-in (`COVER_FADE_IN`) shared between the shader and the clear-sky skip.
  - **Storm darkness (visible).** One `stormDim()` drives the potato deck's storm tint and the volumetric clouds' ambient (× 0.5).
    - Before, the volumetric path used its own step: 0.3 above 4 mm/h, 0.5 under thunder, nothing for snow.
    - Now moderate rain darkens a little (2.5 mm/h → 0.1), the 4 mm/h jump is gone, heavy rain and heavy snow reach 0.3, and storms are unchanged.
  - **Calibration notes.** The noise generator's re-measure note now lists `COVER_NOISE_LOW`. The deck's stats are marked as measured over the 2D texture.
- Weather domain (no visible change; checked on 20 000 random weathers and override sets, every SceneParams field identical apart from one edge below):
  - The cloud-physics input is built in one place, `physicsFor(scene, measuredSky, override)`. It was written out by hand three times: the default scene, the measured weather and the debug overrides. Their fog flags read differently but always agreed, since a fog code caps visibility under 1 km. The default scene no longer writes its temperature and dew point twice.
  - Precipitation lives in `weather/precip.ts`: the state, the gauge/code mapping with its fallback rates, and one `finalizePrecip()` that keeps each flag only where something falls (drizzle and glaze need rain, grains need snow). The measured path used to keep the grains flag of code 77 when the hourly split reported no snow; the debug path already dropped it.
  - The WMO table is read directly (`codeInfo` + `fallsLiquid`) instead of being copied into a parallel set of booleans.
  - Visibility thresholds in `weather/fog.ts`: fog under 1 km, the 700 m cap under fog codes, the 400 m rime cap, the 24 km default. They were spread over three files.
  - `cloudPhysics` names its numbers: band and clear-level cover, the τ per km of rain cloud, the τ ceiling. It names its two cover measures too: `deckCover` (the drawn shell, mid weighted 0.85) and `skyClosure` (unweighted, what dims the sun). `deckClosing` is the one 80 → 100 % ramp. `TWO_STREAM_K` is derived from the droplet asymmetry instead of copied as 0.1125.
  - Weather data always carries its coordinates, so the guards against missing lat/lon are gone.
- One WMO table (`weather/codes.ts`) for the scene, the labels and the icons. Fixes light freezing drizzle (56) and snow grains (77), which were treated as heavy (1 mm/h and 1.2 cm/h fallbacks).
- Units, requested API fields, override and shell keys (type-checked), quality tiers, render orders, tone exposure, frame-delta cap, scene palette, shared GLSL helpers, display formatting (`utils/format.ts`), math helpers, the forecast day count and the default location each defined once.
- The freezing level falls back to the standard lapse rate (was a flat 3 km); a debug-pinned cloud base is no longer overridden under fog.
- UI: `LineIcon`/`CloseIcon`, SCSS breakpoint and label mixins, accent tints derived from `--accent-warm`; narrow grids use `minmax(0, 1fr)` so long content can't overflow.

### Removed
- Dead code (no visible change):
  - **Scene.**
    - The frame-change trigger of SceneDriver's suncalc recompute: the display directions are recomputed every frame anyway.
    - The march's unused `vUv` varying, and `ViewFrame.pitch` (always the camera pitch).
    - The never-changing `uEarthR` / `uFadeFar` uniforms: GLSL constants interpolated from `EARTH_RADIUS_M` / `DECK_FAR`.
    - The lens flare's `uCloudsOn` branch: `signals.cloudCover` is a shared transparent 1×1 texture (`NO_CLOUD_COVER`) when there is no cloud target, which also replaced the clouds' own clear-sky texture.
    - Budget values captured into the cloud passes at mount, now placeholders written every frame.
    - WeatherScene's never-passed `className` / `style` props and its server-rendering guards (also in `useIsMobile`).
  - **UI.**
    - The debug menu's `DebugTools` object (a plain `showPerf` flag) and the never-passed `NumericField.half`.
    - The hero's `formatted` memo.
    - CSS restating what `liquid-glass` or the global rules already set (`position`, `box-sizing`, `font-family`), a mobile `.stats` rule identical to the desktop one, and a selector list that matched every icon button.
  - **Data and config.**
    - Optional forecast query params and their `undefined` filter (the one caller passes all), and a duplicate empty-string check in the geocoder.
    - `allowJs` / `resolveJsonModule` from `tsconfig.json` (no JS or JSON imports).
    - The unused Chakra Petch 700 weight from the font request.
    - The manifest's white background (the app is dark).
- Unread API fields (hourly precipitation probability and weather code, geocoder ids, response units), the generic endpoint parameter, the dead `NETWORK_ERROR` path and `getSunAltitude`.
- `react-dom/server` from the bundle (map marker is a static Leaflet `divIcon`): −197 kB (−60 kB gzip).
- The missing `logo192.png` link, the CRA `browserslist` and a second Toastify stylesheet (v11 injects its own).

### Scene
- Camera pitched up 22° (was 16°): the frame spans −3°…+47°, a thin horizon strip and mostly sky.
- Low decks: cloud noise (cover, shape, detail) scales with the deck's height (`uFeatureScale`, 0.2–1 of the cumulus size), so a 150–300 m deck is no longer one cell filling the frame.
- Stable cloud top: an inversion just above the base gives a thin deck (≥ 100 m) instead of a 900 m slab; with no cloudy pressure level, the first clear level above the base caps the top. Shell thickness may go down to 80 m.
- The sky turns grey only under a closing deck (≥ 80 % low / 85 % mid); broken decks keep blue gaps. The UI backlight uses a separate `cloudFill` signal with the old curve.

### Data
- The current weather label and icon are derived from the shown cloud cover for pure cloud codes (0–3), using Open-Meteo's thresholds (20 / 50 / 80 %). The 15-min `weather_code` is the step of the coming hour, while `cloud_cover` is interpolated ("Mainly clear" next to 66 %).

### UI
- One line-art `WeatherIcon` for the hero and the forecast tiles. It replaces the OpenWeatherMap PNGs hotlinked by the forecast and the hero's own mapping. Fixed: a bare sun for "mainly clear", a sun at night for "partly cloudy", rain/shower icons swapped, snowflakes for freezing rain, rain as the fallback. Day/night variants, intensity-scaled marks, rime fog, hail.
- README stack table: icons are our own SVGs (react-icons was never a dependency).

## 2026-10-12
- Cloud cover drawn as measured: calibrated coverage and cirrus; cirrus is no longer turned into cumulus; radiation-based optical depth trusted only for closing decks; debug pins no longer change real clouds.
- Adaptive cloud march (cheap steps through empty air, distance-scaled fine steps) with a variance-clipped temporal resolve; weather changes morph the clouds instead of resetting.
- API-driven cloud physics (LCL base, CAPE tops, radiation optical depth, winds aloft) and a procedural frosted glass that grows gradually.
- Adaptive liquid-glass UI driven by scene brightness; liquid-glass loaders; data stays readable (blurred) while refetching.
- Cursor edge reveal on every UI element, 5-tap debug entry on phones, two-line logo, map drawer on the dynamic viewport, lat/lon 0 fix.
- Removed the takram test renderer, the free camera, spawn-volume wireframes and unused deps.

## 2026-10-11
- Volumetric raymarched clouds with temporal accumulation; the flat deck stays as the potato-tier fallback.
- Frame gate renders every N-th display frame for even pacing.

## 2026-10-10 — scene rewrite
- New scene core: world frame, view volumes, quality tiers, scene signals and driver.
- Scene params in SI units from Open-Meteo (cloud layers, gusts, precipitation split, freezing, hail, grains, rime) with debug presets.
- drei Sky, sky grade, frame-only stars, phased moon; three.quarks precipitation; thunderstorm bolts with cloud flashes; diamond dust.
- Removed legacy simulation config, phase tables and dead WMO helpers.

## 2026-04
- New UI and API data; mobile view, gyroscope parallax, first frost effect; snowflake assets.

## 2026-02 – 2026-03
- Custom weather background engine (tiered clouds, weather effects, lens flare), react-leaflet map picker with a resizable drawer, debug menu and stats; dependency updates and refactors.

## 2025
- Switched from OpenWeatherMap to Open-Meteo; TypeScript migration; Vercel deploy and analytics.

## 2022
- First release (Create React App): search, current weather, weekly forecast.
