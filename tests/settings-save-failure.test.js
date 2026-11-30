import test from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY } from "../src/storage.js";

const initialData = {
  schemaVersion: 1,
  settings: { openingBalance: 6000, periodStart: "2026-11-01", payday: "2026-12-31", dailyTarget: 50 },
  transactions: [],
  reservations: []
};

class ClassList {
  constructor(...values) { this.values = new Set(values); }
  add(value) { this.values.add(value); }
  remove(value) { this.values.delete(value); }
  toggle(value) { this.values.has(value) ? this.values.delete(value) : this.values.add(value); }
  contains(value) { return this.values.has(value); }
}

class Element {
  constructor(id) {
    this.id = id;
    this.textContent = "";
    this.innerHTML = "";
    this.style = {};
    this.hidden = false;
    this.classList = new ClassList();
    this.listeners = {};
    this.elements = {};
  }
  addEventListener(type, callback) { this.listeners[type] = callback; }
}

function createDom() {
  const ids = [
    "settings-toggle", "settings-close", "settings-panel", "settings-form", "transaction-form",
    "reservation-form", "export-button", "import-input", "reset-button", "spendable-value",
    "balance-note", "income-value", "spent-value", "reserved-value", "days-left", "daily-cap",
    "target-label", "period-label", "usage-percent", "usage-bar", "daily-insight",
    "transactions-list", "reservations-list", "toast", "settings-save-status"
  ];
  const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
  elements["settings-form"].elements = {
    openingBalance: { value: "6000" }, periodStart: { value: "2026-11-01" },
    payday: { value: "2026-12-31" }, dailyTarget: { value: "50" }
  };
  elements["transaction-form"].elements = {
    date: { value: "" }, type: { value: "expense" }, amount: { value: "" },
    category: { value: "" }, description: { value: "" }
  };
  elements["reservation-form"].elements = { label: { value: "" }, amount: { value: "" }, dueDate: { value: "" } };
  return {
    elements,
    document: {
      querySelector(selector) { return elements[selector.slice(1)]; },
      addEventListener() {},
      body: { replaceChildren() {} }
    }
  };
}

test("settings save failure keeps the backup, shows an unsaved status, and clears it after a successful retry", async () => {
  const original = {
    document: globalThis.document,
    window: globalThis.window,
    localStorage: globalThis.localStorage,
    FormData: globalThis.FormData
  };
  let stored = JSON.stringify(initialData);
  let failWrites = true;
  globalThis.localStorage = {
    getItem(key) { return key === STORAGE_KEY ? stored : null; },
    setItem(key, value) {
      if (key !== STORAGE_KEY) return;
      if (failWrites) throw new DOMException("Injected quota failure", "QuotaExceededError");
      stored = value;
    }
  };
  globalThis.FormData = class {
    constructor(form) { this.form = form; }
    get(name) { return this.form.elements[name]?.value ?? null; }
  };
  globalThis.window = { clearTimeout() {}, setTimeout() { return 1; }, location: { reload() {} } };

  try {
    let dom = createDom();
    globalThis.document = dom.document;
    await import(`../src/main.js?settings-save-failure=${Date.now()}`);

    dom.elements["settings-form"].elements.openingBalance.value = "7000";
    dom.elements["settings-form"].listeners.submit({
      preventDefault() {},
      currentTarget: dom.elements["settings-form"]
    });

    assert.equal(JSON.parse(stored).settings.openingBalance, 6000);
    assert.match(dom.elements.toast.textContent, /Injected quota failure/);
    assert.doesNotMatch(dom.elements.toast.textContent, /Paramètres enregistrés/);
    assert.equal(dom.elements["settings-save-status"].hidden, false);
    assert.match(dom.elements["settings-save-status"].textContent, /Modifications non enregistrées/);
    assert.equal(dom.elements["settings-panel"].classList.contains("hidden"), false);
    assert.equal(dom.elements["settings-form"].elements.openingBalance.value, "7000");
    assert.match(dom.elements["period-label"].textContent, /2026-11-01/);

    // Simulated refresh: the application must reload the last persisted value.
    dom = createDom();
    globalThis.document = dom.document;
    await import(`../src/main.js?settings-save-refresh=${Date.now()}`);
    assert.equal(dom.elements["settings-form"].elements.openingBalance.value, 6000);
    assert.equal(JSON.parse(stored).settings.openingBalance, 6000);

    // Retry after storage becomes available.
    failWrites = false;
    dom.elements["settings-form"].elements.openingBalance.value = "7000";
    dom.elements["settings-form"].listeners.submit({
      preventDefault() {},
      currentTarget: dom.elements["settings-form"]
    });
    assert.equal(JSON.parse(stored).settings.openingBalance, 7000);
    assert.equal(dom.elements["settings-save-status"].hidden, true);
    assert.equal(dom.elements["settings-panel"].classList.contains("hidden"), true);
    assert.match(dom.elements.toast.textContent, /Paramètres enregistrés/);
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
