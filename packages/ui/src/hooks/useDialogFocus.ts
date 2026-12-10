import { type RefObject, useEffect, useRef } from "react";

// Disabled controls can't take focus: as the first or last stop they would break the Tab trap.
const FOCUSABLE =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Tab stops a radio group has one of: its checked radio, else its first enabled one. */
const isRadioStop = (radio: HTMLInputElement): boolean => {
  const scope: ParentNode = radio.form ?? (radio.getRootNode() as ParentNode);
  const group = [
    ...scope.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(radio.name)}"]`),
  ].filter((r) => r.form === radio.form && !r.disabled);
  return radio.checked || (!group.some((r) => r.checked) && group[0] === radio);
};

/** What Tab reaches: nothing inert (a hidden tab's panel), out of the order or a radio its group skips. */
const focusables = (panel: HTMLElement): HTMLElement[] =>
  [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) =>
      !el.closest("[inert]") &&
      el.tabIndex >= 0 &&
      !(el instanceof HTMLInputElement && el.type === "radio" && el.name && !isRadioStop(el)),
  );

/** Open dialogs, newest last: only the top one handles Tab and Escape. */
const openDialogs: HTMLElement[] = [];

/**
 * Keyboard behaviour of a modal panel while `open`: focus moves to
 * `initialFocus` (else the first focusable element, else the panel), Tab cycles inside the
 * panel, Escape calls `onClose`, and closing gives focus back to whatever had
 * it before.
 */
export function useDialogFocus(
  open: boolean,
  panelRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  initialFocus?: RefObject<HTMLElement | null>,
): void {
  const trigger = useRef<HTMLElement | null>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    trigger.current = document.activeElement as HTMLElement | null;
    openDialogs.push(panel);
    const frame = requestAnimationFrame(() => (initialFocus?.current ?? focusables(panel)[0] ?? panel).focus());

    const onKey = (e: KeyboardEvent) => {
      if (openDialogs[openDialogs.length - 1] !== panel) return;
      // A select's open list drawn in the page (base-select) has its keys: Escape closes the list, not the dialog.
      if (e.target instanceof HTMLOptionElement) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
        return;
      }
      if (e.key !== "Tab") return;
      const focusable = focusables(panel);
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      openDialogs.splice(openDialogs.indexOf(panel), 1);
      trigger.current?.focus();
      trigger.current = null;
    };
  }, [open, panelRef, initialFocus]);
}
