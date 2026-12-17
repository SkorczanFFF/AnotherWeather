import { type CodeInfo, codeInfo, type Intensity } from "@aw/weather/codes";
import type React from "react";
import { useId } from "react";

interface LineIconProps {
  strokeWidth?: number;
  className?: string;
  children: React.ReactNode;
}

/** Decorative 24×24 outline icon in `currentColor` with round caps and joins. */
export const LineIcon = ({ strokeWidth = 1.5, className, children }: LineIconProps): React.ReactElement => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const CloseIcon = ({ strokeWidth = 2 }: { strokeWidth?: number }): React.ReactElement => (
  <LineIcon strokeWidth={strokeWidth}>
    <path d="M6 6l12 12M18 6 6 18" />
  </LineIcon>
);

export const SearchIcon = ({ strokeWidth = 1.8 }: { strokeWidth?: number }): React.ReactElement => (
  <LineIcon strokeWidth={strokeWidth}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </LineIcon>
);

/** GitHub's mark, in the text's colour: the apps' links to their source. */
export const GitHubIcon = (): React.ReactElement => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.27-.01-1-.02-1.97-3.2.69-3.87-1.54-3.87-1.54-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.25 3.34.95.1-.74.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.9-.39.99 0 1.98.13 2.9.39 2.21-1.49 3.18-1.18 3.18-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.82 1.18 3.08 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.07.78 2.16 0 1.56-.01 2.81-.01 3.19 0 .31.21.67.8.55C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

/** The Ko-fi link's cup: Tabler Icons' coffee (MIT, its notice in each build's third-party-licences.md). */
export const CoffeeIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={2}>
    <path d="M3 14c.83 .642 2.077 1.017 3.5 1c1.423 .017 2.67 -.358 3.5 -1c.83 -.642 2.077 -1.017 3.5 -1c1.423 -.017 2.67 .358 3.5 1" />
    <path d="M8 3a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2" />
    <path d="M12 3a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2" />
    <path d="M3 10h14v5a6 6 0 0 1 -6 6h-2a6 6 0 0 1 -6 -6v-5" />
    <path d="M16.746 16.726a3 3 0 1 0 .252 -5.555" />
  </LineIcon>
);

/** Map pin outline in a 24×24 viewBox. */
export const PIN_PATH = "M12 22s7-7.5 7-13a7 7 0 1 0-14 0c0 5.5 7 13 7 13Z";

export const PinIcon = ({ strokeWidth = 1.6 }: { strokeWidth?: number }): React.ReactElement => (
  <LineIcon strokeWidth={strokeWidth}>
    <path d={PIN_PATH} />
    <circle cx="12" cy="9" r="2.5" />
  </LineIcon>
);

export const RefreshIcon = ({ className }: { className?: string }): React.ReactElement => (
  <LineIcon className={className}>
    <path d="M19 12a7 7 0 1 1-2.05-4.95L19 9" />
    <path d="M19 4v5h-5" />
  </LineIcon>
);

/** Cloud outline, flat base at y = 18, spanning x 3–21. */
export const CLOUD_PATH = "M7 18a4 4 0 1 1 0-8 5 5 0 0 1 9.7 1A4 4 0 1 1 17 18H7Z";
/** Crescent moon, roughly centred on (12, 12). */
export const MOON_PATH = "M21 13.5A8.5 8.5 0 1 1 10.5 3a6.5 6.5 0 0 0 10.5 10.5Z";

/** A cloud placed by the centre of its base and a scale. */
interface CloudPlace {
  cx: number;
  by: number;
  s: number;
}

const r2 = (v: number) => Math.round(v * 100) / 100;
const cloudTransform = ({ cx, by, s }: CloudPlace) => `translate(${r2(cx - 12 * s)} ${r2(by - 18 * s)}) scale(${s})`;

