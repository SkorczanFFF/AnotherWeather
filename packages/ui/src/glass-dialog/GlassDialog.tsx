import React, { type ReactNode, type RefObject, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { CloseIcon } from "../icons";
import { useLeaving } from "../presence";
import { useUiText } from "../text";
import { tabOutline } from "./tabOutline";
import "./GlassDialog.scss";

/** Past the panel's box, where its shadow falls: kept by the outline's clip, from the panel's top edge down. */
const SHADOW_ROOM = 64;

interface GlassDialogProps {
  /** Its name; with `heading`, also shown as its title next to a close button. */
  label: string;
  heading?: boolean;
  /** Opens over this box (the search box); otherwise under the top corner on this side. */
  anchor?: DOMRect;
  side?: "left" | "right";
  /**
   * The button above the panel that opened it: the panel grows out of it, one glass round both. While
   * `data-dialog-tab` is on the button, the app keeps it over the dialog, whose glass would blur it.
   */
  opener?: RefObject<HTMLElement | null>;
  onClose: () => void;
  /** The panel's own class (width, padding). */
  className: string;
  initialFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * A glass panel over the page: Escape, a press outside or ✕ closes it, Tab stays inside, and
 * focus goes back to what opened it. In a portal on <body>, out of the page's stacking context.
 * Rendered inside `Presence`, it leaves with motion.
 */
export const GlassDialog = ({
  label,
  heading = false,
  anchor,
  side = "right",
  opener,
  onClose,
  className,
  initialFocus,
  children,
}: GlassDialogProps): React.ReactElement => {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const ui = useUiText();
  const leaving = useLeaving(panel);
  useDialogFocus(!leaving, panel, onClose, initialFocus);
  const [tab, setTab] = useState(() => Boolean(opener?.current));

  // The outline round the opener and the panel, from both boxes: the panel's top moves up to the opener's.
  useLayoutEffect(() => {
    const button = opener?.current;
    const box = panel.current;
    if (!button || !box?.parentElement) return;
    const overlay = box.parentElement;
    const fit = () => {
      // Its layout box: a press scales it about its centre.
      const rect = button.getBoundingClientRect();
      const w = button.offsetWidth;
      const h = button.offsetHeight;
      const left = rect.left + rect.width / 2 - w / 2 - box.offsetLeft;
      const tabHeight = parseFloat(getComputedStyle(overlay).paddingTop) - (rect.top + rect.height / 2 - h / 2);
      box.style.setProperty("--tab-h", `${tabHeight}px`);
      const width = box.offsetWidth;
      const height = box.offsetHeight;
      const radius = parseFloat(getComputedStyle(box).borderBottomLeftRadius);
      // Scrolled, the panel would leave the button behind.
      const outline =
        tabHeight > h && overlay.scrollTop === 0 && tabOutline(width, height, left, left + w, tabHeight, radius);
      setTab(Boolean(outline));
      if (!outline) return;
      const m = SHADOW_ROOM;
      const around = `M${-m} ${tabHeight} H${width + m} V${height + m} H${-m} Z M0 ${tabHeight} H${width} V${height} H0 Z`;
      const edge = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><path d="${outline}" fill="none" stroke="#000" stroke-width="2"/></svg>`;
      box.style.setProperty("--tab-clip", `path(evenodd, "${around} ${outline}")`);
      box.style.setProperty("--tab-edge", `url("data:image/svg+xml,${encodeURIComponent(edge)}")`);
      box.style.setProperty("--tab-origin", `${left + w / 2}px ${h / 2}px`);
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(box);
    window.addEventListener("resize", fit);
    overlay.addEventListener("scroll", fit);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", fit);
      overlay.removeEventListener("scroll", fit);
    };
  }, [opener]);

  useLayoutEffect(() => {
    const button = opener?.current;
    if (!button || !tab) return;
    button.dataset.dialogTab = leaving ? "leaving" : "open";
    return () => {
      delete button.dataset.dialogTab;
    };
  }, [opener, tab, leaving]);

  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape closes it too (useDialogFocus)
    <div
      className={`glass-dialog${!anchor && side === "left" ? " glass-dialog--left" : ""}`}
      data-leaving={leaving || undefined}
      inert={leaving}
      // Pressed outside the panel, not on the overlay's scrollbar; a drag that ends outside (selecting text) doesn't count.
      onPointerDown={(e) => e.target === e.currentTarget && e.clientX < e.currentTarget.clientWidth && onClose()}
      // A file dropped anywhere under a dialog mustn't replace the page with itself.
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
    >
      <div
        ref={panel}
        className={`glass-dialog-panel ${className}${anchor ? " glass-dialog-panel--anchored" : ""}`}
        style={anchor && { top: anchor.top, left: anchor.left, width: anchor.width }}
        data-tab={tab || undefined}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-label={heading ? undefined : label}
        aria-labelledby={heading ? titleId : undefined}
      >
        {heading && (
          <header className="glass-dialog-header">
            <h2 id={titleId}>{label}</h2>
            <button type="button" className="glass-dialog-close" aria-label={ui.close} onClick={onClose}>
              <CloseIcon strokeWidth={1.7} />
            </button>
          </header>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
};
