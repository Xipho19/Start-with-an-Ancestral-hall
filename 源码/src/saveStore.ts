const DATABASE_NAME = 'zu-zong-simulator-storage';
const DATABASE_VERSION = 1;
const STORE_NAME = 'saves';
const OPEN_TIMEOUT_MS = 5000;

let databasePromise: Promise<IDBDatabase | null> | undefined;
let durableWriteChain: Promise<void> = Promise.resolve();

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T | null> {
  return new Promise<T | null>((resolve) => {
    const timer = window.setTimeout(() => resolve(null), timeoutMs);
    promise.then((value) => {
      window.clearTimeout(timer);
      resolve(value);
    }).catch(() => {
      window.clearTimeout(timer);
      resolve(null);
    });
  });
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (databasePromise) return databasePromise;

  databasePromise = withTimeout(new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('indexedDB open blocked'));
  }), OPEN_TIMEOUT_MS).then((database) => {
    if (!database) databasePromise = undefined;
    return database;
  });
  return databasePromise;
}

export async function readDurableSave(key: string): Promise<string | null> {
  const database = await openDatabase();
  if (!database) return null;
  return withTimeout(new Promise<string | null>((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly')
      .objectStore(STORE_NAME)
      .get(key);
    request.onsuccess = () => {
      const value = request.result;
      resolve(typeof value === 'string' ? value : null);
    };
    request.onerror = () => reject(request.error);
  }), OPEN_TIMEOUT_MS);
}

export function writeDurableSave(key: string, raw: string): Promise<boolean> {
  const operation = durableWriteChain.then(async () => {
    const database = await openDatabase();
    if (!database) return false;
    return (await withTimeout(new Promise<boolean>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      transaction.objectStore(STORE_NAME).put(raw, key);
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error ?? new Error('indexedDB write aborted'));
    }), OPEN_TIMEOUT_MS)) === true;
  });

  durableWriteChain = operation.then(() => undefined, () => undefined);
  return operation;
}
