/**
 * Speech to text through the browser's Web Speech API (Chrome sends the audio to Google's
 * speech service, as its own new tab's voice search does). The first use asks for the microphone.
 */

import { intlLocale, type Lang } from "@aw/weather/lang";

/** The part of SpeechRecognition used here (lib.dom has its events, not the class). */
interface Recognizer {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}

type RecognizerClass = new () => Recognizer;
const scope = window as unknown as { SpeechRecognition?: RecognizerClass; webkitSpeechRecognition?: RecognizerClass };
const Speech = scope.SpeechRecognition ?? scope.webkitSpeechRecognition;

export const canListen = Speech !== undefined;

interface ListenHandlers {
  /** The words so far; `final` once the sentence is done. */
  onText: (text: string, final: boolean) => void;
  /** A SpeechRecognitionErrorEvent code ("not-allowed", "no-speech", …), never "aborted". */
  onError: (code: string) => void;
  onEnd: () => void;
}

/** Listens for one sentence in the page's language (only where `canListen`); returns a function that stops it. */
export function listen(lang: Lang, { onText, onError, onEnd }: ListenHandlers): () => void {
  const recognizer = new (Speech as RecognizerClass)();
  // A plain language-region tag (Arabic's Latin digits off); Latin America's Spanish as Mexico's, as it was.
  recognizer.lang = new Intl.Locale(intlLocale(lang)).baseName.replace(/^es-419$/, "es-MX");
  recognizer.interimResults = true;
  recognizer.onresult = (event) => {
    const text = Array.from(event.results, (result) => result[0].transcript).join("");
    onText(text, event.results[event.results.length - 1].isFinal);
  };
  recognizer.onerror = (event) => event.error !== "aborted" && onError(event.error);
  recognizer.onend = onEnd;
  try {
    recognizer.start();
  } catch (err) {
    console.error("Voice search failed:", err);
    onError("unavailable");
    onEnd();
  }
  return () => recognizer.abort();
}
