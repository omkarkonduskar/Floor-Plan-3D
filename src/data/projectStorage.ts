const TABLE = "projects";
const KEY = "current";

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
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(TABLE, mode);
      const store = tx.objectStore(TABLE);
      const request = store.get(KEY);
      let value: string | null = null;
      let issue: Error | undefined;
      request.onsuccess = () => {
        const stored: unknown = request.result;
        if (stored !== undefined && typeof stored !== "string") {
          issue = new Error("The local project record is unreadable.");
          tx.abort();
          return;
        }
        value = stored ?? null;
        if (!update) return;
        if (value !== update.expected) {
          issue = new Error(
            "The local save changed in another tab. Export your work before reloading.",
          );
          tx.abort();
          return;
        }
        store.put(update.value, KEY);
      };
      tx.oncomplete = () => resolve(value);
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
