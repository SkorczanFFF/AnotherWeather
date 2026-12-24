# @aw/scene — the live sky

A 3D sky computed from a weather forecast, drawn behind a page with three.js. Its clouds are a raymarched volume built from the model's cloud layers and its atmosphere. The sun and the moon are where they really are, and the light follows the sun's real altitude through the day and the twilight. It also draws rain, drizzle, sleet, snow, snow grains, hail, lightning, fog and haze, frost on the window and diamond dust. Both apps in this repository draw it: [Not Another Weather App](../../apps/web) and [Not Another Weather Tab](../../apps/tab).

The scene takes the weather from [`@aw/weather`](../weather) and draws nothing of its own UI. Its debug menu lives in [`@aw/ui`](../ui). Like every package here it is TypeScript source with no build of its own; each app's `tsc -b` and Vite compile it.

- [Using it](#using-it)
- [From the forecast to the scene](#from-the-forecast-to-the-scene)
- [Cloud physics](#cloud-physics)
- [The world and the frame](#the-world-and-the-frame)
- [Light through the day](#light-through-the-day)
- [The layers](#the-layers)
- [Volumetric clouds](#volumetric-clouds)
- [Precipitation, lightning, frost](#precipitation-lightning-frost)
- [Performance](#performance)
- [Reading the frame for the page](#reading-the-frame-for-the-page)
- [Debugging](#debugging)
- [Files](#files)

## Using it

```tsx
import { mapToSceneParams } from "@aw/scene/params/sceneParams";
import { WeatherSceneContainer } from "@aw/scene/WeatherSceneContainer";

const params = mapToSceneParams(weather, units, overrides, heldTime);

<WeatherSceneContainer
  params={params}
  quality={null}          // null: auto; or "high" | "medium" | "low" | "lite" | "potato"
  parallax={0.15}         // 0..1 (DEFAULT_PARALLAX)
  still={false}           // true: nothing moves (see Still scene)
  showPerf={false}
  lightningNonce={0}      // increment to force a strike
  startTier={remembered}  // optional: the auto tier to start at
  onTierDecline={save}    // optional: the auto tier stepped down
  onSkySample={remember}  // optional: the drawn sky's colours every 10 s
/>;
```

`mapToSceneParams(weather, units, overrides, heldTime)` turns a forecast into the scene's parameters:

- `weather` is `@aw/weather`'s `WeatherData`, or `null` for a default sky.
- `units` is what the forecast was fetched in, because Open-Meteo answers in °F and mph in imperial mode.
- `overrides` are the debug menu's pins.
- `heldTime` is a held instant in unix ms, or `null` for the real clock. Both apps' sky setting uses it to hold the sky at noon, sunset or night while the weather stays live.

`<WeatherSceneContainer>` wraps the canvas in an error boundary. If the scene fails, it renders nothing and logs the error, and the page works on without it.

What the page provides:

- **CSS that pins the scene behind the page.**
  - `.weather-scene-container` sits at `position: fixed; inset: 0` under the UI. The package ships no CSS; `@aw/ui`'s base styles do this.
  - Show it only once it carries `data-drawn`. A canvas is blank until its first frames, which can take a second or two on a cold GPU.
- **The content column**, marked `data-scene-cover`. The scene measures its width so the sun and the moon keep to the margins beside it.
- **Regions** marked `data-backdrop="name"` that want to know what is drawn behind them (see [Reading the frame for the page](#reading-the-frame-for-the-page)).

What the scene writes on the page:

- `--scene-light` on `<html>`.
- On each region, `data-tone` (`light` or `dark`) and `--halo`.
- The tier it draws at, as `data-scene-tier` on `<html>`.

## From the forecast to the scene

`params/sceneParams.ts` maps one forecast reading to continuous values in SI units. There are no phases ("morning", "evening") anywhere: everything follows from numbers like the sun's altitude, the cover and the visibility.

| Parameter | From |
|---|---|
| Cloud cover, low / mid / high / total | Open-Meteo's `cloud_cover_low/mid/high` and `cloud_cover` |
| Wind and gusts | 10 m wind speed, direction and gusts |
| Precipitation | rain + showers (mm/h), snowfall (cm/h), and flags from the WMO code: drizzle, freezing, showers, hail, snow grains |
| Thunder | WMO codes 95–99 |
| Visibility, rime | visibility; fog codes, and fog below 0 °C, rime the window |
| Temperature, humidity, dew point | the 2 m readings; dew point from Magnus' formula when missing |
| Atmosphere | boundary-layer height, CAPE, lifted index, freezing level, shortwave and direct radiation, the top-of-atmosphere radiation, the 850 and 300 hPa winds, and cloud cover with geopotential height at 1000, 925, 850, 700, 600, 500, 400, 300 and 250 hPa |

Rules applied on the way:

- **No layer covers more sky than the total.** Some models (MET Nordic, the default over Scandinavia and the Baltics) pair a corrected total with raw layers that can contradict it, such as a low layer of 100 % under a total of 18 %. The total wins, as it does in the label and the icon.
- **Rain needs cloud to fall from.** Under a rain or snow code the low cover is at least 25 %, under thunder 35 %.
- **The code and the gauge are reconciled.** A code that says it rains while the gauge rounded to zero gets a rate typical of its intensity:
  - rain: 0.8, 3 or 8 mm/h;
  - drizzle: 0.2–1 mm/h;
  - snow: 0.5, 1.5 or 4 cm/h.

  A gauge that reads rain under a dry code is believed: as snow under 0.5 °C, otherwise as rain.
- **Fog.** A fog code caps the visibility at 700 m (the reading is often optimistic). Visibility under 1 km counts as fog.
- **Clouds and the code.** The scene never reads the weather code for clouds, only for what falls. The hour's code and the interpolated cover can disagree by design.

## Cloud physics

`params/cloudPhysics.ts` derives the cloud deck from the atmosphere. It is pure TypeScript, and every estimate has a fallback for a missing field. All heights are metres above ground.

**Base.** The lifting condensation level, about 125 m per degree between the temperature and the dew point, kept between 60 and 4000 m.

- A stratiform deck (more than 60 % low cover, little convection) sits under the boundary layer's inversion instead.
- In fog the base is at most 120 m.

**Convection.** CAPE builds it from 80 to 1500 J/kg, damped by a stable lifted index (×0.75 for 0–3, ×0.45 above).

- Showers raise it to at least 0.55, thunder to 0.85.
- CAPE is only potential: a cap or dry air can leave it unused. So without showers or thunder, convection stays under 0.6, and the towers stay cumulus, never a cumulonimbus.

**Top.**

- *A stable deck* ends at the boundary layer's top, at least 100 m above its base.
  - It is raised to the highest cloudy level below 2.5 km, or bounded by the first clear level above the base when the column shows no cloud.
  - A deck that precipitates is at least 1.5 km thick.
- *A convective tower* reaches base + 500 m + 4.2 m per J/kg of CAPE, up to the tropopause at 11.5 km.
  - Without showers or thunder it goes no higher than base + 800 m + 0.6 × CAPE, or 300 m over the highest level the model puts any cloud in.
- *Between the two*, the top is a blend by the convection.

**Layers.**

- The low band runs from the ground to 2.5 km, the mid band to 6.5 km, and the cirrus above.
- Each band's height is the cover-weighted mean of its pressure levels, from levels with at least 15 % cloud.
- Defaults are 4 km for mid cloud and 8.5 km for cirrus.
- One shell is drawn for low and mid cloud. It sits in the mid band (altocumulus) when the mid cover clearly dominates: more than 15 % and more than 1.3 × the low cover, little convection, and either a low cover under 30 % or a low cover no pressure level below 2.5 km backs up (a sub-grid layer).
- Otherwise the shell is the low cloud, and a mid cover of 10 % or more is drawn as its own thin sheet above it.

**Optical depth (τ).** How much light the deck lets through.

1. From its thickness: 16 per km for broken cumulus, rising to 30 per km for a closed deck, 35 per km for a deck that precipitates, ×1.6 in thunder.
2. By day, also from the measured sunlight:
   - The clearness index is the shortwave reaching the ground over the top-of-atmosphere radiation, against a clear sky's 0.74, dimmed by the air mass for a low sun.
   - That share is given to the low and mid cover alone.
   - The Eddington two-stream approximation, T = (2/3 + μ₀) / (4/3 + (1 − g)·τ) with g = 0.85, is inverted for τ.
3. The measurement is trusted as the deck closes (50 → 90 % cover) and not with the sun low. One reading can't tell a gap over the sun from thin cloud, and a low sun's light is mostly diffuse.
4. τ is at least 3 for a fair-weather cumulus, 10 for a closed deck and 15 when it precipitates.

**Winds aloft.** Low and mid clouds drift with the 850 hPa wind, cirrus with the 300 hPa wind. Without upper-air data they are the surface wind, veered and strengthened:

- 850 hPa: ×1.7 and 15°;
- 300 hPa: ×3.5 + 8 m/s and 30°.

The clouds move 4× faster than the wind, as a time-lapse.

## The world and the frame

The camera stands at the origin, 2 m above the ground, pitched up 22° with a 50° field of view. The frame spans from 3° below the horizon to 47° above it: a thin strip of ground and haze, then mostly sky.

It faces south on the northern hemisphere and north on the southern one, so the sun always crosses the frame. One scene unit is 20 m. Wind from the west drifts clouds to the left; wind from the north drifts them away towards the horizon.

**The sun and the moon have two directions.**

- *The real one* lights the scene: altitude for the light and its colour, direction for the clouds' light march.
- *The display direction* puts them where you can see them.

How the display direction is set:

- **Altitude.** Squeezed so the zenith lands 5° under the frame's top edge (top × sin(altitude)), and kept linear below the horizon so dusk isn't cut short. The top edge is lower towards the sides of the frame (36° at the side edges of a 16:9 screen, 47° in the middle), so a body never comes nearer than 5° to it where it is.
- **Azimuth.**
  - On a screen wide enough to leave margins beside the page's content column, the body runs in them: morning on the left, afternoon on the right.
  - It crosses behind the column within about ±16° of due south, about an hour round noon.
  - The moon crosses within ±2.7°, so its transit in the middle of the night, its best hours, stays in view.
  - On a phone, where there are no margins, ±135° of azimuth maps to 80 % of the half-frame.
  - In the tropics the sun and the moon can pass on the far side of the zenith, behind the camera (the sun in Eritrea from April to August, a full moon there in December). Climbing from 35° to 55°, a body behind the camera is folded over the zenith to its mirror image in front, so it crosses the middle of the frame instead of jumping from one edge to the other. Every such crossing is over 60° up, and at 50° N the summer sun is behind the camera only below 30°, so the mid-latitudes keep their arc.
- **Apart.** The squeeze can bring the moon much nearer the sun on screen than it is in the sky. Within 8° of the sun on screen the moon moves away from it, along the line through both, and never comes nearer than 4° (the sun's rim ends about 4° out). It stays on its own side of the sky: in the evening the waxing crescent hangs over the setting sun, as it does outside.

The sun's disc is drawn 1.4° in radius and the moon 2.2° across, both larger than the real half-degree, which is a dot on a phone. The moon shows its real phase (suncalc), its lit side tilted as seen facing it, from suncalc's position angle of the bright limb less the parallactic angle: in the tropics an evening crescent lies like a boat. The sun shown sits where the squeeze puts it, so the lit side doesn't aim at it. A daytime moon needs at least ~20 % of its face lit and fades below 12°.

**Parallax.** The camera's eye moves a little with the mouse, or with the device's tilt on phones. The view volumes are padded for that range.

## Light through the day

`core/skyLight.ts` turns the real sun's altitude and the weather into the light every layer uses. The goal is the sky as an eye adapted to the day sees it, keyed to the sun's altitude, never to clock minutes. The minutes then follow from the latitude and the season.

**Daylight.**

- The ground illuminance under a clear sky by the sun's altitude, twilight included (USNO Circular 171): 757 lx at sunset, 3 lx at −6° (civil dusk), 0.004 lx at −12°.
- Under a deck it is cut by the cloud's two-stream transmission, 1 / (1 + 0.11·τ).
- It is mapped on a log scale from 2 lx (night) to 250 lx (full day).
- A thick deck darkens sooner. In Poland in December it is dark about 15–25 minutes after sunset under an overcast, and night under a clear sky comes 35–39 minutes after it; at the equator after 21, in Helsinki after 53.
- Polar noon (Tromsø in December) is a dim day. A white night stays blue only where civil twilight lasts all night.

**Sunset.**

- Its colours build from a sun 2° up to just after the given sunset (−0.5°), then fade with the light. In Poland's December there is no pink half an hour before sunset, as outside.
- The clear sky keeps the light of a sun 6° up until sunset: the Preetham sky model would otherwise dim all afternoon.
- **The sun's own light** takes its colour from the air it crosses: the Kasten–Young air mass towards the sun, beyond a 25° sun's, through clear air's optical depths for green and blue against red (fitted to Rayleigh, aerosol and ozone spectra). It is white high up, golden at 6°, orange within a degree of the horizon, and never pink.

**Night.**

- Night's colours, the stars and the moon's light come in as the clear sky's light falls under half.
- Stars appear from −5° and are all out by −12°.
- The blue hour stays blue while the daylight lasts, then turns to night's navy.

**Clouds at dusk.**

- Earth's shadow climbs as the sun sinks. A deck h metres up leaves the sunlight at √(2h/R) + 1° of solar depression: about 2° for a deck 1 km up, about 4° for cirrus. Low clouds stop glowing red soon after sunset.
- The red underside of a deck needs the low sun to reach under it. Mist swallows that light (none below ~3 km visibility, all from ~15 km), and a closed deck lets it in only through a far gap at the horizon with the sun under 2°.
- **A thick deck is lit from above, whatever the sun.** Its light has scattered past all direction, so a winter noon under an overcast is as light as a summer one.
- **The overcast** greys the sky only once the low cover reaches 80 %, or low or mid cloud 85 %. The gaps of a broken deck show clear blue.
- Storms and heavy rain darken it; an ordinary deck by day is whiter.

**Haze.**

- The horizon haze comes from the visibility on a log scale: none from about 25 km, full under about 300 m.
- It is warm at sunset and dims with the light.
- Heat from 28 °C halves the visibility at 38 °C and tints the haze.
- Clouds fade into it with distance (aerial perspective). Within ~3.4° of the horizon every cloud melts into it, so a far deck meets the haze band without an edge.

## The layers

No post-processing. The only offscreen work is the clouds, and a frame takes about 5–9 draw calls. Back to front:

| Order | Layer | What it draws |
|---|---|---|
| −2 | `SkyLayer` | drei's Preetham `<Sky>`, driven by the displayed sun, with a 1.4° disc |
| −1 | `SkyGrade` | one full-screen draw: the night gradient, the overcast's grey, the horizon haze and fog, the ground strip, the glare round an open sun, and a lightning flash |
| −0.5 | `SunGlow` | a rim and halo round the sun, full when it is low, gentle when it is high; off under overcast and fog |
| 0 | `StarField` | points only inside the frame's sky, twinkling, fading in with the night |
| 1 | `Moon` | the moon's photo with its real phase |
| 2 | `VolumetricClouds` | the composite of the cloud passes, with god rays |
| 4 | `Precipitation` | three.quarks particles |
| 5 | `Thunder` | the bolt |
| 6 | `DiamondDust` | glinting ice crystals |
| 7 | `LensFlare` | sun and moon flares, put out by cloud |
| 30 | `FrostGlass` | the frosted pane at the frame's edges |

There are no three.js lights. Every material is a custom shader or unlit, and the clouds take their light from the per-frame signals.

**Each frame runs in a fixed order.**

1. The camera moves.
2. `SceneDriver` writes the frame's shared signals: the clock, the sun and the moon (suncalc, at most once a second), the light and its colours, and the gusty wind.
3. `Thunder` decides its flash.
4. Every layer reads those signals.
5. After the frame, `UiBacklight` reads what was drawn.

Weather changes ease in over about a second, so a refreshed forecast never snaps the sky.

## Volumetric clouds

`layers/clouds/` and `shaders/clouds/`: a raymarch through a spherical shell over a curved Earth, in metres.

**Shape.**

- The density is a Perlin–Worley noise shape times a height profile (stratus to cumulus to cumulonimbus), cut by a scrolling cover field and eroded at the edges by finer Worley detail.
- **Coverage is calibrated.** The cover noise's distribution was measured, and a logistic curve turns each point into its rank. The top *cover* share of ranks becomes cloud: 60 % cover draws 60 % of the sky. Cell edges are wide and gated by a larger-scale field, so no small islands float alone.
- The cover field drifts with height: rims lean with the wind instead of standing as vertical curtains, and a tower stays on its base.
- The clouds change shape as they drift. Their noise moves slowly through its third axis, so a cell turns over in about its size ÷ a speed, the small ones first, and the billows rise. The speed is 0.3 m/s for a stratus deck up to 2 m/s for a storm and 1 m/s for cirrus, time-lapsed as the drift. A still scene holds its shape.
- Convective cells narrow as they rise, so towers are domes and only the strongest cells reach the top. Near the top a storm cell spreads into an anvil.
- Bases aren't one plane, though they stay near it, as real cumulus bases sit nearly flat at the condensation level. Each base rises towards its cell's rim (up to 150 m) and sags in billows underneath (up to 100 m), at most a quarter of a thin deck. A column keeps its optical depth, and a raised base is lit as a base.
- Cloud glaciates 1.5–3 km above the freezing level (water stays liquid to about −10 … −20 °C), and its edges turn fibrous.
- The noise scale follows the deck's height, so a low deck keeps cumulus-sized cells on screen.
- The 3D noise is a tileable texture generated on the GPU once per size and kept: 128³ on the top tier, 64³ on the lowest.

**Light.**

- From each sample the march steps towards the sun or the moon: growing steps through the nearest kilometre, then one long step.
- It combines:
  - Beer's law with a "powder" term for the dark edges facing the light;
  - a three-lobe Henyey–Greenstein phase function, giving the silver lining round the sun and the bright forward scatter;
  - scattering octaves, floored by a two-stream diffuse term so a thick deck keeps light under it;
  - ambient light from the sky above and the ground below.
- Thinner patches of a deck's lumpy base are brighter.
- Under a closed deck the eye adapts and the deck is brightened, at most 2.2×.
- Lightning lights the cloud round the bolt.
- With no key light up (the sun in Earth's shadow, no moon), the light march is skipped.

**Cost.**

- The clouds render to a target smaller than the screen: half its size on the top tier, a third on the lowest.
- Each frame marches one pixel of every 2×2 block.
- The march's step grows with the distance (2 % of it, at most 900 m), through cloud and empty air alike, capped at a tier's number of lit samples.
- A temporal resolve reprojects the last frames by view direction, clips them to the fresh neighbourhood (mean ± 1.5σ) and blends 10 % new where marched, 2 % where only upsampled (a still scene 30 % and 6 %, so its short settle converges).
- A clear sky draws no clouds at all: no march, no rays, no composite.
- Cirrus and the thin mid sheet are 2D layers read in the same pass.

**God rays.** A radial march towards the on-screen sun at half resolution over the clouds' transmittance.

- Thick cloud casts shadow lanes into the bright air round the sun, and the gaps carry light.
- They show with the sun above −1° and near the frame, are raised by haze and are killed by fog.
- They need gaps in the low and mid clouds together: in full up to about 70 % cover of one of them, gone at 90 %. A closed high deck takes them too, as it blurs the sun; a thin or broken one doesn't.
- They fade out just above the horizon. Under a deck's far edge every way to the sun crosses the deck, and the lanes there joined into a dark line.
- With no low or mid clouds there is nothing to cut the light: the sun has a soft glare instead, drawn with the sky's colour in `SkyGrade`.

**Composite.** One full-screen draw. It un-premultiplies the cloud colour before tone mapping and sRGB, so thin edges don't turn into white outlines, then blends the clouds and rays over the sky.

## Precipitation, lightning, frost

**Precipitation** (`layers/precip/`) is [three.quarks](https://github.com/Alchemist0823/three.quarks) particles, one system per kind:

| Kind | Look | Fall speed (units/s) |
|---|---|---|
| rain | stretched streaks; heavier rain, faster and longer | 14–20, +0.2–0.25 per mm/h |
| drizzle | short, thin, dense streaks | 6.5–9 |
| snow | flakes from a texture atlas, swaying with the wind, each spinning at its own rate, 2–5 rad/s either way, and wobbling away from facing the eye, up to 75° (15° short of edge-on) | 1.1–2 |
| wet snow (sleet: rain and snow together) | smaller, faster flakes beside the rain | 2.6–3.6 |
| snow grains | small dots | 3.5–5 |
| hail | short fast streaks | 22–28 |

- **Rates** follow the measured rate on a power curve. Showers pulse between 45 % and 100 %, on two waves of half a minute and a minute and a half.
- **Particles live only where the camera looks.**
  - Each is born inside the frame's volume, between 3 and 40 units away for rain (1.5–30 for snow).
  - Its life ends exactly when it leaves the frame, whichever edge it leaves by: the four sides, the near plane and the far end, which follow its drift in depth. With the wind towards the viewer, drops no longer appear or vanish mid-frame.
  - Freezing rain is tinted.
- **The frame starts full**, as a long fall would have left it: each first particle as if born at a random moment before, kept if it would still be in view. Snow, which takes 16 s on average to cross the frame, doesn't start thin, and a still scene holds the full count.
- **Wind in layers.** Each particle takes the wind at its depth, turned a little its own way by slow eddies: about 6 units deep, turning over a minute, ±30 % of the wind in the open and up to ±50 % for the nearest. The near drops may slant one way and the far ones another. Particles of different fall speeds would cross those layers at different slants, so the eddies fade with the wind along the view.
- **Against a bright sky**, measured from the drawn frame, rain turns dark: a light streak doesn't show on a deck near white.

**Lightning.**

- A strike every 4–12 s during thunder, 120–450 units away inside the frame, from just inside the cloud base.
- The bolt is a jagged trunk and up to three branches, in one reused geometry.
- The flash (0.35 s, sometimes with a second bump) lights the sky and the cloud round the bolt in the same frame.

**Fog and haze** come from the visibility ([Light through the day](#light-through-the-day)). Rime fog tints the horizon.

**Frost** (`FrostGlass`) is a procedural frosted pane at the frame's edges.

- It grows from −1 °C, from a thin rim to full at −18 °C (stronger in humid air), and at a third under freezing rain or drizzle or rime fog. Nothing frosts while the page reads 0 °C or 32 °F (below −0.5 °C it reads −1 °C), under freezing rain or rime fog either. Rain with snow in it (sleet, wet snow just under 0 °C) doesn't glaze the glass.
- It grows and melts slowly towards that amount.
- It reaches at most a third of the screen's short side from the edges (40 % less along the corners' diagonals, so a corner goes no deeper than the edges beside it), so the middle stays clear.

**Diamond dust** shows at −10 °C and colder, with under half the sky clouded, at least 70 % humidity and nothing falling.

- Crystals fill the frame from 1.5 to 40 units away. Each shows only in a glint of about a tenth of a second every 2–5 s, as a turning face sends the sun to the eye.
- It needs the real sun up; in twilight the glints read as moving stars.
- The crystals drift with the wind and sink a few centimetres a second.

## Performance

**Quality tiers.** Each frame's cost follows its pixel count, so the tiers differ mainly in resolution. Every tier draws the same sky.

| | high | medium | low | lite | potato |
|---|---|---|---|---|---|
| Canvas pixels per CSS pixel, at most | 1.5 | 1.25 | 1 | 0.75 | 0.5 |
| Cloud target (share of the canvas) / lit steps / light steps | 0.5 / 64 / 6 | 0.4 / 48 / 5 | 0.33 / 32 / 4 | 0.33 / 32 / 4 | 0.33 / 24 / 2 |
| Cloud noise / farthest cloud | 128³ / 60 km | 96³ / 50 km | 64³ / 40 km | 64³ / 40 km | 64³ / 30 km |
| God-ray samples | 32 | 24 | 16 | 16 | 8 |
| Rain / snow / hail particles | 1800 / 1100 / 260 | 1000 / 650 / 150 | 450 / 300 / 80 | 380 / 250 / 70 | 300 / 200 / 60 |
| Stars / diamond dust crystals | 1600 / 8000 | 1000 / 6000 | 500 / 4000 | 450 / 3000 | 400 / 1500 |

- Phones start on `low`, iPhones and iPads on `medium`, desktops on `high`, unless the page passes the tier it measured last (`startTier`).
- Every tier aims at 60 fps. Under 45 the scene steps down a tier and reports it (`onTierDecline`); where the browser itself holds pages at 30 (Energy Saver, a phone's low power), under 22.5.
- On the two lowest tiers the scene renders below the screen's pixel size and the browser scales it up.
- The page's glass can drop its backdrop blur on the lowest tiers (`data-scene-tier`): the browser would otherwise re-blur the moving scene every frame.
- On a software renderer at 1280×720 with the sun in the frame, a frame took 233 ms on `high`, 146 on `low`, 85 on `lite` and 37 on `potato`.

**A frame drawn only when it is due.**

- The canvas renders on demand. A gate asks for a frame every whole number of display frames, the one nearest 60 fps, so frames come evenly: 66.7 at 200 Hz, 72 at 144 and 55 at 165. Half a display frame of slack keeps timer jitter from dropping one.
- Nothing is drawn until every shader program has linked in the background and the cloud noise is ready. A program's first use would otherwise stall the page: on a cold cache the cloud march took ~770 ms.

**Still scene** (`still`): nothing moves.

- The clouds, rain and stars hold, and the wind holds at a moving scene's mean, gusts included, so the rain slants as it does on average. Frost snaps to its amount, and there is no lightning and no parallax.
- The scene draws a short burst (48 frames) after any change of weather, tier, size or layout, and once a minute for the sun and the moon; otherwise it draws nothing.
- A burst under 45 fps steps the tier down.
- Both apps start in it while the system asks for reduced motion and nothing else is chosen.

## Reading the frame for the page

The page's text has to read over whatever sky is drawn. Guessing from the weather and the hour got it wrong, so `core/UiBacklight.tsx` measures the frame itself.

**How the frame is read.**

1. Right after a frame is drawn, it takes a copy of the canvas, shrunk to 160 pixels across (`createImageBitmap`).
2. A worker reads its pixels, so the page never waits for the GPU.
3. This happens once a second for three seconds after a change (the weather, the place, the window's size, a return to a hidden page), again at ten seconds, when the frost has grown, then once a minute, or after a still scene's burst. Each copy costs a 60 Hz display a frame, so it is seldom.

**What it writes.**

- **`--scene-light`** on `<html>`: the mean luminance behind the content column, ÷ 0.45, capped at 1.
  - The page's glass darkens its backdrop and thickens its tint with it.
  - A change under 0.05 isn't written, since every change restyles the page.
- **Each region's ink.** For every `[data-backdrop]` element on screen, it takes the region's darkest and lightest tenths of the frame behind it.
  - It picks the ink that reads better against the worst of them: `data-tone="light"` (a bright sky, dark text) or `dark` (light text).
  - It switches only when the other ink reads 1.25× better, so a region doesn't flicker.
  - `--halo` grows as the chosen ink falls short of 9:1 (full at 1.5:1), for a text halo that keeps it readable.
  - The latest tone is also kept on `<html>` as `data-tone-<name>`, for a region that mounts later.
- **When it measures again.** As the page scrolls or its column changes size, it measures the last frame again where everything now is, without drawing a new one. A region wholly below the fold is left as it was.
- **The sky's colours.** From two seconds after a change, each read gives `onSkySample` the mean colours of three horizontal bands. The apps keep them so the next visit opens in the sky the last one drew, before the scene has loaded.

## Debugging

**Overrides.** `params/overrides.ts` defines `SceneOverrides`, which pin any input to a literal or leave it on `"auto"`:

- the hour and date;
- each cloud layer, wind and gusts, every precipitation kind and its rate;
- visibility, rime, temperature and humidity;
- the cloud base and top, CAPE and τ;
- the quality tier and the parallax.

`params/scenePresets.ts` is the catalogue of weathers, one preset per row. Pinned precipitation brings its own cloud deck.

Both apps open the menu with F7 (on a phone, five taps on the web app's footer). It shows:

- the derived cloud physics and the drawn deck;
- the winds aloft and the frost;
- the frame time and the renderer's counts.

It can also force a lightning strike.

## Files

```
src/
├── WeatherSceneContainer.tsx   the entry point (error boundary, data-drawn)
├── WeatherScene.tsx            the canvas, quality tiers, mount order
├── params/                     weather → SceneParams: sceneParams, cloudPhysics, precip, fog, frost, overrides,
│                               scenePresets, sky (the held noon / sunset / night)
├── core/                       per-frame signals and their driver, the light model (skyLight), sun and moon placement
│                               (celestial), the camera and its parallax, view volumes, the frame-rate gates, quality,
│                               palette, the frame read for the page (UiBacklight, backdrop, frameWorker)
├── layers/                     sky, sky grade, sun glow, stars, moon, clouds/, precip/, thunder, diamond dust,
│                               lens flare, frost glass
├── shaders/                    GLSL: the cloud passes (march, resolve, rays, composite) and every other layer's
├── assets/                     the moon's map (NASA's Scientific Visualization Studio, public domain)
└── debug/                      the renderer's per-frame counts
```

The history of the scene's changes is in the apps' changelogs ([web](../../apps/web/CHANGELOG.md), [tab](../../apps/tab/CHANGELOG.md)).
