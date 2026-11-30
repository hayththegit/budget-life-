import test from "node:test";
import assert from "node:assert/strict";
import { saveData, loadData, STORAGE_KEY } from "../src/storage.js";

const validData = {
  schemaVersion: 1,
  settings: { openingBalance: 1000, periodStart: "2026-11-01", payday: "2026-12-31", dailyTarget: 50 },
  transactions: [],
  reservations: []
};

test("saveData propagates a localStorage write failure without replacing the previous stored value", () => {
  const previous = JSON.stringify(validData);
  const store = new Map([[STORAGE_KEY, previous]]);
  globalThis.localStorage = {
    getItem: key => store.get(key) ?? null,
    setItem: () => { throw new DOMException("Injected quota failure", "QuotaExceededError"); }
  };
  const next = structuredClone(validData);
  next.transactions.push({ id: "tx-new", type: "expense", amount: 25, category: "Autres", description: "synthetic", date: "2026-11-30" });
  assert.throws(() => saveData(next), /Injected quota failure/);
  assert.equal(store.get(STORAGE_KEY), previous);
});

test("an inaccessible localStorage read blocks defaults and preserves the existing backup for recovery", () => {
  const previous = JSON.stringify({
    ...validData,
    transactions: [{ id: "tx-existing", type: "expense", amount: 80, category: "Autres", description: "existing synthetic record", date: "2026-11-29" }]
  });
  let readsBlocked = true;
  let writes = 0;
  globalThis.localStorage = {
    getItem: () => { if (readsBlocked) throw new DOMException("Injected read failure", "SecurityError"); return previous; },
    setItem: () => { writes += 1; }
  };
  assert.throws(() => loadData(), error => error.name === "StorageLoadError" && /Aucune donnée n’a été modifiée/.test(error.message));
  assert.equal(writes, 0);
  readsBlocked = false;
  const recovered = loadData();
  assert.equal(recovered.transactions[0].id, "tx-existing");
  assert.equal(writes, 0);
});

test("an absent storage key is still treated as a first launch", () => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  const loaded = loadData();
  assert.equal(loaded.schemaVersion, 1);
  assert.deepEqual(loaded.transactions, []);
  assert.deepEqual(loaded.reservations, []);
});

test("a malformed stored backup is blocked instead of replaced with defaults", () => {
  const previous = "{not valid JSON";
  let writes = 0;
  globalThis.localStorage = {
    getItem: () => previous,
    setItem: () => { writes += 1; }
  };
  assert.throws(() => loadData(), error => error.name === "StorageLoadError" && /illisible ou invalide/.test(error.message));
  assert.equal(writes, 0);
});

test("the application renders a blocking recovery screen when storage cannot be read", async () => {
  const originalDocument = globalThis.document;
  const originalWindow = globalThis.window;
  globalThis.localStorage = { getItem: () => { throw new DOMException("Injected read failure", "SecurityError"); } };
  const makeElement = tag => ({
    tagName: tag,
    attributes: {},
    style: {},
    children: [],
    listeners: {},
    setAttribute(name, value) { this.attributes[name] = value; },
    append(...children) { this.children.push(...children); },
    addEventListener(name, callback) { this.listeners[name] = callback; }
  });
  const body = { replaceChildren(...children) { this.children = children; } };
  globalThis.document = { body, createElement: makeElement };
  globalThis.window = { location: { reload() {} } };
  try {
    await import(`../src/main.js?storage-failure=${Date.now()}`);
    assert.equal(body.children.length, 1);
    assert.equal(body.children[0].attributes.role, "alert");
    assert.equal(body.children[0].children[0].textContent, "Sauvegarde locale inaccessible");
    assert.match(body.children[0].children[1].textContent, /Aucune donnée n’a été modifiée/);
    assert.equal(body.children[0].children[2].textContent, "Réessayer");
    assert.equal(typeof body.children[0].children[2].listeners.click, "function");
  } finally {
    if (originalDocument === undefined) delete globalThis.document; else globalThis.document = originalDocument;
    if (originalWindow === undefined) delete globalThis.window; else globalThis.window = originalWindow;
  }
});
