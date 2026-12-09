// Bundled, not from a font CDN: no page waits on one or reports every visit to it.
import "@fontsource/chakra-petch/300.css";
import "@fontsource/chakra-petch/400.css";
import "@fontsource/chakra-petch/500.css";
import "@fontsource/chakra-petch/600.css";
// Chakra Petch has no Cyrillic: Exo 2 (the closest in weight and size) is next in --font-sans, a subset fetched only
// for a letter Chakra Petch lacks — the whole-weight files, because only they give each subset its unicode-range.
// 300 sets only the temperature's digits.
import "@fontsource/exo-2/400.css";
import "@fontsource/exo-2/500.css";
import "@fontsource/exo-2/600.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/500.css";
import "@fontsource/geist-mono/600.css";
