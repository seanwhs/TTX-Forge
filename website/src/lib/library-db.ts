// Content library — IndexedDB-backed uploader for books, docs, comics, videos,
// slides, guides, and stories. Includes JSON manifest export/import (small files
// embed as data URLs; large files are referenced by metadata only).
const DB_NAME = "ttxforge-library";
const STORE = "items";
const VERSION = 1;

export interface LibraryItem {
  id: string;
  name: string;
  type: string; // book | doc | comic | video | slides | guide | story | other
  mime: string;
  size: number;
  addedAt: string;
  notes?: string;
  data: Blob;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed"));
        t.oncomplete = () => db.close();
      }),
  );
}

export function listItems(): Promise<LibraryItem[]> {
  return tx("readonly", (s) => s.getAll() as IDBRequest<LibraryItem[]>);
}

export async function addItem(item: Omit<LibraryItem, "id" | "addedAt">): Promise<LibraryItem> {
  const full: LibraryItem = {
    ...item,
    id: crypto.randomUUID(),
    addedAt: new Date().toISOString(),
  };
  await tx("readwrite", (s) => s.put(full));
  return full;
}

export async function removeItem(id: string): Promise<void> {
  await tx("readwrite", (s) => s.delete(id) as unknown as IDBRequest<undefined>);
}

export function clearLibrary(): Promise<void> {
  return tx("readwrite", (s) => s.clear() as unknown as IDBRequest<undefined>);
}

export interface LibraryManifest {
  schema: "ttxforge.library.manifest.v1";
  exportedAt: string;
  items: Array<{
    id: string; name: string; type: string; mime: string; size: number; addedAt: string; notes?: string;
    dataUrl?: string; // embedded for files up to DATA_URL_LIMIT bytes
  }>;
}

const DATA_URL_LIMIT = 2 * 1024 * 1024; // 2 MB per file in manifests

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error ?? new Error("read failed"));
    r.readAsDataURL(blob);
  });
}

export async function exportManifest(embedData: boolean): Promise<LibraryManifest> {
  const items = await listItems();
  const manifest: LibraryManifest = { schema: "ttxforge.library.manifest.v1", exportedAt: new Date().toISOString(), items: [] };
  for (const it of items) {
    const entry: LibraryManifest["items"][number] = {
      id: it.id, name: it.name, type: it.type, mime: it.mime, size: it.size, addedAt: it.addedAt, notes: it.notes,
    };
    if (embedData && it.size <= DATA_URL_LIMIT) {
      entry.dataUrl = await blobToDataUrl(it.data);
    }
    manifest.items.push(entry);
  }
  return manifest;
}

export async function importManifest(json: string): Promise<{ added: number; skippedLarge: number }> {
  const m = JSON.parse(json) as LibraryManifest;
  if (m.schema !== "ttxforge.library.manifest.v1" || !Array.isArray(m.items)) {
    throw new Error("Not a TTX Forge library manifest (schema mismatch).");
  }
  let added = 0;
  let skippedLarge = 0;
  for (const entry of m.items) {
    if (entry.dataUrl) {
      const blob = await (await fetch(entry.dataUrl)).blob();
      await addItem({ name: entry.name, type: entry.type, mime: entry.mime || blob.type, size: blob.size, notes: entry.notes, data: blob });
      added += 1;
    } else {
      skippedLarge += 1; // metadata-only entry: recorded, but content was not embedded
    }
  }
  return { added, skippedLarge };
}

export const TYPE_OPTIONS = ["book", "doc", "comic", "video", "slides", "guide", "story", "other"] as const;
