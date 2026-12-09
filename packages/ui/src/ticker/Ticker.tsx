import type React from "react";
import { useEffect, useRef } from "react";
import "./Ticker.scss";

// The hour–minute separator: "8:30", "20.30" (Finnish), "8:30 PM".
const CLOCK_SEPARATOR = /(?<=\d)[:.](?=\d\d)/;

/**
 * Text whose changed characters rise into place: a clock turning over, a temperature, the update time.
 * With `clock` its hour–minute separator lights up once a second, on the computer's seconds.
 */
export const Ticker = ({ text, clock = false }: { text: string; clock?: boolean }): React.ReactElement => {
  const root = useRef<HTMLSpanElement>(null);
  const pulse = useRef<HTMLSpanElement>(null);
  // What is there on the first showing stays put; only what changes after it moves.
  useEffect(() => {
    root.current?.setAttribute("data-live", "");
  }, []);
  // The separator's pulse is set to the computer's seconds after every render (at least each minute).
  useEffect(() => {
    for (const a of pulse.current?.getAnimations() ?? []) {
      if (a instanceof CSSAnimation) a.currentTime = Date.now() % 1000;
    }
  });
  const separator = clock ? text.search(CLOCK_SEPARATOR) : -1;

  return (
    <span ref={root} className="ticker">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((char, i) => (
          <span
            // A changed character is a new element, so it comes in.
            key={`${i}:${char}`}
            ref={i === separator ? pulse : undefined}
            className={i === separator ? "ticker-char ticker-pulse" : "ticker-char"}
          >
            {char}
          </span>
        ))}
      </span>
    </span>
  );
};
