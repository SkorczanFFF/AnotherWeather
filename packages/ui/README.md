# @aw/ui — the design system

What both apps look like and are built from: liquid glass that reads over any sky, the colour tokens, the motion, the dialogs and controls, the settings both apps offer, the scene's debug menu, the fonts, the icons and the apps' icon. Where the two apps once differed, the new tab's version won.

It sits on [`@aw/scene`](../scene) and [`@aw/weather`](../weather), and both apps sit on it. It is TypeScript and SCSS source with no build of its own: the apps import it by path (`@aw/ui/glass-dialog`, `@aw/ui/settings/rows`) and `@use` its styles (`@aw/ui/styles/base`).

## Using it

An app does six things:

1. **Styles.** Its `index.scss` does `@use "@aw/ui/styles/base"`, which brings the tokens, the reset and the scene pinned behind the page. Its own styles `@use "@aw/ui/styles/glass"` for the glass mixins and `@aw/ui/styles/tokens` for breakpoints, labels, motion and the z-index scale.
2. **Fonts.** It imports `@aw/ui/fonts`. Chakra Petch, Geist Mono and Exo 2's Cyrillic are bundled from @fontsource, never loaded from a font CDN.
3. **Language.** It wraps its page in `<LangProvider value={lang}>`.
4. **Start script.** It adds `skyScript()` to its Vite plugins. The plugin puts `sky.js` in the page's `<head>` as a file, since an extension's content security policy runs no inline script.
5. **Regions.** It marks the regions over the scene with `data-backdrop="name"` and `data-tone={startTone("name")}`.
6. **Licences.** It adds `thirdPartyLicences()` to its Vite plugins. The build then carries `third-party-licences.md`: each bundled package's licence and the fonts' OFL, whose notices minifying drops from the code. A package that publishes no licence file has its text in `licences/` (React Three Fiber does), and one with neither fails the build.

## How it looks

**Liquid glass** (`@include liquid-glass`) is a blurred, tinted panel with a lit edge.

- **It adapts to the sky behind it.** The scene measures the light behind the page's content column as `--scene-light`, from 0 at night to 1 in full daylight. The brighter it is, the more the glass darkens its backdrop, thickens its tint and firms up the secondary text and edges.
- **Hover and press** raise a registered `--glass-lift` instead of swapping backgrounds, so they animate.
- **The blur** is 16 px (12 px on phones), scaled by the glass setting.
- **On the scene's three lowest tiers** the glass drops its backdrop blur, which would re-blur the moving scene every frame. It takes a deeper tint and a still grain instead. Measured on a software renderer, this took the tab at rest from 19 to 22 fps, and from 13 to 21 with its settings open.

**Ink by region.** Every region over the scene (the tab's weather, strip and corners; the web app's navbar, cards and footer) takes its ink from what is drawn behind it.

- The scene writes `data-tone` on the region: `light` for a bright sky (dark text, light glass) or `dark` (light text).
- It also writes `--halo`: how far that ink falls short of reading well. A stronger halo then separates the text and thickens the glass.
- Both change with a short transition, at once on the scene's three lowest tiers.
- The next visit starts in the tones the last one measured (`startTone`), so a daytime page doesn't open dark.

**Colours** are OKLCH tokens on `:root`, declared again per region from its ink: `--fg`, `--fg-dim`, `--fg-mute`, `--stroke`, `--fill`, `--accent`, `--danger`, `--panel`.

- **The accent** marks what the page does: a switch that is on, the place pin, the listening mic, the loaders.
  - Its hue is a setting: black and white (both apps' default), amber (the sun's own), green, teal, blue, violet or pink.
  - Every hue has the same lightness and chroma, so each reads as well as amber, and none is red.
- **`--sun`** is the sun's amber, the same whatever the accent.

**Light at the cursor.** Every boxed element has a 1 px ring that lights where the mouse is, within 160 px (`glass-reveal`, `useGlassSpotlight`). Text and icons over the scene have no box at rest and take their glass only while lit, that is hovered, focused or open (`glass-on-hover`, `plain-control`), so a row of them costs nothing to draw.

**Motion**, all off when the system asks for reduced motion:

