/// <reference types="chrome" />
/**
 * Key-value storage: chrome.storage in the extension, localStorage under `pnpm dev`
 * (a plain page has no extension APIs). Uses only what Firefox's storage API also has.
 */

export type Area = "sync" | "local";
type Items = Record<string, unknown>;
/** A removed key arrives as `undefined`. */
type Listener = (area: Area, changes: Items) => void;

const extension = typeof chrome !== "undefined" ? chrome.storage : undefined;

const AREAS: readonly Area[] = ["sync", "local"];
const devKey = (area: Area, key: string): string => `storage:${area}:${key}`;
const devListeners = new Set<Listener>();
/** One unreadable value reads as missing, like a key chrome.storage doesn't have. */
const devParse = (raw: string | null): unknown => {
  try {
    return raw == null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

export async function read(area: Area, keys: string[]): Promise<Items> {
  if (extension) return extension[area].get(keys);
  const items: Items = {};
  for (const key of keys) {
    const value = devParse(localStorage.getItem(devKey(area, key)));
    if (value !== undefined) items[key] = value;
  }
  return items;
}

export async function write(area: Area, items: Items): Promise<void> {
  if (extension) return extension[area].set(items);
  for (const [key, value] of Object.entries(items)) {
    localStorage.setItem(devKey(area, key), JSON.stringify(value));
  }
  // chrome.storage.onChanged reaches the writing page too; the "storage" event only the others.
  for (const listener of devListeners) listener(area, items);
}

/** Changes made by any page of the extension, this one included. Returns the unsubscribe. */
export function subscribe(listener: Listener): () => void {
  if (extension) {
    const onChanged = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      if (!AREAS.includes(area as Area)) return;
      const items: Items = {};
      for (const [key, change] of Object.entries(changes)) items[key] = change.newValue;
      listener(area as Area, items);
    };
    extension.onChanged.addListener(onChanged);
    return () => extension.onChanged.removeListener(onChanged);
  }

  const onStorage = ({ key, newValue }: StorageEvent) => {
    for (const area of AREAS) {
      const prefix = devKey(area, "");
      if (!key?.startsWith(prefix)) continue;
      listener(area, { [key.slice(prefix.length)]: devParse(newValue) });
    }
  };
  devListeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    devListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}
