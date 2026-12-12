import type React from "react";
import { type ReactNode, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { CloseIcon } from "../icons";
import { useLeaving } from "../presence";
import { useUiText } from "../text";
import "./GlassDialog.scss";

interface GlassDialogProps {
  /** Its name; with `heading`, also shown as its title next to a close button. */
  label: string;
  heading?: boolean;
  /** Opens over this box (the search box); otherwise under the top corner on this side of the line. */
  anchor?: DOMRect;
  side?: "start" | "end";
  onClose: () => void;
  /** The panel's own class (width, padding). */
  className: string;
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
  side = "end",
  onClose,
  className,
  children,
}: GlassDialogProps): React.ReactElement => {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const ui = useUiText();
  const leaving = useLeaving(panel);
  useDialogFocus(!leaving, panel, onClose);

  return createPortal(
    // biome-ignore lint/a11y/noStaticElementInteractions: Escape closes it too (useDialogFocus)
    <div
      className={`glass-dialog${!anchor && side === "start" ? " glass-dialog--start" : ""}`}
      data-leaving={leaving || undefined}
      inert={leaving}
      // Pressed outside the panel, not on the overlay's scrollbar; a drag that ends outside (selecting text) doesn't count.
      // The scrollbar is on the left right to left: the content box is measured from the overlay's own edge.
      onPointerDown={(e) => {
        const overlay = e.currentTarget;
        const x = e.clientX - overlay.getBoundingClientRect().left - overlay.clientLeft;
        if (e.target === overlay && x >= 0 && x < overlay.clientWidth) onClose();
      }}
      // A file dropped anywhere under a dialog mustn't replace the page with itself.
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => e.preventDefault()}
    >
      <div
        ref={panel}
        className={`glass-dialog-panel ${className}${anchor ? " glass-dialog-panel--anchored" : ""}`}
        style={anchor && { top: anchor.top, left: anchor.left, width: anchor.width }}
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
