import type React from "react";
import { useId, useRef } from "react";
import { useThumb } from "../hooks/useThumb";
import "./SettingsTabs.scss";

/**
 * A dialog's tabs over their panels: arrows, Home and End move between the tabs and open each (the WAI-ARIA tabs
 * pattern). Every panel stays laid out, hidden ones inert, so the dialog keeps the tallest one's height; one that
 * `scrolls` takes the others' instead.
 */
export function SettingsTabs<T extends string>({
  tabs,
  label,
  value,
  onChange,
}: {
  tabs: Record<T, { label: string; panel: React.ReactNode; scrolls?: boolean }>;
  /** The tab list's name. */
  label: string;
  value: T;
  onChange: (tab: T) => void;
}): React.ReactElement {
  const id = useId();
  const names = Object.keys(tabs) as T[];
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);
  useThumb(list, '[aria-selected="true"]', value);
  const onKey = (e: React.KeyboardEvent) => {
    const at = names.indexOf(value);
    // Right to left, the next tab is on the left.
    const step = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const to = { ArrowRight: at + step, ArrowLeft: at - step, Home: 0, End: names.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + names.length) % names.length;
    onChange(names[next]);
    buttons.current[next]?.focus();
  };
  return (
    <>
      <div ref={list} className="settings-tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
        {names.map((name, i) => (
          <button
            key={name}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-${name}`}
            aria-selected={value === name}
            aria-controls={`${id}-${name}-panel`}
            tabIndex={value === name ? 0 : -1}
            onClick={() => onChange(name)}
          >
            {tabs[name].label}
          </button>
        ))}
      </div>

      <div className="settings-panels" style={{ "--tab": names.indexOf(value) } as React.CSSProperties}>
        {names.map((name, i) => (
          <section
            key={name}
            id={`${id}-${name}-panel`}
            role="tabpanel"
            aria-labelledby={`${id}-${name}`}
            className="settings-group"
            inert={value !== name}
            data-scrolls={tabs[name].scrolls || undefined}
            style={{ "--i": i } as React.CSSProperties}
          >
            {tabs[name].panel}
          </section>
        ))}
      </div>
    </>
  );
}
