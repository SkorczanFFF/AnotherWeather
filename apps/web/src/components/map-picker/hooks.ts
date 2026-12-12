import { clamp } from "@aw/weather/math";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";

const DRAWER_WIDTH_MIN = 385;
const DRAWER_WIDTH_MAX = 800;
/** Leaflet fires "loading" on every pan and zoom: only a load longer than this shows the pill, ms. */
const SLOW_TILES_MS = 250;

/** Drawer width, dragged from its inner edge (the left, unless right to left), px. */
export function useDrawerResize() {
  const [width, setWidth] = useState(DRAWER_WIDTH_MIN);

  const onResizeMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;
    const dir = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;

    const onMove = (moveEvent: MouseEvent) => {
      setWidth(clamp(startWidth + (startX - moveEvent.clientX) * dir, DRAWER_WIDTH_MIN, DRAWER_WIDTH_MAX));
    };
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  return { width, onResizeMouseDown };
}

/** Whether map tiles are loading slowly, for the loading pill; reset when the drawer closes. */
export function useSlowTileLoading(open: boolean) {
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  // Stable: react-leaflet rebinds the handlers whenever this object changes.
  const tileEvents = useMemo(
    () => ({
      loading: () => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setLoading(true), SLOW_TILES_MS);
      },
      load: () => {
        window.clearTimeout(timer.current);
        setLoading(false);
      },
    }),
    [],
  );
  useEffect(() => {
    if (open) return;
    window.clearTimeout(timer.current);
    setLoading(false);
  }, [open]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return { loading, tileEvents };
}
