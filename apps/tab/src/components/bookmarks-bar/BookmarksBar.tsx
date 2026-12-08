import { GlassDialog } from "@yaw/ui/glass-dialog";
import type React from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  type BookmarkBar,
  type BookmarkNode,
  faviconUrl,
  openOutsideWeb,
  readBar,
  subscribeBookmarks,
} from "../../platform/bookmarks";
import { useText } from "../../text";
import { ChevronIcon, ChevronsIcon, FolderIcon } from "../icons";
import "./BookmarksBar.scss";

const MENU_WIDTH = 280;

// Bookmarklets can't run on an extension page (its CSP).
const usable = (nodes: BookmarkNode[] = []) => nodes.filter((node) => !node.url?.startsWith("javascript:"));

// Chrome allows empty titles: a link falls back to its address, a folder to a name of ours.
const label = (node: BookmarkNode, untitled: string) => node.title || (node.url ?? untitled);

function useBookmarkBar(): BookmarkBar | null {
  const [bar, setBar] = useState<BookmarkBar | null>(null);
  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const load = () => {
      readBar().then(
        (read) => !cancelled && setBar(read),
        (err) => console.error("Bookmarks unreadable:", err),
      );
    };
    // An import or a sync fires an event per bookmark: one read after the burst.
    const reload = () => {
      clearTimeout(timer);
      timer = window.setTimeout(load, 100);
    };
    load();
    const unsubscribe = subscribeBookmarks(reload);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);
  return bar;
}

// A middle or modified click opens a background tab, as on any link.
const follow = (url: string) => (e: React.MouseEvent) => {
  if (e.button > 1) return;
  if (openOutsideWeb(url, e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey)) e.preventDefault();
};

const Favicon = ({ url }: { url: string }): React.ReactElement | null => {
  const src = faviconUrl(url);
  return src ? <img src={src} alt="" width={16} height={16} /> : null;
};

interface Menu {
  folder: BookmarkNode;
  at: DOMRect;
}

/** The bookmarks bar Chrome shows only on its own new tab, along the top of this one. */
export const BookmarksBar = (): React.ReactElement | null => {
  const t = useText().bookmarks;
  const bar = useBookmarkBar();
  const items = useMemo(() => usable(bar?.items), [bar]);
  const list = useRef<HTMLUListElement>(null);
  const moreButton = useRef<HTMLButtonElement>(null);
  const [fit, setFit] = useState(Number.POSITIVE_INFINITY);
  const [menu, setMenu] = useState<Menu | null>(null);

  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    // Items past the edge stay laid out (hidden), so their widths still count.
    const measure = () => {
      const li = [...ul.children] as HTMLElement[];
      const end = (el: HTMLElement) => el.offsetLeft + el.offsetWidth;
      // » narrows the list: it goes once everything fits in the room it would give back.
      const room = ul.clientWidth + (moreButton.current ? end(moreButton.current) - end(ul) : 0);
      const last = li.at(-1);
      setFit(!last || end(last) <= room ? li.length : li.findIndex((el) => end(el) > ul.clientWidth));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ul);
    // The bundled fonts can land after the first layout and change every width.
    void document.fonts.ready.then(measure);
    return () => observer.disconnect();
  }, [items]);

  // A menu lists what the bookmarks were when it opened.
  useEffect(() => setMenu(null), [bar]);

  // Shown while the bookmarks load, so the corners it moves down don't jump a moment later.
  if (bar && items.length === 0 && !bar.other) return null;

  const open = (folder: BookmarkNode) => (e: React.MouseEvent<HTMLElement>) =>
    setMenu({ folder, at: e.currentTarget.getBoundingClientRect() });
  const item = (node: BookmarkNode) => (
    <BarItem node={node} expanded={menu?.folder.id === node.id} onOpen={open(node)} />
  );
  const more: BookmarkNode = { id: "more", title: t.more, children: items.slice(fit) };

  return (
    <nav className="bookmarks" aria-label={t.label}>
      <ul ref={list} className="bookmarks-items">
        {items.map((node, i) => (
          <li key={node.id} className={i < fit ? undefined : "is-out"}>
            {item(node)}
          </li>
        ))}
      </ul>
      {fit < items.length && (
        <button
          ref={moreButton}
          type="button"
          className="bookmarks-item"
          aria-label={more.title}
          aria-haspopup="dialog"
          aria-expanded={menu?.folder.id === more.id}
          onClick={open(more)}
        >
          <ChevronsIcon />
        </button>
      )}
      {bar?.other && item(bar.other)}
      {menu && <FolderMenu folder={menu.folder} at={menu.at} onClose={() => setMenu(null)} />}
    </nav>
  );
};

