import type React from "react";
import { useId } from "react";
import "./Controls.scss";

/** One of a few, as native radios: the arrow keys move between them. */
export function Choice<T extends string>({
  label,
  hint,
  value,
  labels,
  onChange,
  wide = false,
}: {
  label: string;
  hint?: string;
  value: T;
  labels: Record<T, string>;
  onChange: (value: T) => void;
  /** Label above, options across the panel. */
  wide?: boolean;
}): React.ReactElement {
  const name = useId();
  return (
    <div className={`control-row${wide ? " control-row--wide" : ""}`}>
      <span className="control-label" id={`${name}-label`}>
        {label}
        {hint && <span className="control-hint">{hint}</span>}
      </span>
      <div className="control-segments" role="radiogroup" aria-labelledby={`${name}-label`}>
        {(Object.keys(labels) as T[]).map((option) => (
          <label key={option}>
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <span>{labels[option]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): React.ReactElement {
  return (
    <label className="control-row">
      <span className="control-label">
        {label}
        {hint && <span className="control-hint">{hint}</span>}
      </span>
      <input
        className="control-switch"
        type="checkbox"
        // biome-ignore lint/a11y/useAriaPropsForRole: a native checkbox carries its own checked state
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