- What arrives settles on a spring (a CSS `linear()` curve, 3 % past); what leaves goes quicker.
- Changes are transitions, so one undone halfway turns back.
- An element's entry is `@starting-style`.
- `<Presence>` lets `{open && <Dialog />}` leave with its animation instead of vanishing.
- The chosen option's mark slides between options (`useThumb`).
- A press gives and springs back.
- Rows rise in one after another as a panel opens.
- Changed digits of a number rise into place (`Ticker`), and a clock's colon pulses on the computer's seconds.

## What is in it

| Import | What |
|---|---|
| `styles/base`, `styles/glass`, `styles/tokens` | the tokens and reset; the glass mixins (`liquid-glass`, `glass-blur`, `glass-reveal`, `glass-on-hover`, `plain-control`, `pill-button`, `pill-field`); breakpoints, `mono-label`, `focus-ring`, the motion curves, the z-index scale |
| `fonts` | the bundled fonts |
| `icons` | line icons and `WeatherIcon`, the one mapping from a weather code to an icon (day and night, the sun or moon behind clouds, marks for what falls by type and intensity) |
| `glass-dialog` | `GlassDialog`, the modal glass panel: under a top corner or over a box; Escape, a press outside or ✕ closes it; Tab stays inside; it leaves with motion |
| `controls` | `Choice` (one of a few), `Select` (one of many, its open list in the glass where the browser lets CSS draw it), `Toggle`, `Swatches` (one colour of a few), all native inputs |
| `settings/model`, `settings/tabs`, `settings/rows` | the settings both apps offer (the units, the wind's unit, the language, the accent, the glass, the time format, the sky, the scene's quality, smoothness and parallax), their stored values' checks, `applyLook` (the look on `<html>`), `applyLang` (the language and its direction); the settings dialog's tabs and its rows, with their words |
| `place-picker`, `place-picker/city-search`, `place-picker/city-matches` | the device's location or a city search, for a first run or a settings panel; on their own, the search as the user types (`useCitySearch`: its matches, Enter's first) and its list (`CityMatches`: each match with region and country, ↑ ↓ through them), for a search field elsewhere |
| `loader` | `Spinner`, `LoaderPill`, `LoaderPanel` |
| `ticker` | `Ticker` |
| `presence` | `Presence`, `useLeaving`, `LeavingWith` |
| `hooks/*` | `useDialogFocus` (focus into a modal, Tab trapped, Escape, focus back), `useGlassSpotlight`, `useMinute` (the clock), `useThumb`, `useReducedMotion`, `useSkyTime` (the held noon, sunset or night for the sky setting), `useChunk` (a component from its own chunk, once it is wanted), `useScene` (the 3D scene that way, once the page has weather and has come in) |
| `text` | `LangProvider`, `useLang`, `useUiText`: this package's words in 33 languages |
| `last-sky` | `rememberSky`, `rememberLook`, `startTone`: what a page keeps for the next one's start |
| `debug-menu`, `debug-menu/useSceneDebug` | the scene's debug menu (F7): weather presets, the time and date, every scene input, the cloud physics' pins and readout, the quality tier, the frame time, a forced lightning strike; in a chunk of its own, loaded as it first opens |
| `source` | the repository's address, which both apps link to |
| `assets/icon.svg` | the apps' icon: the weather icons' partly cloudy sky on a dark glass tile |

**The start script.** `sky.js` runs in `<head>` before anything else loads. It paints the page in what the last visit drew:

- if that was under 2 hours ago, its sky as a gradient, its light (`--scene-light`, so the glass starts in the right tint) and each region's tone;
- whatever its age, the quality tier (so the glass starts flat where the scene will draw flat), the accent and the glass.

The page's first paint then matches the scene that is about to come in, not a dark placeholder.

## Files

```
src/
├── styles/        _base (tokens, reset, the scene behind the page, the look's settings), _glass, _tokens
├── fonts.ts, icons.tsx, text.tsx, locales/, presence.tsx, last-sky.ts, source.ts
├── hooks/         useDialogFocus, useGlassSpotlight, useMinute, useThumb, useReducedMotion, useSkyTime, useChunk, useScene
├── controls/, glass-dialog/, place-picker/, loader/, ticker/
├── settings/      model.ts, SettingsTabs, SettingsRows
└── debug-menu/
sky.js, skyScript.ts     the start script and the Vite plugin that serves it
woff2Only.ts             the Vite plugin that leaves the fonts' WOFF copies out of the build
licences.ts, licences/   the Vite plugin that writes the build's third-party licences, and the texts packages don't publish
assets/icon.svg
```
