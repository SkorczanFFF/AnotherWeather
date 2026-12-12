import { useReducedMotion } from "@aw/ui/hooks/useReducedMotion";
import { LineIcon } from "@aw/ui/icons";
import { clamp } from "@aw/weather/math";
import type React from "react";
import { useEffect, useRef } from "react";
import "./Scroller.scss";

interface ScrollerProps {
  children: React.ReactNode;
  /** On the view, the element that scrolls. */
  className?: string;
  /** Fades the edges with more beyond them. Never round glass: a mask cuts its blur. */
  fade?: boolean;
}

/** Steps an arrow takes, a share of the view. */
const PAGE = 0.8;
/** A mouse moved this far with its button down drags the row, px; less is a click. */
const DRAG_PX = 6;

/**
 * A row too wide for the page, scrolling sideways under a bar of the app's own (the system's is hidden: a phone's
 * fades away, a desktop's is grey): a thumb to drag or tap along, an arrow a page either way. No bar while it fits.
 */
export const Scroller = ({ children, className, fade = false }: ScrollerProps): React.ReactElement => {
  const root = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // A mouse drags the row as a finger does (a finger and a pen scroll it natively).
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  // Written on the element, not into state: a scroll would render the row every frame.
  useEffect(() => {
    const box = root.current;
    const el = view.current;
    if (!box || !el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      // Right to left, scrollLeft runs from 0 down.
      const at = Math.abs(el.scrollLeft);
      box.toggleAttribute("data-overflow", max > 1);
      box.toggleAttribute("data-start", at <= 1);
      box.toggleAttribute("data-end", at >= max - 1);
      box.style.setProperty("--size", String(el.clientWidth / el.scrollWidth));
      box.style.setProperty("--pos", String(max > 0 ? at / max : 0));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const resize = new ResizeObserver(update);
    resize.observe(el);
    if (el.firstElementChild) resize.observe(el.firstElementChild);
    // Content that changes (a day gone at midnight) can spill further or less without resizing either box.
    const content = new MutationObserver(update);
    content.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener("scroll", update);
      resize.disconnect();
      content.disconnect();
    };
  }, []);

  const rtl = () => view.current !== null && getComputedStyle(view.current).direction === "rtl";
  const page = (toEnd: boolean) =>
    view.current?.scrollBy({
      left: view.current.clientWidth * PAGE * (toEnd ? 1 : -1) * (rtl() ? -1 : 1),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  // The thumb centred under the pointer.
  const seek = (e: React.PointerEvent<HTMLElement>) => {
    const el = view.current;
    if (!el) return;
    const track = e.currentTarget.getBoundingClientRect();
    const size = el.clientWidth / el.scrollWidth;
    const along = (rtl() ? track.right - e.clientX : e.clientX - track.left) / track.width;
    const pos = clamp((along - size / 2) / (1 - size), 0, 1);
    el.scrollLeft = pos * (el.scrollWidth - el.clientWidth) * (rtl() ? -1 : 1);
  };

  return (
    <div ref={root} className="scroller" data-fade={fade || undefined}>
      <div
        ref={view}
        className={`scroller-view${className ? ` ${className}` : ""}`}
        onPointerDown={(e) => {
          const el = e.currentTarget;
          drag.current =
            e.pointerType === "mouse" && e.button === 0 && el.scrollWidth > el.clientWidth
              ? { x: e.clientX, left: el.scrollLeft, moved: false }
              : null;
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          // Let go outside the row before it moved: no pointerup came here.
          if (!(e.buttons & 1)) {
            drag.current = null;
            return;
          }
          const dx = e.clientX - d.x;
          if (!d.moved) {
            if (Math.abs(dx) < DRAG_PX) return;
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            root.current?.toggleAttribute("data-dragging", true);
          }
          e.currentTarget.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => {
          root.current?.toggleAttribute("data-dragging", false);
          if (!drag.current?.moved) drag.current = null;
        }}
        onPointerCancel={() => {
          root.current?.toggleAttribute("data-dragging", false);
          drag.current = null;
        }}
        // A drag ends in a click (on the row: the pointer was captured), never on a day it let go over.
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
          drag.current = null;
        }}
      >
        {children}
      </div>
      {/* The pointer's way; a keyboard scrolls the view itself, or moves through what is in it. */}
      <div className="scroller-bar" aria-hidden="true">
        <button type="button" tabIndex={-1} className="scroller-arrow is-start" onClick={() => page(false)}>
          <LineIcon strokeWidth={2}>
            <path d="M14.5 6 8.5 12l6 6" />
          </LineIcon>
        </button>
        <span
          className="scroller-track"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            root.current?.toggleAttribute("data-dragging", true);
            seek(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e);
          }}
          onLostPointerCapture={() => root.current?.toggleAttribute("data-dragging", false)}
        >
          <span className="scroller-thumb" />
        </span>
        <button type="button" tabIndex={-1} className="scroller-arrow is-end" onClick={() => page(true)}>
          <LineIcon strokeWidth={2}>
            <path d="m9.5 6 6 6-6 6" />
          </LineIcon>
        </button>
      </div>
    </div>
  );
};