interface BarItemProps {
  node: BookmarkNode;
  expanded: boolean;
  onOpen: (e: React.MouseEvent<HTMLElement>) => void;
}

const BarItem = ({ node, expanded, onOpen }: BarItemProps): React.ReactElement => {
  const { untitled } = useText().bookmarks;
  return node.url ? (
    <a
      className="bookmarks-item"
      href={node.url}
      title={node.title ? `${node.title}\n${node.url}` : node.url}
      onClick={follow(node.url)}
      onAuxClick={follow(node.url)}
    >
      <Favicon url={node.url} />
      {node.title && <span>{node.title}</span>}
    </a>
  ) : (
    <button
      type="button"
      className="bookmarks-item"
      title={label(node, untitled)}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={onOpen}
    >
      <FolderIcon />
      {node.title && <span>{node.title}</span>}
    </button>
  );
};

/** A folder's contents under its button; a subfolder replaces the list, its first row leads back. */
const FolderMenu = ({ folder, at, onClose }: Menu & { onClose: () => void }): React.ReactElement => {
  const t = useText().bookmarks;
  const name = (node: BookmarkNode) => label(node, t.untitled);
  const [path, setPath] = useState([folder]);
  const list = useRef<HTMLUListElement>(null);
  const current = path[path.length - 1];
  const parent = path[path.length - 2];
  const nodes = usable(current.children);
  const left = Math.max(8, Math.min(at.left, window.innerWidth - MENU_WIDTH - 8));

  // The row that was pressed is gone: focus moves to the new list, or Tab would leave the menu.
  useEffect(() => {
    list.current?.querySelector<HTMLElement>("a, button")?.focus();
  }, [path]);

  // It sits under its button where it was: a resize that moves the button closes it, as Lens does.
  useEffect(() => {
    window.addEventListener("resize", onClose);
    return () => window.removeEventListener("resize", onClose);
  }, [onClose]);

  return (
    <GlassDialog
      label={name(current)}
      anchor={new DOMRect(left, at.bottom + 6, MENU_WIDTH, 0)}
      onClose={onClose}
      className="bookmarks-menu"
    >
      <ul ref={list} className="bookmarks-menu-list">
        {parent && (
          <li>
            <button
              type="button"
              className="bookmarks-row"
              aria-label={t.back(name(current), name(parent))}
              onClick={() => setPath(path.slice(0, -1))}
            >
              <ChevronIcon className="bookmarks-back" />
              <span>{name(current)}</span>
            </button>
          </li>
        )}
        {nodes.map((node) => (
          <li key={node.id}>
            {node.url ? (
              <a
                className="bookmarks-row"
                href={node.url}
                title={node.url}
                onClick={follow(node.url)}
                onAuxClick={follow(node.url)}
              >
                <Favicon url={node.url} />
                <span>{name(node)}</span>
              </a>
            ) : (
              <button type="button" className="bookmarks-row" onClick={() => setPath([...path, node])}>
                <FolderIcon />
                <span>{name(node)}</span>
                <ChevronIcon />
              </button>
            )}
          </li>
        ))}
        {nodes.length === 0 && <li className="bookmarks-empty">{t.empty}</li>}
      </ul>
    </GlassDialog>
  );
};
