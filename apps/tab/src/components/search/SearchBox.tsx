import { SearchIcon } from "@aw/ui/icons";
import { Presence, useLeaving } from "@aw/ui/presence";
import { useLang } from "@aw/ui/text";
import type React from "react";
import { useEffect, useId, useRef, useState } from "react";
import type { TabText } from "../../locales/en";
import { aiModeUrl } from "../../platform/google";
import { canOpenEngineSettings, googleByDefault, openEngineSettings, searchWeb } from "../../platform/search";
import { allowSuggest, canSuggest, enginesFor, isSuggestEngine, keepOnly } from "../../platform/suggest";
import { SUGGEST_ENGINES, type SuggestEngine } from "../../platform/suggestEngines";
import { canListen, listen } from "../../platform/voice";
import { useText } from "../../text";
import { LensIcon, MicIcon, SparkIcon } from "../icons";
import { LensDialog } from "./LensDialog";
import { useSuggestions } from "./useSuggestions";
import "./SearchBox.scss";

/** What a failed voice search says, by SpeechRecognitionErrorEvent code. */
const voiceProblem = (code: string, t: TabText["search"]): string => {
  if (code === "not-allowed" || code === "service-not-allowed") return t.micBlocked;
  if (code === "no-speech") return t.noSpeech;
  if (code === "audio-capture") return t.noMic;
  return t.voiceUnavailable;
};

/**
 * Under the bar, inside Presence: it unfolds as it comes and folds away as it goes, handing the focus back to
 * `field`. Once its rows have risen in (`data-settled`), rows added later just show.
 */
const Unfold = ({
  field,
  ...props
}: Omit<React.ComponentProps<"div">, "ref"> & { field: React.RefObject<HTMLInputElement | null> }) => {
  const box = useRef<HTMLDivElement>(null);
  const leaving = useLeaving(box);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (leaving && box.current?.contains(document.activeElement)) field.current?.focus();
  }, [leaving, field]);
  return (
    <div
      {...props}
      ref={box}
      data-leaving={leaving || undefined}
      data-settled={settled || undefined}
      inert={leaving}
      // The last row rises in last.
      onAnimationEnd={(e) => e.target === e.currentTarget.lastElementChild && setSettled(true)}
    />
  );
};

/** The suggestion with what was typed plain and the rest bold, as Chrome shows it. */
const completed = (suggestion: string, typed: string): React.ReactNode => {
  const start = typed.trim();
  return suggestion.toLowerCase().startsWith(start.toLowerCase()) ? (
    <>
      {suggestion.slice(0, start.length)}
      <b>{suggestion.slice(start.length)}</b>
    </>
  ) : (
    suggestion
  );
};

/**
 * The page's search box, as on Chrome's new tab: the browser's default search engine in the
 * current tab, suggestions as you type, voice search, and Google Lens and Google's AI Mode unless the browser's engine is
 * another.
 */
