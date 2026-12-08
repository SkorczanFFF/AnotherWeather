/// <reference types="chrome" />
/**
 * The browser's bookmarks bar, which Chrome shows only on its own new tab: chrome.bookmarks in
 * the extension, with icons from Chrome's favicon cache; a fixed sample under `pnpm dev`.
 */

export interface BookmarkNode {
  id: string;
  title: string;
  /** Missing on a folder. */
  url?: string;
  children?: BookmarkNode[];
}

export interface BookmarkBar {
  items: BookmarkNode[];
  /** "Other bookmarks", at the bar's end as in Chrome; null when empty. */
  other: BookmarkNode | null;
}

const extension = typeof chrome !== "undefined" ? chrome.bookmarks : undefined;

// Chrome 134+ types its top folders and has one per storage (account, this device); before, fixed ids.
const isFolder = (type: string, id: string) => (node: chrome.bookmarks.BookmarkTreeNode) =>
  node.folderType ? node.folderType === type : node.id === id;
const isBar = isFolder("bookmarks-bar", "1");
const isOther = isFolder("other", "2");

const SAMPLE: BookmarkBar = {
  items: [
    { id: "s1", title: "Open-Meteo", url: "https://open-meteo.com/" },
    { id: "s2", title: "OpenStreetMap", url: "https://www.openstreetmap.org/" },
    {
      id: "s3",
      title: "Weather",
      children: [
        { id: "s4", title: "Windy", url: "https://www.windy.com/" },
        {
          id: "s5",
          title: "Radar",
          children: [{ id: "s6", title: "Blitzortung", url: "https://www.blitzortung.org/" }],
        },
        { id: "s7", title: "Empty", children: [] },
      ],
    },
    { id: "s8", title: "A bookmark with a title far too long for the bar", url: "https://example.com/" },
  ],
  other: {
    id: "s10",
    title: "Other bookmarks",
    children: [{ id: "s11", title: "MDN", url: "https://developer.mozilla.org/" }],
  },
};

export async function readBar(): Promise<BookmarkBar> {
  if (!extension) return import.meta.env.DEV ? SAMPLE : { items: [], other: null };
  // Only the folders shown: getTree() would copy every bookmark, Mobile and archives included.
  const tops = await extension.getChildren("0");
  const contents = async (folders: chrome.bookmarks.BookmarkTreeNode[]) =>
    (await Promise.all(folders.map((folder) => extension.getSubTree(folder.id)))).flatMap(([f]) => f.children ?? []);
  const others = tops.filter(isOther);
  const [items, otherItems] = await Promise.all([contents(tops.filter(isBar)), contents(others)]);
  return {
    items,
    other: otherItems.length > 0 ? { id: others[0].id, title: others[0].title, children: otherItems } : null,
  };
}

/** Any change to the bookmarks, from this browser or synced. Returns the unsubscribe. */
export function subscribeBookmarks(listener: () => void): () => void {
  if (!extension) return () => {};
  const events = [
    extension.onCreated,
    extension.onRemoved,
    extension.onChanged,
    extension.onMoved,
    extension.onChildrenReordered,
    extension.onImportEnded,
  ] as chrome.events.Event<() => void>[];
  for (const event of events) event.addListener(listener);
  return () => {
    for (const event of events) event.removeListener(listener);
  };
}

/**
 * Opens a bookmark its link can't: an extension page may not navigate to chrome:// and the like, the
 * tabs API may (file: only with the extension's file access on). False for web pages and outside
 * the extension, where the link does.
 */
export function openOutsideWeb(url: string, inNewTab: boolean): boolean {
  if (!extension || /^https?:/i.test(url)) return false;
  const opened = inNewTab ? chrome.tabs.create({ url, active: false }) : chrome.tabs.update({ url });
  opened.catch((err) => console.error("Bookmark not opened:", err));
  return true;
}

/** Chrome's cached icon for a page, at twice the drawn size; undefined outside the extension. */
export function faviconUrl(pageUrl: string): string | undefined {
  if (!extension) return undefined;
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", pageUrl);
  url.searchParams.set("size", "32");
  return url.href;
}
