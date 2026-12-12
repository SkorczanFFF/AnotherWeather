import { DataTexture, LinearFilter, RGBAFormat } from "three";

// White-RGB + alpha DataTextures, not canvas textures: some GPU paths upload canvas
// pixels premultiplied (grey edges). quarks' shader has no colour-space conversion,
// so they stay in "no colour space".

function makeAlphaTexture(width: number, height: number, alpha: Uint8Array): DataTexture {
  const data = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = 255;
    data[i * 4 + 1] = 255;
    data[i * 4 + 2] = 255;
    data[i * 4 + 3] = alpha[i];
  }
  const texture = new DataTexture(data, width, height, RGBAFormat);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Side of the dot and of each snow tile, px. */
const TILE = 64;

let dot: DataTexture | null = null;

/** Soft round dot — stretched into rain streaks, used as-is for hail and snow grains. */
export function getDotTexture(): DataTexture {
  if (dot) return dot;
  const alpha = new Uint8Array(TILE * TILE);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const dx = (x + 0.5) / TILE - 0.5;
      const dy = (y + 0.5) / TILE - 0.5;
      const r = Math.sqrt(dx * dx + dy * dy) * 2;
      const a = r < 0.35 ? 1 - (r / 0.35) * 0.2 : Math.max(0, 0.8 * (1 - (r - 0.35) / 0.65));
      alpha[y * TILE + x] = Math.round(a * 255);
    }
  }
  dot = makeAlphaTexture(TILE, TILE, alpha);
  return dot;
}

/**
 * A snowflake, as one arm drawn six times: up from the centre, in tile radii (1 is the tile's edge), with side branches
 * at ±60° (where along the arm, how long). Widths are in tile radii too.
 */
interface Flake {
  arm: number;
  width: number;
  branches: readonly (readonly [at: number, length: number])[];
  branchWidth: number;
}

/** Three stellar dendrites: a dense, feathery one, one with leaf-shaped arms, and one in between. */
const FLAKES: readonly Flake[] = [
  {
    arm: 0.84,
    width: 0.09,
    branches: [
      [0.2, 0.2],
      [0.33, 0.3],
      [0.46, 0.38],
      [0.59, 0.38],
      [0.72, 0.3],
      [0.85, 0.16],
    ],
    branchWidth: 0.08,
  },
  {
    arm: 0.86,
    width: 0.08,
    branches: [
      [0.3, 0.06],
      [0.42, 0.12],
      [0.54, 0.16],
      [0.66, 0.15],
      [0.78, 0.11],
      [0.9, 0.05],
    ],
    branchWidth: 0.07,
  },
  {
    arm: 0.86,
    width: 0.09,
    branches: [
      [0.3, 0.18],
      [0.46, 0.27],
      [0.62, 0.25],
      [0.78, 0.16],
    ],
    branchWidth: 0.08,
  },
];

/** A flake's alpha where it is solid: snow, not a white sticker. */
const FLAKE_ALPHA = 0.8;
/** The width of a flake's soft edge, px. */
const SOFT_PX = 4;

function drawFlake({ arm, width, branches, branchWidth }: Flake): Uint8Array {
  // [x0, y0, x1, y1, half width], in tile radii.
  const segments: number[][] = [];
  for (let k = 0; k < 6; k++) {
    const angle = (k * Math.PI) / 3;
    const [ux, uy] = [Math.sin(angle), Math.cos(angle)];
    segments.push([0, 0, ux * arm, uy * arm, width / 2]);
    for (const [at, length] of branches) {
      const [x, y] = [ux * arm * at, uy * arm * at];
      for (const side of [-1, 1]) {
        const branch = angle + (side * Math.PI) / 3;
        segments.push([x, y, x + Math.sin(branch) * length, y + Math.cos(branch) * length, branchWidth / 2]);
      }
    }
  }
  // Each segment visits only the pixels it can reach (half width + the soft edge): every pixel against all ~80 segments
  // would hold the main thread ~85 ms as the first snow comes (18 ms this way).
  const edges = new Float32Array(TILE * TILE).fill(Number.POSITIVE_INFINITY);
  const toPx = (v: number) => ((v + 1) * TILE) / 2 - 0.5;
  for (const [x0, y0, x1, y1, half] of segments) {
    const [dx, dy] = [x1 - x0, y1 - y0];
    const reach = half + SOFT_PX / TILE;
    const [xa, xb] = [
      Math.max(0, Math.floor(toPx(Math.min(x0, x1) - reach))),
      Math.min(TILE - 1, Math.ceil(toPx(Math.max(x0, x1) + reach))),
    ];
    const [ya, yb] = [
      Math.max(0, Math.floor(toPx(Math.min(y0, y1) - reach))),
      Math.min(TILE - 1, Math.ceil(toPx(Math.max(y0, y1) + reach))),
    ];
    for (let y = ya; y <= yb; y++) {
      const py = ((y + 0.5) / TILE) * 2 - 1;
      for (let x = xa; x <= xb; x++) {
        const px = ((x + 0.5) / TILE) * 2 - 1;
        const t = Math.min(1, Math.max(0, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy)));
        const [ex, ey] = [px - x0 - t * dx, py - y0 - t * dy];
        const i = y * TILE + x;
        edges[i] = Math.min(edges[i], Math.sqrt(ex * ex + ey * ey) - half);
      }
    }
  }
  const alpha = new Uint8Array(TILE * TILE);
  for (let i = 0; i < alpha.length; i++) {
    // Soft over SOFT_PX (a radius is TILE / 2 px): ice, not ink, and no sparkle far off without mipmaps.
    alpha[i] = Math.round(255 * FLAKE_ALPHA * Math.min(1, Math.max(0, 0.5 - (edges[i] * TILE) / 2 / SOFT_PX)));
  }
  return alpha;
}

let snow: DataTexture | null = null;
export const SNOW_TILES = FLAKES.length;

/** 3×1 atlas of the FLAKES (alpha only), symmetric, so the DataTexture's bottom-up rows need no flip. */
export function getSnowAtlas(): DataTexture {
  if (snow) return snow;
  const width = TILE * SNOW_TILES;
  const alpha = new Uint8Array(width * TILE);
  FLAKES.forEach((flake, t) => {
    const tile = drawFlake(flake);
    for (let y = 0; y < TILE; y++) alpha.set(tile.subarray(y * TILE, (y + 1) * TILE), y * width + t * TILE);
  });
  snow = makeAlphaTexture(width, TILE, alpha);
  return snow;
}
