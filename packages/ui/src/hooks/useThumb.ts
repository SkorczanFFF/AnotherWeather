import { type RefObject, useLayoutEffect } from "react";

/**
 * Measures `box`'s child matching `chosen` into --thumb-x/y/w/h on `box` (the `thumb` mixin), again when `value`
 * changes or a size does. The mark only slides once it has been placed, so it doesn't fly in from the corner.
 */
export function useThumb(box: RefObject<HTMLElement | null>, chosen: string, value: unknown): void {
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let frame = 0;
    const place = () => {
      const on = el.querySelector<HTMLElement>(chosen);
      if (!on) return;
      el.style.setProperty("--thumb-x", `${on.offsetLeft}px`);
      el.style.setProperty("--thumb-y", `${on.offsetTop}px`);
      el.style.setProperty("--thumb-w", `${on.offsetWidth}px`);
      el.style.setProperty("--thumb-h", `${on.offsetHeight}px`);
      if (!el.hasAttribute("data-thumb")) frame = requestAnimationFrame(() => el.setAttribute("data-thumb", ""));
    };
    place();
    const observer = new ResizeObserver(place);
    // The box too: spread out, its options move as it resizes without resizing themselves.
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [box, chosen, value]);
}
