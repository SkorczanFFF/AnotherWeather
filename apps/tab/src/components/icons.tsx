import { type CodeInfo, codeInfo, type Intensity } from "@yaw/scene/weather/codes";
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

export const SearchIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.8}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </LineIcon>
);

export const MicIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.7}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
  </LineIcon>
);

/** Lens: a viewfinder round a lens. */
export const LensIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.7}>
    <path d="M4 9V7.5A3.5 3.5 0 0 1 7.5 4H9M15 4h1.5A3.5 3.5 0 0 1 20 7.5V9M20 15v1.5a3.5 3.5 0 0 1-3.5 3.5H15M9 20H7.5A3.5 3.5 0 0 1 4 16.5V15" />
    <circle cx="12" cy="12" r="3.2" />
  </LineIcon>
);

/** AI Mode's spark. */
export const SparkIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.6}>
    <path d="M12 3.5c.6 4.6 3.3 7.4 8 8-4.7.6-7.4 3.4-8 8-.6-4.6-3.3-7.4-8-8 4.7-.6 7.4-3.4 8-8Z" />
  </LineIcon>
);

/** The launcher's nine dots. */
export const AppsIcon = (): React.ReactElement => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    {[5, 12, 19].flatMap((y) => [5, 12, 19].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />))}
  </svg>
);

export const AccountIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.6}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="10" r="3.2" />
    <path d="M6.3 18.2a7.2 7.2 0 0 1 11.4 0" />
  </LineIcon>
);

/** Chrome's own settings gear (Material "settings", filled), so the button reads at a glance. */
export const SettingsIcon = (): React.ReactElement => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94L14.4 2.81c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41L9.25 5.35c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58ZM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6Z"
    />
  </svg>
);

export const FolderIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.7}>
    <path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.2l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5v7.8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z" />
  </LineIcon>
);

export const ChevronIcon = ({ className }: { className?: string }): React.ReactElement => (
  <LineIcon strokeWidth={1.8} className={className}>
    <path d="m9.5 6 6 6-6 6" />
  </LineIcon>
);

/** The bookmarks bar's overflow, as Chrome's ». */
export const ChevronsIcon = (): React.ReactElement => (
  <LineIcon strokeWidth={1.8}>
    <path d="m6 7 5 5-5 5M13 7l5 5-5 5" />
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

// ---------------------------------------------------------------------------
// Weather icons: one line-art set for every WMO code Open-Meteo returns.

/** Cloud outline, flat base at y = 18, spanning x 3–21. */
export const CLOUD_PATH = "M7 18a4 4 0 1 1 0-8 5 5 0 0 1 9.7 1A4 4 0 1 1 17 18H7Z";
/** Crescent moon, roughly centred on (12, 12). */
const MOON = "M21 13.5A8.5 8.5 0 1 1 10.5 3a6.5 6.5 0 0 0 10.5 10.5Z";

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
    d={MOON}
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
  /** Sun, moon and lightning in the warm accent; the rest in `currentColor`. */
  tinted?: boolean;
}

/**
 * Line-art icon for a WMO weather code, coloured by `currentColor`. Covers
 * every code Open-Meteo returns: sky state (0–3, sun/moon by day/night),
 * fog and rime fog, drizzle, rain, freezing drizzle/rain, snow, snow grains,
 * rain/snow showers (sun or moon behind the cloud), thunderstorms with and
 * without hail; drop count follows the intensity. Anything else is a cloud.
 */
export const WeatherIcon = ({
  code,
  isDay = true,
  className,
  tinted = false,
}: WeatherIconProps): React.ReactElement => {
  const strokeWidth = 1.5;
  const maskId = `wi${useId()}`;
  const warm = tinted ? { stroke: "var(--accent-warm)" } : undefined;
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
      <g mask={`url(#${maskId})`} style={tintBehind ? warm : undefined}>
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
    body = <g style={warm}>{celestial(12, 12, 4.5)}</g>;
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
