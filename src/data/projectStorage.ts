const TABLE = "projects";
const KEY = "current-v3";
const PREVIOUS_KEYS = ["current-v2", "current"];

export function projectDatabaseName(mode: string) {
  const environment =
    mode === "staging"
      ? "staging"
      : mode === "production"
        ? "production"
        : "development";
  return `floor-plan-3d-${environment}`;
}

const databaseName = projectDatabaseName(import.meta.env.MODE);

function connect() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(TABLE);
    request.onblocked = () => {
      blocked = true;
      reject(new Error("Local storage is blocked by another browser tab."));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) {
        db.close();
        return;
      }
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

async function withProject(
  mode: IDBTransactionMode,
  update?: { expected: string | null; value: string },
) {
  const db = await connect();
  try {
    return await new Promise<{
      raw: string;
      expected: string | null;
      source?: string;
    } | null>((resolve, reject) => {
      const tx = db.transaction(TABLE, mode);
      const store = tx.objectStore(TABLE);
      const request = store.get(KEY);
      let saved: {
        raw: string;
        expected: string | null;
        source?: string;
      } | null = null;
      let issue: Error | undefined;
      request.onsuccess = () => {
        const stored: unknown = request.result;
        if (stored !== undefined && typeof stored !== "string") {
          issue = new Error("The local project record is unreadable.");
          tx.abort();
          return;
        }
        const value = stored ?? null;
        if (!update) {
          if (value !== null) saved = { raw: value, expected: value };
          else {
            const readPrevious = (index: number) => {
              const key = PREVIOUS_KEYS[index];
              if (!key) return;
              const legacy = store.get(key);
              legacy.onsuccess = () => {
                const raw: unknown = legacy.result;
                if (typeof raw === "string")
                  saved = { raw, expected: null, source: key };
                else if (raw !== undefined) {
                  issue = new Error("The previous save is unreadable.");
                  tx.abort();
                } else readPrevious(index + 1);
              };
            };
            readPrevious(0);
          }
          return;
        }
        if (value !== update.expected) {
          issue = new Error(
            "The local save changed in another tab. Export your work before reloading.",
          );
          tx.abort();
          return;
        }
        store.put(update.value, KEY);
      };
      tx.oncomplete = () => resolve(saved);
      tx.onabort = () =>
        reject(
          issue ??
            tx.error ??
            new Error("The local storage transaction was interrupted."),
        );
    });
  } finally {
    db.close();
  }
}

export function loadLocalProject() {
  return withProject("readonly");
}

export async function saveLocalProject(expected: string | null, value: string) {
  await withProject("readwrite", { expected, value });
}