export const SearchBox = ({
  suggest,
  region,
  onSuggestChange,
}: {
  /** Where suggestions come from; null until the user takes or turns down the box's offer; none until read (or in the
   * page's fallback). */
  suggest?: SuggestEngine | "off" | null;
  /** The country whose engines Chrome offers: the box offers the same. */
  region?: string;
  onSuggestChange?: (suggest: SuggestEngine | "off") => void;
}): React.ReactElement => {
  const lang = useLang();
  const t = useText().search;
  /** Lens opens over the bar, whatever is open under it. */
  const bar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [text, setText] = useState("");
  /** What was typed: the suggestions are for it, and Escape brings it back after ↑ or ↓ put one in the box. */
  const [typed, setTyped] = useState("");
  /** The suggestion ↑ and ↓ are on, −1 for none. */
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  /** Escape put the list away until the next key. */
  const [dismissed, setDismissed] = useState(false);
  /** The browser's dialog was closed without a yes: the offer waits for another tab, the setting stays. */
  const [offerClosed, setOfferClosed] = useState(false);
  /** The box holds a voice search's words: none of it is asked about until it is emptied or its text replaced. */
  const [voiced, setVoiced] = useState(false);
  /** The coming change is typed over all of the box's text (beforeinput: the selection before it). */
  const replacing = useRef(false);
  /** A voice search has put words in the box: undo or redo may bring them back. */
  const heard = useRef(false);
  /** Replaces the placeholder: "listening", or the code of a voice search that failed. */
  const [status, setStatus] = useState<string | null>(null);
  const stopListening = useRef<(() => void) | null>(null);
  const [lensAnchor, setLensAnchor] = useState<DOMRect | null>(null);

  // Chrome keeps a new tab's focus in the address bar; once the page has it, typing
  // anywhere but another field goes into the box (the key lands in the field it focuses).
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      // "Process": the first key of an IME composition.
      if (event.key.length !== 1 && event.key !== "Process") return;
      const active = document.activeElement as HTMLElement | null;
      // Fields keep their keys.
      if (active?.isContentEditable || active?.matches("input, textarea, select")) return;
      // Space presses a focused button or link (on keyup, so focus must stay on it).
      if (event.key === " " && active?.matches("button, a[href], [role=button], summary")) return;
      // A dialog on its way out (inert) no longer holds the keys.
      if (document.querySelector('[aria-modal="true"]:not([inert] *)')) return;
      input.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => stopListening.current?.(), []);

  useEffect(() => {
    const box = input.current;
    if (!box) return;
    const onBeforeInput = () => {
      replacing.current = box.value !== "" && box.selectionStart === 0 && box.selectionEnd === box.value.length;
    };
    box.addEventListener("beforeinput", onBeforeInput);
    return () => box.removeEventListener("beforeinput", onBeforeInput);
  }, []);

  // Lens sits over the box where it was: a resize that moves the box closes it.
  useEffect(() => {
    if (!lensAnchor) return;
    const close = () => setLensAnchor(null);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [lensAnchor]);

  // Every tab, on every computer, follows a choice made anywhere by giving the other engines' permissions back.
  useEffect(() => {
    if (suggest == null) return;
    keepOnly(isSuggestEngine(suggest) ? suggest : null).catch((err) =>
      console.error("Permissions not given back:", err),
    );
  }, [suggest]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = text.trim();
    if (query) searchWeb(query);
  };

  const typeIn = (value: string, spoken = false, history = false) => {
    // Only typed text is asked about: a voice search's words stay with the browser, a key more or less included, until
    // the box is emptied or its text replaced.
    const replaced = replacing.current;
    replacing.current = false;
    const fromVoice = value.trim() !== "" && (spoken || (history ? heard.current : voiced && !replaced));
    if (spoken && fromVoice) heard.current = true;
    setVoiced(fromVoice);
    setText(value);
    setTyped(fromVoice ? "" : value);
    setActive(-1);
    setDismissed(false);
  };

  const voice = () => {
    if (stopListening.current) {
      stopListening.current();
      return;
    }
    // What the box shows, a row ↑ or ↓ chose too, stays if nothing is heard.
    const empty = text.trim() === "";
    setActive(-1);
    if (!voiced) setTyped(text);
    setStatus("listening");
    // A start that fails ends at once, inside listen(): then there is nothing to stop.
    let ended = false;
    // A result already on its way when typing stopped it would overwrite the typing (and search, were it final).
    let stopped = false;
    const stop = listen(lang, {
      onText: (said, final) => {
        if (stopped) return;
        typeIn(said, true);
        if (final && said.trim()) searchWeb(said.trim());
      },
      onError: (code) => {
        // Into an empty box: words heard before the failure would hide its message (the placeholder).
        if (empty) typeIn("");
        setStatus(code);
      },
      onEnd: () => {
        ended = true;
        stopListening.current = null;
        setStatus((shown) => (shown === "listening" ? null : shown));
      },
    });
    if (!ended)
      stopListening.current = () => {
        stopped = true;
        stop();
      };
  };
  const listening = status === "listening";

  const asking = focused && !dismissed && !listening && typed.trim() !== "";
  const engine = isSuggestEngine(suggest) ? suggest : null;
  // Lens and AI Mode always go to Google: hidden beside another engine, the one the suggestions' choice names or, with
  // none named, the browser's own default.
  const googleTools = engine === null ? googleByDefault : engine === "google";
  const { allowed, suggestions: shown } = useSuggestions(asking ? typed : "", engine, lang);
  // A new list while ↑ or ↓ had put a row in the box: back to what was typed, rather than point at another row.
  const [listed, setListed] = useState(shown);
  if (listed !== shown) {
    setListed(shown);
    if (active >= 0) {
      setActive(-1);
      setText(typed);
    }
  }
  // Offered once: before the user has chosen, or again (that one first) for a chosen engine whose permission is gone.
  // Chrome doesn't tell which engine is its default, so the user picks it from the ones Chrome offers.
  const offer =
    canSuggest && asking && !offerClosed && (suggest === null || (engine !== null && allowed === false))
      ? [...new Set([...(engine ? [engine] : []), ...enginesFor(region)])]
      : null;

  const step = (by: number) => {
    // −1 is the typed text, between the last suggestion and the first.
    const next = ((active + 1 + by + shown.length + 1) % (shown.length + 1)) - 1;
    setActive(next);
    setText(next < 0 ? typed : shown[next]);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    // An IME's keys while it composes are its own.
    if (event.nativeEvent.isComposing) return;
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && shown.length > 0) {
      event.preventDefault();
      step(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Escape" && (shown.length > 0 || offer)) {
      // Not the search field's own Escape, which would clear it.
      event.preventDefault();
      if (active >= 0) {
        setActive(-1);
        setText(typed);
      } else setDismissed(true);
    }
  };

  const takeOffer = (engine: SuggestEngine) => {
    allowSuggest(engine).then(
      (granted) => (granted ? onSuggestChange?.(engine) : setOfferClosed(true)),
      (err) => console.error("Suggestions not allowed:", err),
    );
    input.current?.focus();
  };

  return (
    <>
      <div className="search-place">
        <form
          className="search"
          role="search"
          onSubmit={onSubmit}
          // A press anywhere in the card but the field keeps the focus in it: a blur would close the card under the click.
          onMouseDown={(e) => e.target !== input.current && e.preventDefault()}
          onFocus={() => setFocused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
        >
          <div ref={bar} className="search-bar">
            <SearchIcon />
            <input
              ref={input}
              type="search"
              name="q"
              value={text}
              onChange={(e) => {
                // Undo or redo may bring back a voice search's words.
                typeIn(e.target.value, false, (e.nativeEvent as InputEvent).inputType?.startsWith("history"));
                // Typing takes the box back from a voice search still listening.
                if (listening) stopListening.current?.();
                else setStatus(null);
              }}
              onKeyDown={onKeyDown}
              placeholder={listening ? t.listening : status ? voiceProblem(status, t) : t.placeholder}
              aria-label={t.placeholder}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={shown.length > 0}
              aria-controls={shown.length > 0 ? listId : undefined}
              aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
            />
            {canListen && (
              <button
                type="button"
                className="search-tool"
                aria-label={t.voice}
                aria-pressed={listening}
                onClick={voice}
              >
                <MicIcon />
              </button>
            )}
            {googleTools && (
              <>
                <button
                  type="button"
                  className="search-tool"
                  aria-label={t.image}
                  aria-haspopup="dialog"
                  aria-expanded={lensAnchor !== null}
                  onClick={() => bar.current && setLensAnchor(bar.current.getBoundingClientRect())}
                >
                  <LensIcon />
                </button>
                {/* Named for the phone layout, where only the spark shows. */}
                <button
                  type="button"
                  className="search-ai"
                  aria-label={t.aiMode}
                  onClick={() => window.location.assign(aiModeUrl(text.trim()))}
                >
                  <SparkIcon />
                  <span>{t.aiMode}</span>
                </button>
              </>
            )}
          </div>
          <Presence>
            {shown.length > 0 && (
              <Unfold
                field={input}
                id={listId}
                className="search-suggestions"
                role="listbox"
                aria-label={t.suggestions}
              >
                {shown.map((suggestion, i) => (
                  // biome-ignore lint/a11y/useKeyWithClickEvents: the keys are the box's (↑, ↓, Enter), as in a combobox
                  <div
                    // By place: a new list while typing keeps its rows and changes their words.
                    key={i}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    // Never focused: the box keeps the focus, and points at the option (aria-activedescendant).
                    tabIndex={-1}
                    onClick={() => {
                      setText(suggestion);
                      searchWeb(suggestion);
                    }}
                  >
                    <SearchIcon />
                    <span>{completed(suggestion, typed)}</span>
                  </div>
                ))}
              </Unfold>
            )}
          </Presence>
          <Presence>
            {offer && (
              <Unfold field={input} className="search-offer">
                <p className="search-offer-ask">{t.suggestAsk}</p>
                {offer.map((engine) => (
                  <button key={engine} type="button" className="search-offer-take" onClick={() => takeOffer(engine)}>
                    {SUGGEST_ENGINES[engine].name}
                  </button>
                ))}
                <button
                  type="button"
                  className="search-offer-quiet"
                  onClick={() => {
                    onSuggestChange?.("off");
                    input.current?.focus();
                  }}
                >
                  {t.suggestDecline}
                </button>
                {canOpenEngineSettings && (
                  <button
                    type="button"
                    className="search-offer-quiet search-offer-settings"
                    onClick={openEngineSettings}
                  >
                    {t.engineSettings}
                  </button>
                )}
              </Unfold>
            )}
          </Presence>
        </form>
      </div>
      <Presence>{lensAnchor && <LensDialog anchor={lensAnchor} onClose={() => setLensAnchor(null)} />}</Presence>
    </>
  );
};
