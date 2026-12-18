import type { QualityTier } from "../core/quality";

/** Not React state on purpose: written from inside the Canvas, polled from the DOM side. */
export const perfStats = {
  fps: 0,
  calls: 0,
  triangles: 0,
  points: 0,
  tier: "high" as QualityTier,
};
