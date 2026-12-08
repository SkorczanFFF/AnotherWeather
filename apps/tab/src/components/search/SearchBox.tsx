import React, { useEffect, useRef, useState } from "react";
import { searchWeb } from "../../platform/search";
import { SearchIcon } from "../icons";
import "./SearchBox.scss";

/** The page's search box: the browser's default search engine, in the current tab. */
export const SearchBox = (): React.ReactElement => {
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");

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
      if (document.querySelector('[aria-modal="true"]')) return;
      input.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = text.trim();
    if (query) searchWeb(query);
  };

  return (
    <form className="search" role="search" onSubmit={onSubmit}>
      <SearchIcon />
      <input
        ref={input}
        type="search"
        name="q"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search the web"
        aria-label="Search the web"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
      />
    </form>
  );
};
