import type React from "react";
import { useEffect, useRef } from "react";
import "./Ticker.scss";

// The hour–minute separator: "8:30", "20.30" (Finnish), "8:30 PM".
const CLOCK_SEPARATOR = /(?<=\d)[:.](?=\d\d)/;
// What is read left to right in every script, its characters rising one by one (in a right-to-left line each would be
// laid out backwards): a reading isolated as such (LRI … PDI: "−3°C"), or a run of numbers and Latin words ("14:05",
// "45%", "Open-Meteo", "2:05 PM"; Arabic marks its % with LRMs). Then a word in another script, which changes whole
// (split, Arabic would lose its joins and Thai or Hindi their marks); any other character.
const PIECES =
  /\u2066([^\u2069]*)\u2069|(−?[\p{Script=Latin}\d](?:[\p{Script=Latin}\p{M}\d:.,'’\- °%\u200e]*[\p{Script=Latin}\d°%])?)|[\p{L}\p{M}]+|./gsu;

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
  const cell = (piece: string, at: number) => (
    <span
      // A changed piece is a new element, so it comes in.
      key={`${at}:${piece}`}
      ref={at === separator ? pulse : undefined}
      className={at === separator ? "ticker-char ticker-pulse" : "ticker-char"}
    >
      {piece}
    </span>
  );

  return (
    <span ref={root} className="ticker">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text.matchAll(PIECES)].map(({ 0: piece, 1: isolated, 2: run, index: at }) => {
          const ltr = isolated ?? run;
          if (ltr === undefined) return cell(piece, at);
          const start = isolated === undefined ? at : at + 1;
          return (
            <span key={at} dir="ltr">
              {[...ltr].map((char, i) => cell(char, start + i))}
            </span>
          );
        })}
      </span>
    </span>
  );
};
