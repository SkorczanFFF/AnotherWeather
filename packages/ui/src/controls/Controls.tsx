import type React from "react";
import { useId, useRef } from "react";
import { useThumb } from "../hooks/useThumb";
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
  const segments = useRef<HTMLDivElement>(null);
  useThumb(segments, "label:has(:checked)", value);
  return (
    <div className={`control-row${wide ? " control-row--wide" : ""}`}>
      <span className="control-label" id={`${name}-label`}>
        {label}
        {hint && <span className="control-hint">{hint}</span>}
      </span>
      <div ref={segments} className="control-segments" role="radiogroup" aria-labelledby={`${name}-label`}>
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

/** One colour of a few, as native radios shown as swatches, each named for screen readers and on hover. */
export function Swatches<T extends string>({
  label,
  value,
  colors,
  labels,
  onChange,
}: {
  label: string;
  value: T;
  /** CSS colours. */
  colors: Record<T, string>;
  labels: Record<T, string>;
  onChange: (value: T) => void;
}): React.ReactElement {
  const name = useId();
  const swatches = useRef<HTMLDivElement>(null);
  useThumb(swatches, "label:has(:checked)", value);
  return (
    <div className="control-row">
      <span className="control-label" id={`${name}-label`}>
        {label}
      </span>
      <div ref={swatches} className="control-swatches" role="radiogroup" aria-labelledby={`${name}-label`}>
        {(Object.keys(labels) as T[]).map((option) => (
          <label key={option} title={labels[option]}>
            <input
              type="radio"
              name={name}
              aria-label={labels[option]}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span style={{ background: colors[option] }} />
          </label>
        ))}
      </div>
    </div>
  );
}

/** In a select's `order`: an option, or options under a heading (one may be under two). */
export type SelectItem<T extends string> = T | { group: string; options: readonly T[] };

/** One of many, as a native select. */
export function Select<T extends string>({
  label,
  hint,
  value,
  labels,
  order = Object.keys(labels) as T[],
  onChange,
}: {
  label: string;
  hint?: string;
  value: T;
  labels: Record<T, string>;
  /** The options as listed: the labels' order unless given. */
  order?: readonly SelectItem<T>[];
  onChange: (value: T) => void;
}): React.ReactElement {
  const id = useId();
  const option = (value: T) => (
    <option key={value} value={value}>
      {labels[value]}
    </option>
  );
  return (
    <div className="control-row">
      <label className="control-label" htmlFor={id}>
        {label}
        {hint && <span className="control-hint">{hint}</span>}
      </label>
      <select id={id} className="control-select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {order.map((item) =>
          typeof item === "string" ? (
            option(item)
          ) : (
            <optgroup key={item.group} label={item.group}>
              {item.options.map(option)}
            </optgroup>
          ),
        )}
      </select>
    </div>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  /** Kept in its place where another setting leaves it nothing to do. */
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}): React.ReactElement {
  return (
    <label className="control-row" aria-disabled={disabled || undefined}>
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
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