// Scaled shapes divide the stroke by their scale, so every line keeps the
// icon's stroke width (non-scaling-stroke would pin it to screen pixels).
const Cloud = ({ place, sw }: { place: CloudPlace; sw: number }) => (
  <path d={CLOUD_PATH} transform={cloudTransform(place)} strokeWidth={r2(sw / place.s)} />
);

const Sun = ({ cx, cy, r }: { cx: number; cy: number; r: number }) => {
  let rays = "";
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const c = Math.cos(a);
    const s = Math.sin(a);
    rays += `M${r2(cx + c * r * 1.67)} ${r2(cy + s * r * 1.67)}L${r2(cx + c * r * 2.1)} ${r2(cy + s * r * 2.1)}`;
  }
  return (
    <>
      <circle cx={cx} cy={cy} r={r} />
      <path d={rays} />
    </>
  );
};

const Moon = ({ cx, cy, k, sw, flip = false }: { cx: number; cy: number; k: number; sw: number; flip?: boolean }) => (
  <path
    d={MOON_PATH}
    transform={`translate(${r2(cx - 12 * k)} ${r2(cy - 12 * k)}) scale(${k})${flip ? " rotate(180 12 12)" : ""}`}
    strokeWidth={r2(sw / k)}
  />
);

type Mark = "drop" | "dot" | "flake";

/** Six-armed snowflake centred on (x, y). */
const flake = (x: number, y: number) =>
  `M${x} ${r2(y - 1.3)}v2.6M${r2(x - 1.1)} ${r2(y - 0.65)}l2.2 1.3M${r2(x - 1.1)} ${r2(y + 0.65)}l2.2-1.3`;

/** Mark positions under a cloud, by count. */
const MARK_X: Record<number, number[]> = {
  1: [12],
  2: [9.5, 14.5],
  3: [8, 12, 16],
  4: [7, 10.3, 13.6, 16.9],
};

const Marks = ({ marks, dx = 0, strokeWidth }: { marks: Mark[]; dx?: number; strokeWidth: number }) => (
  <>
    {marks.map((mark, i) => {
      const x = MARK_X[marks.length][i] + dx;
      switch (mark) {
        case "drop":
          return <path key={i} d={`M${r2(x + 0.6)} 18l-1.2 3.2`} />;
        case "dot":
          return <path key={i} d={`M${x} ${i % 2 ? 21.6 : 18.6}v.01`} strokeWidth={strokeWidth * 1.5} />;
        case "flake":
          return <path key={i} d={flake(x, i % 2 ? 21.4 : 19)} />;
      }
      return null;
    })}
  </>
);

const LEVEL: Record<Intensity, number> = { light: 1, moderate: 2, heavy: 3 };

const repeat = (n: number, cycle: Mark[]): Mark[] => Array.from({ length: n }, (_, i) => cycle[i % cycle.length]);

/** Falling marks for a precipitation code (null when it isn't one); count follows the intensity. */
function precipMarks({ kind, intensity, freezing, grains }: CodeInfo): Mark[] | null {
  const n = LEVEL[intensity] + 1;
  if (kind === "drizzle") return repeat(n, freezing ? ["dot", "flake"] : ["dot"]);
  if (kind === "rain") return repeat(n, freezing ? ["drop", "flake"] : ["drop"]);
  if (kind === "snow") return grains ? ["flake", "dot", "flake"] : repeat(Math.min(n, 3), ["flake"]);
  return null;
}

interface WeatherIconProps {
  /** WMO weather code. */
  code: number;
  /** Night swaps the sun for the moon. */
  isDay?: boolean;
  className?: string;
  /** The sun and lightning in the sun as a mark in the ink (`--sun-ink`: `--sun` under light ink); the moon and the
   * rest in `currentColor`. */
  tinted?: boolean;
}

/** Line-art icon for every WMO code Open-Meteo returns, in `currentColor`; drops follow the intensity, an unknown
 * code is a cloud. */
