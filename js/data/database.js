// IndexedDB access. Replace this file to use another storage.
// Stores: "media" (catalog), "files" (uploads with their content) and "folders".

const STORES = ['media', 'files', 'folders'];
let connection;

function openConnection() {
  return connection ||= new Promise((resolve, reject) => {
    const request = indexedDB.open('florarium-library', 2);
    // Only creates what is missing, so data from older versions is kept.
    request.onupgradeneeded = () => {
      for (const name of STORES) {
        if (!request.result.objectStoreNames.contains(name)) {
          request.result.createObjectStore(name, { keyPath: 'id' });
        }
      }
    };
    // An older Florarium tab keeps the database locked: tell the person.
    request.onblocked = () => { $('#view').textContent = t('closeTabs'); };
    request.onsuccess = () => {
      // Let a newer version in another tab upgrade, then reload this one.
      request.result.onversionchange = () => { request.result.close(); location.reload(); };
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
}

async function runTransaction(names, mode, action) {
  const db = await openConnection();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(names, mode);
    const request = action(transaction);
    transaction.oncomplete = () => resolve(request?.result);
    transaction.onabort = transaction.onerror = () => reject(transaction.error);
  });
}

function createRepository(name) {
  const run = (mode, action) => runTransaction(name, mode, (tx) => action(tx.objectStore(name)));
  return {
    all: () => run('readonly', (store) => store.getAll()),
    put: (item) => run('readwrite', (store) => store.put(item)),
    remove: (id) => run('readwrite', (store) => store.delete(id)),
  };
}

const database = createRepository('media');
const fileRepository = createRepository('files');
const folderRepository = createRepository('folders');

// Replaces every store present in `data` in a single transaction.
function replaceData(data) {
  const names = STORES.filter((name) => data[name]);
  return runTransaction(names, 'readwrite', (tx) => {
    for (const name of names) {
      tx.objectStore(name).clear();
      data[name].forEach((item) => tx.objectStore(name).put(item));
    }
  });
}
