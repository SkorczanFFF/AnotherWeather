/** The concave round where the tab meets the panel's top edge. */
const FILLET = 14;

const n = (v: number) => +v.toFixed(2);

/** A panel's outline with a tab up round the button over it (SVG path, panel box); null without room for the joins. */
export function tabOutline(
  width: number,
  height: number,
  left: number,
  right: number,
  tab: number,
  radius: number,
): string | null {
  const flushLeft = Math.abs(left) < 0.5;
  const flushRight = Math.abs(width - right) < 0.5;
  const x0 = flushLeft ? 0 : left;
  const x1 = flushRight ? width : right;
  const cap = (x1 - x0) / 2;
  const fillet = Math.min(FILLET, tab - cap);
  const room = radius + fillet;
  if (fillet < 1 || (!flushLeft && x0 < room) || (!flushRight && width - x1 < room)) return null;

  const d = [`M${n(x0)} ${n(cap)}`, `A${n(cap)} ${n(cap)} 0 0 1 ${n(x1)} ${n(cap)}`];
  if (!flushRight) {
    d.push(
      `V${n(tab - fillet)}`,
      `A${fillet} ${fillet} 0 0 0 ${n(x1 + fillet)} ${n(tab)}`,
      `H${n(width - radius)}`,
      `A${radius} ${radius} 0 0 1 ${n(width)} ${n(tab + radius)}`,
    );
  }
  d.push(
    `V${n(height - radius)}`,
    `A${radius} ${radius} 0 0 1 ${n(width - radius)} ${n(height)}`,
    `H${radius}`,
    `A${radius} ${radius} 0 0 1 0 ${n(height - radius)}`,
  );
  if (!flushLeft) {
    d.push(
      `V${n(tab + radius)}`,
      `A${radius} ${radius} 0 0 1 ${radius} ${n(tab)}`,
      `H${n(x0 - fillet)}`,
      `A${fillet} ${fillet} 0 0 0 ${n(x0)} ${n(tab - fillet)}`,
    );
  }
  d.push("Z");
  return d.join(" ");
}