export const WeatherIcon = ({
  code,
  isDay = true,
  className,
  tinted = false,
}: WeatherIconProps): React.ReactElement => {
  const strokeWidth = 1.5;
  const maskId = `wi${useId()}`;
  const warm = tinted ? { stroke: "var(--sun-ink)" } : undefined;
  const warmSky = isDay ? warm : undefined;
  const c = Math.floor(code);
  const info = codeInfo(c);

  /** `behind` drawn under a cloud, cut out where the cloud is so outlines don't cross. */
  const occluded = (behind: React.ReactNode, front: CloudPlace, tintBehind = true) => (
    <>
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="white" stroke="none" />
        <path
          d={CLOUD_PATH}
          transform={cloudTransform(front)}
          fill="black"
          stroke="black"
          strokeWidth={r2((strokeWidth + 2.5) / front.s)}
        />
      </mask>
      <g mask={`url(#${maskId})`} style={tintBehind ? warmSky : undefined}>
        {behind}
      </g>
      <Cloud place={front} sw={strokeWidth} />
    </>
  );
  /** `flip` turns the crescent's bulk up-right, away from a cloud below-left of it. */
  const celestial = (cx: number, cy: number, r: number, flip = false) =>
    isDay ? <Sun cx={cx} cy={cy} r={r} /> : <Moon cx={cx} cy={cy} k={r / 4.5} sw={strokeWidth} flip={flip} />;

  let body: React.ReactNode;
  const marks = precipMarks(info);
  if (c === 0) {
    body = <g style={warmSky}>{celestial(12, 12, 4.5)}</g>;
  } else if (c === 1) {
    body = occluded(celestial(10, 10, 4), { cx: 15.5, by: 20, s: 0.55 });
  } else if (c === 2) {
    body = occluded(celestial(15, 8.5, 3.2), { cx: 11, by: 20, s: 0.85 });
  } else if (c === 3) {
    body = occluded(
      <Cloud place={{ cx: 15, by: 13, s: 0.6 }} sw={strokeWidth} />,
      { cx: 10.5, by: 20, s: 0.85 },
      false,
    );
  } else if (info.kind === "fog") {
    body = !info.rime ? (
      <path d="M3 8h13M5 12h15M3 16h11M16 16h5" />
    ) : (
      <>
        <path d="M3 8h10M5 12h15M3 16h11M16 16h5" />
        <path d={flake(19, 6.4)} />
      </>
    );
  } else if (info.kind === "thunder") {
    // Hailstones beside the bolt: two with slight hail, three with heavy.
    body = (
      <>
        <Cloud place={{ cx: 12, by: 14.5, s: 0.9 }} sw={strokeWidth} />
        <path d="M13.2 15.5l-2.6 3.6h3.1l-2.3 3.9" style={warm} />
        {info.hail && (
          <>
            <circle cx={6.8} cy={19.5} r={1} />
            <circle cx={17.8} cy={18.8} r={1} />
            {info.intensity === "heavy" && <circle cx={16.2} cy={22.4} r={1} />}
          </>
        )}
      </>
    );
  } else if (marks && info.showers) {
    // Showers: sun or moon in the gaps of a convective cloud.
    body = (
      <>
        {occluded(celestial(17, 6.5, 2.6, true), { cx: 10.5, by: 15, s: 0.85 })}
        <Marks marks={marks} dx={-1.5} strokeWidth={strokeWidth} />
      </>
    );
  } else if (marks) {
    body = (
      <>
        <Cloud place={{ cx: 12, by: 15, s: 0.9 }} sw={strokeWidth} />
        <Marks marks={marks} strokeWidth={strokeWidth} />
      </>
    );
  } else {
    body = <Cloud place={{ cx: 12, by: 18, s: 1 }} sw={strokeWidth} />;
  }

  return (
    <LineIcon className={className} strokeWidth={strokeWidth}>
      {body}
    </LineIcon>
  );
};
