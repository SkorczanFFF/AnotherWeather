import { Presence } from "@yaw/ui/presence";
import { useLang } from "@yaw/ui/text";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import type { TabText } from "../../locales/en";
import { aiModeUrl } from "../../platform/google";
import { searchWeb } from "../../platform/search";
import { canListen, listen } from "../../platform/voice";
import { useText } from "../../text";
import { LensIcon, MicIcon, SearchIcon, SparkIcon } from "../icons";
import { LensDialog } from "./LensDialog";
import "./SearchBox.scss";

/** What a failed voice search says, by SpeechRecognitionErrorEvent code. */
const voiceProblem = (code: string, t: TabText["search"]): string => {
  if (code === "not-allowed" || code === "service-not-allowed") return t.micBlocked;
  if (code === "no-speech") return t.noSpeech;
  if (code === "audio-capture") return t.noMic;
  return t.voiceUnavailable;
};

/**
 * The page's search box, as on Chrome's new tab: the browser's default search engine in the
 * current tab, voice search, Google Lens and Google's AI Mode.
 */
export const SearchBox = (): React.ReactElement => {
  const lang = useLang();
  const t = useText().search;
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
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
      // Fields keep their keys, and nothing reaches the page under an open dialog (settings).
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

  // Lens sits over the box where it was: a resize that moves the box closes it.
  useEffect(() => {
    if (!lensAnchor) return;
    const close = () => setLensAnchor(null);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, [lensAnchor]);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = text.trim();
    if (query) searchWeb(query);
  };

  const voice = () => {
    if (stopListening.current) {
      stopListening.current();
      return;
    }
    setStatus("listening");
    // A start that fails ends at once, inside listen(): then there is nothing to stop.
    let ended = false;
    const stop = listen(lang, {
      onText: (said, final) => {
        setText(said);
        if (final && said.trim()) searchWeb(said.trim());
      },
      onError: setStatus,
      onEnd: () => {
        ended = true;
        stopListening.current = null;
        setStatus((shown) => (shown === "listening" ? null : shown));
      },
    });
    if (!ended) stopListening.current = stop;
  };
  const listening = status === "listening";

  return (
    <>
      <form ref={form} className="search" role="search" onSubmit={onSubmit}>
        <SearchIcon />
        <input
          ref={input}
          type="search"
          name="q"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (!listening) setStatus(null);
          }}
          placeholder={listening ? t.listening : status ? voiceProblem(status, t) : t.placeholder}
          aria-label={t.placeholder}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
        />
        {canListen && (
          <button type="button" className="search-tool" aria-label={t.voice} aria-pressed={listening} onClick={voice}>
            <MicIcon />
          </button>
        )}
        <button
          type="button"
          className="search-tool"
          aria-label={t.image}
          aria-haspopup="dialog"
          aria-expanded={lensAnchor !== null}
          onClick={() => form.current && setLensAnchor(form.current.getBoundingClientRect())}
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
      </form>
      <Presence>{lensAnchor && <LensDialog anchor={lensAnchor} onClose={() => setLensAnchor(null)} />}</Presence>
    </>
  );
};
